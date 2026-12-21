#!/usr/bin/env tsx
// Grade a submission against the locked test cases.
//
// Usage:
//   tsx scripts/grade.ts \
//     [--submission <path>]   # path to measure module; default = src/measure.ts
//     [--mode release|dev]    # dev = include provisional cases; default = dev
//     [--out <file>]          # output path; default = reward.json
//     [--expect-binary 1]     # exit 1 if binary score is not 1
//
// The grader:
//   1. Verifies MANIFEST sha256 hashes for all case files.
//   2. Loads cases; in release mode skips provisional ones.
//   3. For each case × ruleset, calls the submission's measure().
//   4. Scores item-level partial credit (fraction of items exactly right).
//   5. Applies family and category weights; writes reward.json.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');

// ── Arg parsing ───────────────────────────────────────────────────────────────

function arg(flag: string, def = ''): string {
  const idx = process.argv.indexOf(flag);
  return (idx !== -1 && process.argv[idx + 1]) ? (process.argv[idx + 1] as string) : def;
}

const submissionArg = arg('--submission', join(ROOT, 'src', 'measure.ts'));
const mode          = arg('--mode', 'dev') as 'release' | 'dev';
const outFile       = arg('--out', 'reward.json');
const expectBinary  = process.argv.includes('--expect-binary');

// ── Types ─────────────────────────────────────────────────────────────────────

interface ItemResult { unit: string; quantity: string; sourceRef: string }
type ItemMap = Record<string, ItemResult>;
type ExpectedByRuleset = Record<string, ItemMap>;

interface CaseRecord {
  name: string;
  family: string;
  model: unknown;
  expected: ExpectedByRuleset;
  provisional?: boolean;
  measuredBy?: string;
}

interface FailedItem {
  case: string;
  ruleset: string;
  item: string;
  expected: string;
  actual: string;
  sourceRef: string;
}

interface FamilyResult {
  weight: number;
  score: number;
  byRuleset: Record<string, number>;
  byCategory: Record<string, number>;
}

interface RewardJson {
  mode: string;
  binary: boolean;
  granular: number;
  byFamily: Record<string, FamilyResult>;
  failed: FailedItem[];
  timestamp: string;
}

// ── MANIFEST verification ─────────────────────────────────────────────────────

function sha256(content: string): string {
  return 'sha256:' + createHash('sha256').update(content).digest('hex');
}

function verifyManifest(casesDir: string, family: string): void {
  const dir = join(casesDir, family);
  const manifestPath = join(dir, 'MANIFEST.json');
  if (!existsSync(manifestPath)) return;
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf-8')) as Record<string, string>;
  for (const [file, expected] of Object.entries(manifest)) {
    const content = readFileSync(join(dir, file), 'utf-8');
    const actual = sha256(content);
    if (actual !== expected) {
      console.error(`MANIFEST MISMATCH: ${family}/${file}`);
      console.error(`  expected ${expected}`);
      console.error(`  actual   ${actual}`);
      process.exit(2);
    }
  }
}

// ── BigInt revival ────────────────────────────────────────────────────────────
// generate-cases.ts serialises BigInt → Number. All integer numbers in a model
// should be BigInt (dimension/area/currency), so we revive them here.

function reviveModel(val: unknown): unknown {
  if (typeof val === 'number') {
    return Number.isInteger(val) ? BigInt(val) : val;
  }
  if (Array.isArray(val)) return val.map(reviveModel);
  if (val !== null && typeof val === 'object') {
    return Object.fromEntries(
      Object.entries(val as Record<string, unknown>).map(([k, v]) => [k, reviveModel(v)]),
    );
  }
  return val;
}

// ── Case loading ──────────────────────────────────────────────────────────────

