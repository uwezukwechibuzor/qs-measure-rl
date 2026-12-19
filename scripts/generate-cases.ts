#!/usr/bin/env tsx
// Generate data/cases/**/*.json from data/specs/**/*.case.ts
// BigInt values in specs → JSON numbers (all values fit in JS safe integer range).
// Skips spec files that do not export `expected` (e.g. adversarial-invalid).
// Writes meta fields (measuredBy, checkedBy, provisional) from spec `meta` export.
// Run: tsx scripts/generate-cases.ts
import { createHash } from 'node:crypto';
import { writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '..');
const SPECS_DIR = join(ROOT, 'data', 'specs');
const CASES_DIR = join(ROOT, 'data', 'cases');

function bigIntToNumber(_key: string, value: unknown): unknown {
  return typeof value === 'bigint' ? Number(value) : value;
}

const families = readdirSync(SPECS_DIR, { withFileTypes: true })
  .filter(e => e.isDirectory())
  .map(e => e.name);

for (const family of families) {
  const specsFamily = join(SPECS_DIR, family);
  const casesFamily = join(CASES_DIR, family);
  mkdirSync(casesFamily, { recursive: true });

  const specFiles = readdirSync(specsFamily).filter(f => f.endsWith('.case.ts'));
  const manifest: Record<string, string> = {};

  for (const specFile of specFiles) {
    const caseName = basename(specFile, '.case.ts');
    const specPath = join(specsFamily, specFile);
    const mod = await import(specPath) as {
      model?: unknown;
      expected?: unknown;
      meta?: { measuredBy: string; checkedBy: string | null; provisional: boolean };
    };

    if (mod.expected === undefined) {
      console.log(`  skip   ${caseName} (no expected export)`);
      continue;
    }

    const caseData: Record<string, unknown> = {
      name: caseName,
      family,
      model: mod.model,
      expected: mod.expected,
    };

    if (mod.meta !== undefined) {
      caseData['measuredBy']  = mod.meta.measuredBy;
      caseData['checkedBy']   = mod.meta.checkedBy;
      caseData['provisional'] = mod.meta.provisional;
    }

    const json = JSON.stringify(caseData, bigIntToNumber, 2) + '\n';
    const outFile = join(casesFamily, `${caseName}.json`);
    writeFileSync(outFile, json, 'utf-8');

    const hash = createHash('sha256').update(json).digest('hex');
    manifest[`${caseName}.json`] = `sha256:${hash}`;
    console.log(`  wrote  ${caseName}.json  sha256:${hash.slice(0, 12)}…`);
  }

  const manifestPath = join(casesFamily, 'MANIFEST.json');
  writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n', 'utf-8');
  console.log(`  wrote  MANIFEST.json (${Object.keys(manifest).length} entries)`);
}
