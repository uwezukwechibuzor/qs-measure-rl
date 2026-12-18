import { describe, it, expect } from 'vitest';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import * as YAML from 'yaml';
import { RulesetSchema } from '../../src/ruleset/schema.js';
import { loadRuleset, computeEffectiveStatus } from '../../src/ruleset/loader.js';
import { MeasureError } from '../../src/errors.js';

// ── Fixtures ──────────────────────────────────────────────────────────────────

const BASE_RULESET = {
  id: 'qsrl-nrm2',
  version: '1.0',
  title: 'QSRL rules derived from NRM2',
  family: 'boq',
  derivedFrom: { standard: 'NRM2', publisher: 'RICS', edition: '2nd edition 2012' },
  rounding: { mode: '2dp-half-up', minimumOneUnit: false, scope: 'per-item' },
  rules: [
    {
      id: 'OPENINGS.WALLING',
      sourceRef: 'NRM2 11.1',
      status: 'draft',
      validatedBy: null,
      validatedOn: null,
      params: { deduct: 'gt-threshold', thresholdMm2: 500000 },
    },
  ],
  items: [
    {
      code: 'WALL.BLOCK.EXT',
      unit: 'm2',
      sourceRef: 'NRM2 11.1',
      rules: ['OPENINGS.WALLING'],
    },
  ],
};

function tmpDir(): string {
  return mkdtempSync(join(tmpdir(), 'qsrl-test-'));
}

function writeRuleset(dir: string, ruleset: unknown): void {
  const r = ruleset as { id: string };
  writeFileSync(join(dir, `${r.id}.yaml`), YAML.stringify(ruleset));
}

// ── Schema tests ──────────────────────────────────────────────────────────────