function loadCases(casesDir: string, gradeMode: string): CaseRecord[] {
  const cases: CaseRecord[] = [];
  const families = readdirSync(casesDir, { withFileTypes: true })
    .filter(e => e.isDirectory())
    .map(e => e.name);

  for (const family of families) {
    verifyManifest(casesDir, family);
    const dir = join(casesDir, family);
    for (const file of readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'MANIFEST.json')) {
      const raw  = JSON.parse(readFileSync(join(dir, file), 'utf-8')) as CaseRecord;
      const rec  = { ...raw, model: reviveModel(raw.model) } as CaseRecord;
      if (gradeMode === 'release' && rec.provisional) continue;
      cases.push(rec);
    }
  }
  return cases;
}

// ── Scoring ───────────────────────────────────────────────────────────────────

function categoryOf(caseName: string): string {
  if (caseName.startsWith('adversarial-')) return 'adversarial';
  if (caseName === 'cross-standard') return 'cross-standard';
  return 'happy-path';
}

function scoreItems(
  actualItems: Record<string, ItemResult>,
  expectedItems: ItemMap,
): { score: number; failed: Array<{ item: string; expected: string; actual: string; sourceRef: string }> } {
  const failed: Array<{ item: string; expected: string; actual: string; sourceRef: string }> = [];
  const expEntries = Object.entries(expectedItems);
  let correct = 0;
  for (const [code, exp] of expEntries) {
    const act = actualItems[code];
    if (act?.quantity === exp.quantity && act?.unit === exp.unit) {
      correct++;
    } else {
      failed.push({
        item: code,
        expected: exp.quantity,
        actual: act?.quantity ?? '(missing)',
        sourceRef: exp.sourceRef,
      });
    }
  }
  return {
    score: expEntries.length === 0 ? 1 : correct / expEntries.length,
    failed,
  };
}

// ── Main ──────────────────────────────────────────────────────────────────────

// Resolve submission module path and import the measure function.
// If a directory is passed, look for measure.ts inside it.
let submissionPath = resolve(submissionArg);
if (existsSync(submissionPath) && statSync(submissionPath).isDirectory()) {
  submissionPath = join(submissionPath, 'measure.ts');
}
if (!existsSync(submissionPath)) {
  console.error(`Submission not found: ${submissionPath}`);
  process.exit(1);
}

const submissionUrl = pathToFileURL(submissionPath).href;
const submissionModule = await import(submissionUrl) as Record<string, unknown>;
const measureFn = (submissionModule['measure'] ?? (submissionModule['default'] as Record<string, unknown> | undefined)?.['measure']) as ((...args: unknown[]) => unknown) | undefined;
if (typeof measureFn !== 'function') {
  console.error(`Submission at '${submissionPath}' must export a 'measure' function`);
  process.exit(1);
}

const casesDir = join(ROOT, 'data', 'cases');
const cases = loadCases(casesDir, mode);

if (cases.length === 0 && mode === 'release') {
  console.warn('No release cases found (all cases are provisional). Returning vacuous pass.');
}

// ── Family weights ─────────────────────────────────────────────────────────────
// Weights sum to 1.0.  reconcile added at 0.10; others scaled down proportionally.
const FAMILY_WEIGHTS: Record<string, number> = {
  boq:               0.27,
  'boq-extract':     0.09,
  'boq-extract-dxf': 0.14,
  area:              0.23,
  costplan:          0.17,
  reconcile:         0.10,
};
// Within BOQ, cross-standard must carry at least 30% of BOQ weight.
const BOQ_CROSS_MIN = 0.30;

// ── Grade cases ───────────────────────────────────────────────────────────────

interface CaseScore {
  caseName: string;
  family: string;
  ruleset: string;
  category: string;
  score: number;
  failedItems: FailedItem[];
}

const caseScores: CaseScore[] = [];

