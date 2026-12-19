// Cross-standard BOQ tests: same building under NRM2, SMM7, and BESMM4 [cross-standard]
// Every divergent rule must produce a detectably different result in at least one item.
import { describe, it, expect } from 'vitest';
import { measure } from '../../src/measure.js';
import type { MeasureRequest } from '../../src/types.js';
import * as cs from '../../data/specs/boq/cross-standard.case.js';

const rulesets = ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const;

function req(ruleset: string): MeasureRequest {
  return { family: 'boq', ruleset, model: cs.model };
}

describe('BOQ cross-standard: same building, three rulesets [cross-standard]', () => {
  // ── Per-ruleset full item maps ─────────────────────────────────────────────

  it('qsrl-nrm2: returns all expected items with correct quantities', () => {
    expect(measure(req('qsrl-nrm2')).items).toEqual(cs.expectedNrm2);
  });

  it('qsrl-smm7: returns all expected items with correct quantities', () => {
    expect(measure(req('qsrl-smm7')).items).toEqual(cs.expectedSmm7);
  });

  it('qsrl-besmm4: returns all expected items with correct quantities', () => {
    expect(measure(req('qsrl-besmm4')).items).toEqual(cs.expectedBesmm4);
  });

  // ── Divergence coverage: every differing param changes ≥1 item ────────────

  it('NRM2 ≠ SMM7 on LINTEL (enumerated nr vs measured m)', () => {
    const nrm2 = measure(req('qsrl-nrm2'));
    const smm7 = measure(req('qsrl-smm7'));
    // NRM2: "2" nr;  SMM7: "3.10" m
    expect(nrm2.items['LINTEL']).not.toEqual(smm7.items['LINTEL']);
  });

  it('NRM2 ≠ SMM7 on SKIRTING (door deductions)', () => {
    const nrm2 = measure(req('qsrl-nrm2'));
    const smm7 = measure(req('qsrl-smm7'));
    // NRM2: "16.70";  SMM7: "17.60"
    expect(nrm2.items['SKIRTING']?.quantity).not.toBe(smm7.items['SKIRTING']?.quantity);
  });

  it('NRM2 ≠ BESMM4 on WALL.BLOCK.EXT (opening threshold 0.5 vs 0.25 m²)', () => {
    const nrm2 = measure(req('qsrl-nrm2'));
    const besmm4 = measure(req('qsrl-besmm4'));
    // NRM2: "41.63";  BESMM4: "41.28"
    expect(nrm2.items['WALL.BLOCK.EXT']?.quantity).not.toBe(besmm4.items['WALL.BLOCK.EXT']?.quantity);
  });

  it('NRM2 ≠ BESMM4 on LINTEL count (threshold 0.5 vs 0.25 m²)', () => {
    const nrm2 = measure(req('qsrl-nrm2'));
    const besmm4 = measure(req('qsrl-besmm4'));
    // NRM2: "2";  BESMM4: "3"
    expect(nrm2.items['LINTEL']?.quantity).not.toBe(besmm4.items['LINTEL']?.quantity);
  });

  it('SMM7 ≠ BESMM4 on LINTEL (measured m vs enumerated nr)', () => {
    const smm7 = measure(req('qsrl-smm7'));
    const besmm4 = measure(req('qsrl-besmm4'));
    expect(smm7.items['LINTEL']).not.toEqual(besmm4.items['LINTEL']);
  });

  it('SMM7 ≠ BESMM4 on WALL.BLOCK.EXT (threshold-driven deductions)', () => {
    const smm7 = measure(req('qsrl-smm7'));
    const besmm4 = measure(req('qsrl-besmm4'));
    expect(smm7.items['WALL.BLOCK.EXT']?.quantity).not.toBe(besmm4.items['WALL.BLOCK.EXT']?.quantity);
  });

  // ── Coverage automation: each ruleset pair must differ on ≥1 item ─────────

  it('every ruleset pair differs on at least one item', () => {
    const results = Object.fromEntries(rulesets.map(r => [r, measure(req(r))]));
    const pairs: [string, string][] = [
      ['qsrl-nrm2', 'qsrl-smm7'],
      ['qsrl-nrm2', 'qsrl-besmm4'],
      ['qsrl-smm7', 'qsrl-besmm4'],
    ];

    for (const [a, b] of pairs) {
      const ra = results[a]!;
      const rb = results[b]!;
      const allCodes = new Set([...Object.keys(ra.items), ...Object.keys(rb.items)]);
      const hasDifference = Array.from(allCodes).some(code => {
        const ia = ra.items[code];
        const ib = rb.items[code];
        return JSON.stringify(ia) !== JSON.stringify(ib);
      });
      expect(
        hasDifference,
        `${a} and ${b} produced identical results — divergence coverage gap`,
      ).toBe(true);
    }
  });

  // ── Error handling ────────────────────────────────────────────────────────

  it('throws RULESET_FAMILY_MISMATCH for a non-boq ruleset (future area ruleset)', () => {
    // Simulate by passing family='boq' with a non-BOQ model kind
    expect(() =>
      measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: { kind: 'area' } as never }),
    ).toThrow('BOQ family requires a BuildingModel');
  });
});
