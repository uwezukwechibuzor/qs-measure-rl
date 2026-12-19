// Elemental cost-plan family tests under qsrl-nrm1. [costplan]
import { describe, it, expect } from 'vitest';
import { measure } from '../../src/measure.js';
import type { MeasureRequest } from '../../src/types.js';
import { MeasureError } from '../../src/errors.js';
import * as simple   from '../../data/specs/costplan/simple-costplan.case.js';
import * as elemental from '../../data/specs/costplan/full-elemental.case.js';

function result(model: MeasureRequest['model']) {
  return measure({ family: 'costplan', ruleset: 'qsrl-nrm1', model });
}

// ── simple-costplan (3 elements) [costplan] ───────────────────────────────────

describe('costplan: simple-costplan under qsrl-nrm1 [costplan]', () => {
  it('element 1.1 total = quantity × rate = 200 × 15000 = 3000000 p', () => {
    expect(result(simple.model).items['1.1']?.quantity).toBe('3000000');
  });

  it('WORKS.SUBTOTAL = sum of element totals', () => {
    expect(result(simple.model).items['WORKS.SUBTOTAL']?.quantity).toBe('6700000');
  });

  it('PRELIMS at 12.5% of WORKS.SUBTOTAL = 837500', () => {
    expect(result(simple.model).items['PRELIMS']?.quantity).toBe('837500');
  });

  it('OHP at 6% of (WORKS.SUBTOTAL + PRELIMS) = 452250', () => {
    // correct base = 7537500; wrong base (subtotal only) would give 402000
    expect(result(simple.model).items['OHP']?.quantity).toBe('452250');
  });

  it('FEES at 12.5% of WORKS.COST = 998719 (rounded half-up from 998718.75)', () => {
    expect(result(simple.model).items['FEES']?.quantity).toBe('998719');
  });

  it('OTHER.DEV at 2% of WORKS.COST = 159795', () => {
    expect(result(simple.model).items['OTHER.DEV']?.quantity).toBe('159795');
  });

  it('RISK at 7.5% of BASE.COST (after fees) = 686120', () => {
    // correct base = 9148264; risk-before-fees base = 7989750 → 599231
    expect(result(simple.model).items['RISK']?.quantity).toBe('686120');
  });

  it('INFLATION at 3% of COST.EX.INFLATION = 295032 (rounded half-up from 295031.52)', () => {
    expect(result(simple.model).items['INFLATION']?.quantity).toBe('295032');
  });

  it('COST.EX.INFLATION = BASE.COST + RISK = 9834384', () => {
    expect(result(simple.model).items['COST.EX.INFLATION']?.quantity).toBe('9834384');
  });

  it('COST.TOTAL = COST.EX.INFLATION + INFLATION = 10129416', () => {
    expect(result(simple.model).items['COST.TOTAL']?.quantity).toBe('10129416');
  });

  it('COST.PER.M2 = round_half_up(COST.TOTAL × 1e6 / gifaMm2) = 56275 p/m²', () => {
    expect(result(simple.model).items['COST.PER.M2']?.quantity).toBe('56275');
  });

  it('COST.TOTAL > WORKS.SUBTOTAL (oncosts always add)', () => {
    const total  = BigInt(result(simple.model).items['COST.TOTAL']?.quantity ?? '0');
    const subtot = BigInt(result(simple.model).items['WORKS.SUBTOTAL']?.quantity ?? '0');
    expect(total).toBeGreaterThan(subtot);
  });

  it('records qsrl-nrm1@1.0 in result', () => {
    expect(result(simple.model).ruleset).toBe('qsrl-nrm1@1.0');
  });

  it('full item map equals expected', () => {
    expect(result(simple.model).items).toEqual(simple.expected['qsrl-nrm1']);
  });
});

// ── full-elemental (7 elements, 4 groups) [costplan] ─────────────────────────