for (const c of cases) {
  for (const [ruleset, expectedItems] of Object.entries(c.expected)) {
    let actualItems: Record<string, ItemResult> = {};
    try {
      const raw = measureFn({ family: c.family, ruleset, model: c.model });
      if (raw !== null && typeof raw === 'object' && 'items' in raw &&
          raw.items !== null && typeof raw.items === 'object') {
        actualItems = raw.items as Record<string, ItemResult>;
      } else {
        console.warn(`  BAD RETURN ${c.name}/${ruleset}: measure() must return { items: {...} }`);
      }
    } catch (err) {
      console.warn(`  THREW ${c.name}/${ruleset}: ${err instanceof Error ? err.message : String(err)}`);
    }
    const { score, failed } = scoreItems(actualItems, expectedItems);
    const failedItems: FailedItem[] = failed.map(f => ({
      case: c.name,
      ruleset,
      item: f.item,
      expected: f.expected,
      actual: f.actual,
      sourceRef: f.sourceRef,
    }));
    caseScores.push({
      caseName: c.name,
      family: c.family,
      ruleset,
      category: categoryOf(c.name),
      score,
      failedItems,
    });
  }
}

// ── Compute reward ────────────────────────────────────────────────────────────

const failed: FailedItem[] = caseScores.flatMap(cs => cs.failedItems);
const binary = failed.length === 0;

// Group scores by family
const byFamily: Record<string, FamilyResult> = {};

for (const family of Object.keys(FAMILY_WEIGHTS)) {
  const fScores = caseScores.filter(cs => cs.family === family);
  if (fScores.length === 0) {
    byFamily[family] = { weight: FAMILY_WEIGHTS[family] ?? 0, score: 1, byRuleset: {}, byCategory: {} };
    continue;
  }

  // BOQ: apply minimum 30% weight for cross-standard category
  let familyScore: number;
  if (family === 'boq' && fScores.some(cs => cs.category === 'cross-standard')) {
    const crossScores  = fScores.filter(cs => cs.category === 'cross-standard');
    const otherScores  = fScores.filter(cs => cs.category !== 'cross-standard');
    const crossMean = crossScores.reduce((s, cs) => s + cs.score, 0) / crossScores.length;
    const otherMean = otherScores.length > 0
      ? otherScores.reduce((s, cs) => s + cs.score, 0) / otherScores.length
      : 1;
    // Natural weight for cross-standard within BOQ
    const naturalCrossWeight = crossScores.length / fScores.length;
    const crossWeight = Math.max(naturalCrossWeight, BOQ_CROSS_MIN);
    const otherWeight = 1 - crossWeight;
    familyScore = crossWeight * crossMean + (otherScores.length > 0 ? otherWeight * otherMean : crossWeight * crossMean);
  } else {
    familyScore = fScores.reduce((s, cs) => s + cs.score, 0) / fScores.length;
  }

  // Per-ruleset breakdown
  const byRuleset: Record<string, number> = {};
  const rulesets = [...new Set(fScores.map(cs => cs.ruleset))];
  for (const r of rulesets) {
    const rScores = fScores.filter(cs => cs.ruleset === r);
    byRuleset[r] = rScores.reduce((s, cs) => s + cs.score, 0) / rScores.length;
  }

  // Per-category breakdown
  const byCategory: Record<string, number> = {};
  const categories = [...new Set(fScores.map(cs => cs.category))];
  for (const cat of categories) {
    const catScores = fScores.filter(cs => cs.category === cat);
    byCategory[cat] = catScores.reduce((s, cs) => s + cs.score, 0) / catScores.length;
  }

  byFamily[family] = {
    weight: FAMILY_WEIGHTS[family] ?? 0,
    score: familyScore,
    byRuleset,
    byCategory,
  };
}

// Overall granular = weighted sum of family scores
const granular = Object.values(byFamily).reduce(
  (sum, f) => sum + f.weight * f.score, 0,
);

const reward: RewardJson = {
  mode,
  binary,
  granular: Math.round(granular * 10000) / 10000,
  byFamily,
  failed,
  timestamp: new Date().toISOString(),
};

const outPath = resolve(outFile);
writeFileSync(outPath, JSON.stringify(reward, null, 2) + '\n');
console.log(`grade  mode=${mode}  binary=${binary}  granular=${reward.granular}  failed=${failed.length}`);
console.log(`wrote  ${outPath}`);

if (expectBinary && !binary) {
  console.error(`Expected binary=true but got binary=false (${failed.length} failures)`);
  process.exit(1);
}
