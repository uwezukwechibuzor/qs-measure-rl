#!/usr/bin/env tsx
// Assembles and validates the task/ directory.
//
// Checks:
//   1. No reference source files (src/**) are present in task/.
//   2. No hidden case files (data/cases/) are present in task/examples/.
//   3. No negative-control files are present in task/.
//   4. Required files exist: TASK.md, measure.ts, types.ts, rulesets/*, examples/*/
//
// Usage:
//   tsx scripts/package-task.ts [--fix]
//
// Without --fix: reports violations and exits non-zero if any found.
// With --fix:    regenerates task/rulesets/ and task/examples/ from canonical sources.
import {
  readdirSync,
  statSync,
  copyFileSync,
  readFileSync,
  writeFileSync,
  existsSync,
  mkdirSync,
} from 'node:fs';
import { join, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const TASK_DIR = join(ROOT, 'task');

const fix = process.argv.includes('--fix');
const errors: string[] = [];

function allFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const result: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) result.push(...allFiles(full));
    else result.push(full);
  }
  return result;
}

// ── 1. No src/ files in task/ ─────────────────────────────────────────────────
for (const f of allFiles(TASK_DIR)) {
  const rel = relative(TASK_DIR, f);
  if (rel.startsWith('node_modules')) continue;
  // task/measure.ts and task/types.ts are intentional stubs, not copies of src/
  if (rel === 'measure.ts' || rel === 'types.ts') continue;
  // Check if this file is an identical copy of any src/ file
  const srcEquiv = join(ROOT, 'src', rel);
  if (existsSync(srcEquiv) && statSync(f).size === statSync(srcEquiv).size) {
    errors.push(`task/${rel} appears to be a copy of src/${rel} — reference implementation must not leak`);
  }
}

// ── 2. No hidden cases in task/examples/ ─────────────────────────────────────
const ALLOWED_EXAMPLES = new Set([
  'boq/single-room-box.json',
  'boq/two-room-bungalow.json',
  'area/simple-office.json',
  'area/multifloor-core.json',
  'costplan/simple-costplan.json',
  'costplan/full-elemental.json',
  'boq-extract/extract-terrace-spec.json',
  'boq-extract-dxf/extract-dxf-terrace.json',
]);

const EXAMPLES_DIR = join(TASK_DIR, 'examples');

// ── 1b. No internal metadata in task/examples/ ───────────────────────────────
// (--fix regenerates these files with metadata stripped; skip check in that mode)
if (!fix) {
  const INTERNAL_METADATA = ['provisional', 'measuredBy', 'checkedBy'];
  for (const f of allFiles(EXAMPLES_DIR)) {
    if (!f.endsWith('.json')) continue;
    const raw = JSON.parse(readFileSync(f, 'utf-8')) as Record<string, unknown>;
    for (const key of INTERNAL_METADATA) {
      if (key in raw) {
        errors.push(`task/${relative(TASK_DIR, f)} contains internal field '${key}' — run --fix to strip it`);
      }
    }
  }
}
for (const f of allFiles(EXAMPLES_DIR)) {
  const rel = relative(EXAMPLES_DIR, f);
  if (!ALLOWED_EXAMPLES.has(rel)) {
    errors.push(`task/examples/${rel} is not in the allowed public example set`);
  }
}

// Hidden adversarial cases must NOT appear in task/
const CASES_DIR = join(ROOT, 'data', 'cases');
for (const family of ['boq', 'boq-extract', 'boq-extract-dxf', 'area', 'costplan']) {
  const dir = join(CASES_DIR, family);
  if (!existsSync(dir)) continue;
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json') && f !== 'MANIFEST.json')) {
    const rel = `${family}/${file}`;
    const taskEquiv = join(EXAMPLES_DIR, rel);
    if (!ALLOWED_EXAMPLES.has(rel) && existsSync(taskEquiv)) {
      errors.push(`task/examples/${rel} is a hidden case — must not appear in task`);
    }
  }
}

// ── 3. No negative-control files in task/ ────────────────────────────────────
const BASELINES_DIR = join(ROOT, 'baselines', 'negative-controls');
for (const control of existsSync(BASELINES_DIR) ? readdirSync(BASELINES_DIR) : []) {
  const ctrlFile = join(TASK_DIR, control);
  if (existsSync(ctrlFile)) {
    errors.push(`task/${control} shadows a negative-control name — must not be present`);
  }
}

// ── 4. Required files exist ───────────────────────────────────────────────────
const REQUIRED = [
  'TASK.md',
  'measure.ts',
  'types.ts',
  'rulesets/qsrl-nrm2.md',
  'rulesets/qsrl-smm7.md',
  'rulesets/qsrl-besmm4.md',
  'rulesets/qsrl-cmp.md',
  'rulesets/qsrl-ipms.md',
  'rulesets/qsrl-nrm1.md',
];

for (const req of REQUIRED) {
  if (!existsSync(join(TASK_DIR, req))) {
    if (fix) {
      // Regenerate rulesets from docs/rulesets/
      if (req.startsWith('rulesets/')) {
        const src = join(ROOT, 'docs', req.replace('rulesets/', 'rulesets/'));
        const dst = join(TASK_DIR, req);
        mkdirSync(dirname(dst), { recursive: true });
        copyFileSync(src, dst);
        console.log(`  copied ${req}`);
      }
    } else {
      errors.push(`required file task/${req} is missing`);
    }
  }
}

// ── 5. Fix: regenerate rulesets and examples ──────────────────────────────────
if (fix) {
  // Sync ruleset docs
  const docsDir = join(ROOT, 'docs', 'rulesets');
  const rulesetsTaskDir = join(TASK_DIR, 'rulesets');
  mkdirSync(rulesetsTaskDir, { recursive: true });
  for (const f of readdirSync(docsDir).filter(f => f.endsWith('.md'))) {
    copyFileSync(join(docsDir, f), join(rulesetsTaskDir, f));
  }

  // Sync allowed example cases — strip internal metadata before writing.
  // Agents must not see provisional/measuredBy/checkedBy fields.
  const INTERNAL_KEYS = new Set(['provisional', 'measuredBy', 'checkedBy']);
  for (const rel of ALLOWED_EXAMPLES) {
    const src = join(CASES_DIR, rel);
    const dst = join(EXAMPLES_DIR, rel);
    if (existsSync(src)) {
      mkdirSync(dirname(dst), { recursive: true });
      const raw = JSON.parse(readFileSync(src, 'utf-8')) as Record<string, unknown>;
      const clean = Object.fromEntries(
        Object.entries(raw).filter(([k]) => !INTERNAL_KEYS.has(k)),
      );
      writeFileSync(dst, JSON.stringify(clean, null, 2) + '\n');
      console.log(`  wrote examples/${rel} (stripped metadata)`);
    }
  }
  console.log('task/ package refreshed');
}

// ── Report ────────────────────────────────────────────────────────────────────
if (errors.length > 0) {
  for (const e of errors) console.error(`ERROR: ${e}`);
  process.exit(1);
} else if (!fix) {
  console.log('task/ package OK');
}