describe('RulesetSchema', () => {
  it('accepts a valid ruleset object', () => {
    const result = RulesetSchema.safeParse(BASE_RULESET);
    expect(result.success).toBe(true);
  });

  it('rejects an unknown family value', () => {
    const result = RulesetSchema.safeParse({ ...BASE_RULESET, family: 'unknown' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid rounding mode', () => {
    const result = RulesetSchema.safeParse({
      ...BASE_RULESET,
      rounding: { ...BASE_RULESET.rounding, mode: 'nearest-even' },
    });
    expect(result.success).toBe(false);
  });

  it('rejects a ruleset id that does not match qsrl-<name>', () => {
    const result = RulesetSchema.safeParse({ ...BASE_RULESET, id: 'nrm2' });
    expect(result.success).toBe(false);
  });

  it('rejects a version that is not X.Y', () => {
    const result = RulesetSchema.safeParse({ ...BASE_RULESET, version: '1' });
    expect(result.success).toBe(false);
  });

  it('accepts a ruleset with no rules and no items', () => {
    const result = RulesetSchema.safeParse({ ...BASE_RULESET, rules: [], items: [] });
    expect(result.success).toBe(true);
  });

  it('accepts a ruleset with an extends field', () => {
    const result = RulesetSchema.safeParse({ ...BASE_RULESET, extends: 'qsrl-nrm2@1.0' });
    expect(result.success).toBe(true);
  });
});

// ── Loader tests ──────────────────────────────────────────────────────────────

describe('loadRuleset', () => {
  it('loads a valid ruleset from disk', () => {
    const dir = tmpDir();
    writeRuleset(dir, BASE_RULESET);
    const ruleset = loadRuleset('qsrl-nrm2', dir);
    expect(ruleset.id).toBe('qsrl-nrm2');
    expect(ruleset.family).toBe('boq');
  });

  it('strips the version qualifier when resolving the file', () => {
    const dir = tmpDir();
    writeRuleset(dir, BASE_RULESET);
    const ruleset = loadRuleset('qsrl-nrm2@1.0', dir);
    expect(ruleset.id).toBe('qsrl-nrm2');
  });

  it('throws UNKNOWN_RULESET when the file does not exist', () => {
    const dir = tmpDir();
    expect(() => loadRuleset('qsrl-nonexistent', dir)).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_RULESET' } satisfies Partial<MeasureError>),
    );
  });

  it('detects a direct extends cycle and throws UNKNOWN_RULESET', () => {
    const dir = tmpDir();
    writeRuleset(dir, {
      ...BASE_RULESET,
      id: 'qsrl-a',
      extends: 'qsrl-b@1.0',
      rules: [],
      items: [],
    });
    writeRuleset(dir, {
      ...BASE_RULESET,
      id: 'qsrl-b',
      extends: 'qsrl-a@1.0',
      rules: [],
      items: [],
    });
    expect(() => loadRuleset('qsrl-a', dir)).toThrow(
      expect.objectContaining({ code: 'UNKNOWN_RULESET' } satisfies Partial<MeasureError>),
    );
  });

  it('throws INVALID_MODEL when an item references a missing rule', () => {
    const dir = tmpDir();
    writeRuleset(dir, {
      ...BASE_RULESET,
      id: 'qsrl-bad',
      items: [
        { code: 'WALL', unit: 'm2', sourceRef: 'x', rules: ['MISSING.RULE'] },
      ],
    });
    expect(() => loadRuleset('qsrl-bad', dir)).toThrow(
      expect.objectContaining({ code: 'INVALID_MODEL' } satisfies Partial<MeasureError>),
    );
  });

  it('resolves the extends chain via deep merge (child rule overrides parent)', () => {
    const dir = tmpDir();
    writeRuleset(dir, { ...BASE_RULESET, id: 'qsrl-parent' });
    writeRuleset(dir, {
      ...BASE_RULESET,
      id: 'qsrl-child',
      extends: 'qsrl-parent@1.0',
      rules: [
        {
          id: 'OPENINGS.WALLING',
          sourceRef: 'CHILD 1.1',
          status: 'draft',
          validatedBy: null,
          validatedOn: null,
          params: { deduct: 'none' },
        },
      ],
      items: [],
    });
    const ruleset = loadRuleset('qsrl-child', dir);
    const rule = ruleset.rules.find(r => r.id === 'OPENINGS.WALLING');
    expect(rule?.params).toEqual({ deduct: 'none' });
    expect(rule?.sourceRef).toBe('CHILD 1.1');
  });

  it('inherits parent items that the child does not override', () => {
    const dir = tmpDir();
    writeRuleset(dir, { ...BASE_RULESET, id: 'qsrl-parent' });
    writeRuleset(dir, {
      ...BASE_RULESET,
      id: 'qsrl-child',
      extends: 'qsrl-parent@1.0',
      rules: [],
      items: [],
    });
    const ruleset = loadRuleset('qsrl-child', dir);
    expect(ruleset.items.some(i => i.code === 'WALL.BLOCK.EXT')).toBe(true);
  });
});

// ── computeEffectiveStatus tests ──────────────────────────────────────────────

describe('computeEffectiveStatus', () => {
  it('returns validated when every rule is validated', () => {
    const ruleset = RulesetSchema.parse({
      ...BASE_RULESET,
      rules: [
        {
          ...BASE_RULESET.rules[0],
          status: 'validated',
          validatedBy: 'J. Smith MRICS',
          validatedOn: '2024-06-01',
        },
      ],
    });
    expect(computeEffectiveStatus(ruleset)).toBe('validated');
  });

  it('returns draft when any rule has status draft', () => {
    const ruleset = RulesetSchema.parse(BASE_RULESET);
    expect(computeEffectiveStatus(ruleset)).toBe('draft');
  });

  it('returns draft when the ruleset has no rules', () => {
    const ruleset = RulesetSchema.parse({ ...BASE_RULESET, rules: [], items: [] });
    expect(computeEffectiveStatus(ruleset)).toBe('draft');
  });

  it('returns draft when at least one rule is draft even if others are validated', () => {
    const ruleset = RulesetSchema.parse({
      ...BASE_RULESET,
      rules: [
        {
          id: 'RULE.VALIDATED',
          sourceRef: 'x 1.1',
          status: 'validated',
          validatedBy: 'J. Smith MRICS',
          validatedOn: '2024-06-01',
          params: {},
        },
        {
          id: 'RULE.DRAFT',
          sourceRef: 'x 1.2',
          status: 'draft',
          validatedBy: null,
          validatedOn: null,
          params: {},
        },
      ],
      items: [],
    });
    expect(computeEffectiveStatus(ruleset)).toBe('draft');
  });
});
