#!/usr/bin/env tsx
// Cross-standard error analysis. Given a reward.json and the submission,
// identifies which rulesets were confused with which.
//
// For each failed case×ruleset, the script tries all other rulesets for
// the same family and finds the one that best matches the actual output.
// Produces a confusion matrix: expected → best-matching-other.
//
// Usage:
//   tsx scripts/analyze-confusion.ts --reward reward.json
//   tsx scripts/analyze-confusion.ts --reward reward.json --submission path/to/measure.ts
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

function arg(flag: string, def = ''): string {
  const idx = process.argv.indexOf(flag);
  return (idx !== -1 && process.argv[idx + 1]) ? (process.argv[idx + 1] as string) : def;
}

const rewardPath = arg('--reward', 'reward.json');
const submissionArg = arg('--submission', join(ROOT, 'src', 'measure.ts'));

// ── Types ─────────────────────────────────────────────────────────────────────

interface FailedItem {
  case: string;
  ruleset: string;
  item: string;
  expected: string;
  actual: string;
}

interface RewardJson {
  failed: FailedItem[];
  byFamily: Record<string, { byRuleset: Record<string, number> }>;
}

interface CaseRecord {
  name: string;
  family: string;
  model: unknown;
  expected: Record<string, Record<string, { unit: string; quantity: string; sourceRef: string }>>;
}

// ── BigInt revival ─────────────────────────────────────────────────────────────

function revive(val: unknown): unknown {
  if (typeof val === 'number') return Number.isInteger(val) ? BigInt(val) : val;
  if (Array.isArray(val)) return val.map(revive);
  if (val !== null && typeof val === 'object')
    return Object.fromEntries(
      Object.entries(val as Record<string, unknown>).map(([k, v]) => [k, revive(v)]),
    );
  return val;
}

// ── Load cases ────────────────────────────────────────────────────────────────

function loadCases(): CaseRecord[] {
  const casesDir = join(ROOT, 'data', 'cases');
  const cases: CaseRecord[] = [];
  for (const family of readdirSync(casesDir, { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => e.name)) {
    const dir = join(casesDir, family);
    for (const file of readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'MANIFEST.json')) {
      const raw = JSON.parse(readFileSync(join(dir, file), 'utf-8')) as CaseRecord;
      cases.push({ ...raw, model: revive(raw.model) });
    }
  }
  return cases;
}

// ── Main ──────────────────────────────────────────────────────────────────────

if (!existsSync(rewardPath)) {
  console.error(`reward.json not found at ${rewardPath}. Run npm run grade first.`);
  process.exit(1);
}

const reward = JSON.parse(readFileSync(rewardPath, 'utf-8')) as RewardJson;
const cases = loadCases();
const casesByName = new Map(cases.map(c => [c.name, c]));

const submissionPath = resolve(submissionArg);
if (!existsSync(submissionPath)) {
  console.error(`Submission not found: ${submissionPath}`);
  process.exit(1);
}

const submissionModule = await import(pathToFileURL(submissionPath).href) as Record<string, unknown>;
type MeasureFn = (req: { family: string; ruleset: string; model: unknown }) => { items: Record<string, { unit: string; quantity: string }> };
const measureFn = (submissionModule['measure'] ?? (submissionModule['default'] as Record<string, unknown> | undefined)?.['measure']) as MeasureFn | undefined;
if (typeof measureFn !== 'function') {
  console.error('Submission must export a measure() function');
  process.exit(1);
}

// Find all unique failed (case, ruleset) pairs
const failedPairs = new Set(reward.failed.map(f => `${f.case}::${f.ruleset}`));
if (failedPairs.size === 0) {
  console.log('No failures in reward.json — nothing to analyze.');
  process.exit(0);
}

// Confusion matrix: expectedRuleset → { guessedRuleset: count }
const confusion = new Map<string, Map<string, number>>();

for (const pair of failedPairs) {
  const [caseName, failedRuleset] = pair.split('::') as [string, string];
  const c = casesByName.get(caseName);
  if (!c) continue;

  // Get actual output from submission
  let actual: Record<string, { unit: string; quantity: string }> = {};
  try {
    const res = measureFn({ family: c.family, ruleset: failedRuleset, model: c.model });
    actual = res.items;
  } catch { /* skip */ }

  // Try all rulesets for this family and find best match
  const candidateRulesets = Object.keys(c.expected).filter(r => r !== failedRuleset);
  let bestRuleset = '(none)';
  let bestScore = -1;

  for (const candidateRuleset of candidateRulesets) {
    const candidateExpected = c.expected[candidateRuleset];
    if (!candidateExpected) continue;
    const entries = Object.entries(candidateExpected);
    if (entries.length === 0) continue;
    let correct = 0;
    for (const [code, exp] of entries) {
      const act = actual[code];
      if (act?.quantity === exp.quantity && act?.unit === exp.unit) correct++;
    }
    const score = correct / entries.length;
    if (score > bestScore) {
      bestScore = score;
      bestRuleset = candidateRuleset;
    }
  }

  if (!confusion.has(failedRuleset)) confusion.set(failedRuleset, new Map());
  const row = confusion.get(failedRuleset)!;
  row.set(bestRuleset, (row.get(bestRuleset) ?? 0) + 1);
}

// ── Print confusion matrix ────────────────────────────────────────────────────

console.log('\n=== Ruleset Confusion Matrix ===');
console.log('(Expected ruleset → best-matching other ruleset in submission output)\n');

for (const [expected, guesses] of confusion) {
  const total = [...guesses.values()].reduce((a, b) => a + b, 0);
  console.log(`${expected} (${total} confused cases):`);
  for (const [guess, count] of [...guesses.entries()].sort((a, b) => b[1] - a[1])) {
    const pct = Math.round((count / total) * 100);
    console.log(`  → ${guess.padEnd(20)} ${count}×  (${pct}%)`);
  }
}

console.log('\n=== Per-ruleset accuracy from reward.json ===');
for (const [family, fam] of Object.entries(reward.byFamily)) {
  console.log(`\n${family}:`);
  for (const [ruleset, score] of Object.entries(fam.byRuleset)) {
    const pct = Math.round((score as number) * 100);
    console.log(`  ${ruleset.padEnd(24)} ${pct}%`);
  }
}
