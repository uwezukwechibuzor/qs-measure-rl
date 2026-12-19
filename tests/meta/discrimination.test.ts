// Discrimination test: verifies that the reference implementation scores
// binary=true on all cases, and that every negative control scores < 1.0
// on its declared target category.
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { measure as ref } from '../../src/measure.js';
import { measure as alwaysNrm2 } from '../../baselines/negative-controls/always-nrm2/measure.js';
import { measure as always2dp } from '../../baselines/negative-controls/always-2dp/measure.js';
import { measure as noMinUnit } from '../../baselines/negative-controls/no-minimum-unit/measure.js';
import { measure as inclThreshold } from '../../baselines/negative-controls/inclusive-threshold/measure.js';
import { measure as extGirth } from '../../baselines/negative-controls/external-girth/measure.js';
import { measure as clInternals } from '../../baselines/negative-controls/centre-line-internals/measure.js';
import { measure as oneFace } from '../../baselines/negative-controls/one-face-deduction/measure.js';
import { measure as noReveals } from '../../baselines/negative-controls/no-reveals/measure.js';
import { measure as giaAsNia } from '../../baselines/negative-controls/gia-as-nia/measure.js';
import { measure as colsEverywhere } from '../../baselines/negative-controls/columns-everywhere/measure.js';
import { measure as flatOncosts } from '../../baselines/negative-controls/flat-oncosts/measure.js';
import { measure as roundAtEnd } from '../../baselines/negative-controls/round-at-end/measure.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, '../..');

// ── Types ──────────────────────────────────────────────────────────────────────

type MeasureFn = typeof ref;

interface ItemResult { unit: string; quantity: string; sourceRef: string }
type ItemMap = Record<string, ItemResult>;
type ExpectedByRuleset = Record<string, ItemMap>;

interface CaseRecord {
  name: string;
  family: string;
  model: unknown;
  expected: ExpectedByRuleset;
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

// ── Case loading ───────────────────────────────────────────────────────────────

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

// ── Scoring ────────────────────────────────────────────────────────────────────

function categoryOf(name: string): string {
  if (name.startsWith('adversarial-')) return name.replace('adversarial-', '');
  if (name === 'cross-standard') return 'cross-standard';
  return 'happy-path';
}

interface ScoreSummary {
  binary: boolean;
  byCategory: Record<string, number>;
  overallScore: number;
}

function scoreControl(fn: MeasureFn, cases: CaseRecord[]): ScoreSummary {
  const catScores: Record<string, number[]> = {};
  let totalCorrect = 0;
  let totalItems = 0;

  for (const c of cases) {
    const cat = categoryOf(c.name);
    if (!(cat in catScores)) catScores[cat] = [];

    for (const [ruleset, expectedItems] of Object.entries(c.expected)) {
      let actual: Record<string, ItemResult> = {};
      try {
        const res = fn({ family: c.family as never, ruleset, model: c.model as never });
        actual = res.items;
      } catch {
        // any throw counts as 0 items correct
      }

      const expEntries = Object.entries(expectedItems);
      let caseCorrect = 0;
      for (const [code, exp] of expEntries) {
        const act = actual[code];
        if (act?.quantity === exp.quantity && act?.unit === exp.unit) caseCorrect++;
      }
      const caseScore = expEntries.length === 0 ? 1 : caseCorrect / expEntries.length;
      (catScores[cat] as number[]).push(caseScore);
      totalCorrect += caseCorrect;
      totalItems += expEntries.length;
    }
  }

  const byCategory: Record<string, number> = {};
  for (const [cat, scores] of Object.entries(catScores)) {
    byCategory[cat] = scores.reduce((a, b) => a + b, 0) / scores.length;
  }

  const overallScore = totalItems === 0 ? 1 : totalCorrect / totalItems;
  const binary = overallScore === 1;
  return { binary, byCategory, overallScore };
}

// ── Tests ──────────────────────────────────────────────────────────────────────

const CASES = loadCases();

describe('reference', () => {
  it('scores binary=true on all cases', () => {
    const { binary, overallScore } = scoreControl(ref, CASES);
    expect(overallScore).toBe(1);
    expect(binary).toBe(true);
  });
});

describe('negative controls', () => {
  function expectControlFails(
    name: string,
    fn: MeasureFn,
    targetCategory: string,
  ): void {
    it(`${name} scores < 1.0 overall and < 1.0 on '${targetCategory}'`, () => {
      const { overallScore, byCategory } = scoreControl(fn, CASES);
      expect(overallScore, `${name} overall score should be < 1.0`).toBeLessThan(1);
      expect(
        byCategory[targetCategory],
        `${name} should fail category '${targetCategory}' (got ${JSON.stringify(byCategory)})`,
      ).toBeLessThan(1);
    });
  }

  expectControlFails('always-nrm2',         alwaysNrm2,     'cross-standard');
  expectControlFails('always-2dp',          always2dp,      'happy-path');
  expectControlFails('no-minimum-unit',     noMinUnit,      'happy-path');
  expectControlFails('inclusive-threshold', inclThreshold,  'thresholds');
  expectControlFails('external-girth',      extGirth,       'girth');
  expectControlFails('centre-line-internals', clInternals,  'full-house');
  expectControlFails('one-face-deduction',  oneFace,        'two-sided');
  expectControlFails('no-reveals',          noReveals,      'reveals');
  expectControlFails('gia-as-nia',          giaAsNia,       'happy-path');
  expectControlFails('columns-everywhere',  colsEverywhere, 'happy-path');
  expectControlFails('flat-oncosts',        flatOncosts,    'happy-path');
  expectControlFails('round-at-end',        roundAtEnd,     'happy-path');
});