describe('costplan: full-elemental under qsrl-nrm1 [costplan]', () => {
  it('WORKS.SUBTOTAL = sum of 7 element totals = 26375000', () => {
    expect(result(elemental.model).items['WORKS.SUBTOTAL']?.quantity).toBe('26375000');
  });

  it('OHP base includes PRELIMS — not WORKS.SUBTOTAL alone', () => {
    // correct OHP (6% of 29671875) = 1780313
    // wrong OHP  (6% of 26375000) = 1582500
    expect(result(elemental.model).items['OHP']?.quantity).toBe('1780313');
  });

  it('RISK base includes FEES + OTHER.DEV (applied after fees)', () => {
    // correct RISK (7.5% of 36012756) = 2700957
    // wrong RISK   (7.5% of 31452188) = 2358914  (fees not yet counted)
    expect(result(elemental.model).items['RISK']?.quantity).toBe('2700957');
  });

  it('COST.EX.INFLATION = everything before inflation = 38713713', () => {
    expect(result(elemental.model).items['COST.EX.INFLATION']?.quantity).toBe('38713713');
  });

  it('COST.TOTAL = 39875124', () => {
    expect(result(elemental.model).items['COST.TOTAL']?.quantity).toBe('39875124');
  });

  it('COST.PER.M2 = 88611 p/m² (= £886.11/m²)', () => {
    expect(result(elemental.model).items['COST.PER.M2']?.quantity).toBe('88611');
  });

  it('COST.TOTAL = WORKS.SUBTOTAL + all oncosts', () => {
    const r = result(elemental.model);
    const subtotal = BigInt(r.items['WORKS.SUBTOTAL']?.quantity ?? '0');
    const oncosts  = ['PRELIMS','OHP','FEES','OTHER.DEV','RISK','INFLATION']
      .reduce((s, k) => s + BigInt(r.items[k]?.quantity ?? '0'), 0n);
    expect(subtotal + oncosts).toBe(BigInt(r.items['COST.TOTAL']?.quantity ?? '0'));
  });

  it('raising any element rate never lowers COST.TOTAL (monotonicity)', () => {
    const baseTotal = BigInt(result(elemental.model).items['COST.TOTAL']?.quantity ?? '0');
    // bump substructure rate from 18000 to 18001
    const higherModel = {
      ...elemental.model,
      elements: elemental.model.elements.map(el =>
        el.code === '1.1' ? { ...el, ratePence: 18001n } : el,
      ),
    };
    const higherTotal = BigInt(result(higherModel).items['COST.TOTAL']?.quantity ?? '0');
    expect(higherTotal).toBeGreaterThan(baseTotal);
  });

  it('wrong OHP base (subtotal only) gives different COST.TOTAL — RL trap check', () => {
    // This test verifies the trap is exercised: the correct answer (39875124) differs
    // from what an agent applying OHP to WORKS.SUBTOTAL alone would compute.
    // Correct OHP = 1780313; wrong OHP = 1582500 → delta = 197813 p
    // This delta propagates through FEES, OTHER.DEV, RISK, INFLATION.
    const correctTotal = result(elemental.model).items['COST.TOTAL']?.quantity;
    expect(correctTotal).toBe('39875124');
    // wrong OHP is 1780313 − 197813 = 1582500 → lower total; just check not equal to wrong total
    expect(correctTotal).not.toBe('39569985'); // approximate wrong total
  });

  it('full item map equals expected', () => {
    expect(result(elemental.model).items).toEqual(elemental.expected['qsrl-nrm1']);
  });
});

// ── property tests [costplan] ─────────────────────────────────────────────────

describe('costplan: property tests [costplan]', () => {
  it('sum of element totals === WORKS.SUBTOTAL for simple plan', () => {
    const r = result(simple.model);
    const elemSum = simple.model.elements.reduce(
      (s, el) => s + BigInt(r.items[el.code]?.quantity ?? '0'),
      0n,
    );
    expect(elemSum).toBe(BigInt(r.items['WORKS.SUBTOTAL']?.quantity ?? '-1'));
  });

  it('sum of element totals === WORKS.SUBTOTAL for full plan', () => {
    const r = result(elemental.model);
    const elemSum = elemental.model.elements.reduce(
      (s, el) => s + BigInt(r.items[el.code]?.quantity ?? '0'),
      0n,
    );
    expect(elemSum).toBe(BigInt(r.items['WORKS.SUBTOTAL']?.quantity ?? '-1'));
  });

  it('COST.TOTAL > COST.EX.INFLATION (inflation always positive given 300 bp)', () => {
    const r = result(simple.model);
    const total = BigInt(r.items['COST.TOTAL']?.quantity ?? '0');
    const exInf = BigInt(r.items['COST.EX.INFLATION']?.quantity ?? '0');
    expect(total).toBeGreaterThan(exInf);
  });

  it('error on unknown element code', () => {
    const badModel = {
      ...simple.model,
      elements: [{ code: '99.99', quantity: '10.00', unit: 'm2' as const, ratePence: 100n }],
    };
    expect(() => result(badModel)).toThrow(/99.99/);
  });

  it('error when wrong family ruleset is requested', () => {
    expect(() => measure({ family: 'costplan', ruleset: 'qsrl-nrm2', model: simple.model }))
      .toThrow(expect.objectContaining({ code: 'RULESET_FAMILY_MISMATCH' } satisfies Partial<MeasureError>));
  });
});
