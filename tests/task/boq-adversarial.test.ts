// Adversarial BOQ tests: girth traps, threshold boundary, two-sided, reveals,
// rounding, enumerated lintels, full-house, and error paths. [boq-adv]
import { describe, it, expect } from 'vitest';
import { measure } from '../../src/measure.js';
import { MeasureError } from '../../src/errors.js';
import type { MeasureRequest } from '../../src/types.js';

import * as girth      from '../../data/specs/boq/adversarial-girth.case.js';
import * as thresholds from '../../data/specs/boq/adversarial-thresholds.case.js';
import * as twoSided   from '../../data/specs/boq/adversarial-two-sided.case.js';
import * as reveals    from '../../data/specs/boq/adversarial-reveals.case.js';
import * as rounding   from '../../data/specs/boq/adversarial-rounding.case.js';
import * as enumerated from '../../data/specs/boq/adversarial-enumerated.case.js';
import * as fullHouse  from '../../data/specs/boq/adversarial-full-house.case.js';
import * as invalid    from '../../data/specs/boq/adversarial-invalid.case.js';

// ── helpers ───────────────────────────────────────────────────────────────────

function req(ruleset: string, model: MeasureRequest['model']): MeasureRequest {
  return { family: 'boq', ruleset, model };
}

function result(ruleset: string, model: MeasureRequest['model']) {
  return measure(req(ruleset, model));
}

// ── adversarial-girth [boq-adv] ───────────────────────────────────────────────

describe('adversarial-girth: L-plan centreline girth = ext − 4t [boq-adv]', () => {
  const rulesets = ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const;

  for (const rs of rulesets) {
    describe(rs, () => {
      it('returns all expected items', () => {
        expect(Object.keys(result(rs, girth.model).items).sort())
          .toEqual(Object.keys(girth.expected[rs]).sort());
      });

      it('returns correct quantities', () => {
        expect(result(rs, girth.model).items).toEqual(girth.expected[rs]);
      });

      it('WALL.BLOCK.EXT uses centreline 18 800 mm not enclosing-rectangle 20 000 mm', () => {
        const r = result(rs, girth.model);
        expect(r.items['WALL.BLOCK.EXT']?.quantity).toBe('45.12');
        expect(r.items['WALL.BLOCK.EXT']?.quantity).not.toBe('48.00');
        expect(r.items['WALL.BLOCK.EXT']?.quantity).not.toBe('43.68');
      });

      it('SCREED uses actual L-plan area not enclosing-rectangle area', () => {
        const r = result(rs, girth.model);
        expect(r.items['SCREED']?.quantity).toBe('15.36');
        expect(r.items['SCREED']?.quantity).not.toBe('18.36');
      });
    });
  }
});

// ── adversarial-thresholds [boq-adv] ─────────────────────────────────────────

describe('adversarial-thresholds: opening deduction boundary [boq-adv]', () => {
  it('[nrm2] WALL.BLOCK.EXT only deducts ABOVE (600000 > 500000)', () => {
    const r = result('qsrl-nrm2', thresholds.model);
    expect(r.items['WALL.BLOCK.EXT']?.quantity).toBe('44.52');
  });

  it('[besmm4] WALL.BLOCK.EXT deducts AT + ABOVE + BETWEEN', () => {
    const r = result('qsrl-besmm4', thresholds.model);
    expect(r.items['WALL.BLOCK.EXT']?.quantity).toBe('43.72');
  });

  it('[nrm2] PLASTER.INT no deductions (ABOVE=600000 < 1000000 threshold)', () => {
    const r = result('qsrl-nrm2', thresholds.model);
    expect(r.items['PLASTER.INT']?.quantity).toBe('42.24');
  });

  it('[besmm4] PLASTER.INT three negative-net openings each add to plaster', () => {
    const r = result('qsrl-besmm4', thresholds.model);
    expect(r.items['PLASTER.INT']?.quantity).toBe('42.58');
  });

  it('[nrm2] LINTEL counts 1 nr (AT not > 500 000)', () => {
    expect(result('qsrl-nrm2', thresholds.model).items['LINTEL']?.quantity).toBe('1');
  });

  it('[smm7] LINTEL measures 1.30 m (ABOVE 1000 + 2×150 bearing)', () => {
    expect(result('qsrl-smm7', thresholds.model).items['LINTEL']?.quantity).toBe('1.30');
  });

  it('[besmm4] LINTEL counts 3 nr (AT, ABOVE, BETWEEN all > 250 000)', () => {
    expect(result('qsrl-besmm4', thresholds.model).items['LINTEL']?.quantity).toBe('3');
  });

  for (const rs of ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const) {
    it(`[${rs}] full item map equals expected`, () => {
      expect(result(rs, thresholds.model).items).toEqual(thresholds.expected[rs]);
    });
  }
});

// ── adversarial-two-sided [boq-adv] ──────────────────────────────────────────

describe('adversarial-two-sided: internal openings deducted from both faces [boq-adv]', () => {
  it('[nrm2] PLASTER.INT deducts d1 and bl1 from both room faces', () => {
    expect(result('qsrl-nrm2', twoSided.model).items['PLASTER.INT']?.quantity).toBe('67.92');
  });

  it('[nrm2] SKIRTING deducts door width × 2 (both rooms)', () => {
    expect(result('qsrl-nrm2', twoSided.model).items['SKIRTING']?.quantity).toBe('28.30');
  });

  it('[smm7] SKIRTING does NOT deduct doors', () => {
    expect(result('qsrl-smm7', twoSided.model).items['SKIRTING']?.quantity).toBe('30.10');
  });

  it('[smm7] LINTEL measures 4.50 m (w1+d1+bl1 with bearing)', () => {
    expect(result('qsrl-smm7', twoSided.model).items['LINTEL']?.quantity).toBe('4.50');
  });

  for (const rs of ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const) {
    it(`[${rs}] full item map equals expected`, () => {
      expect(result(rs, twoSided.model).items).toEqual(twoSided.expected[rs]);
    });
  }
});

// ── adversarial-reveals [boq-adv] ────────────────────────────────────────────

describe('adversarial-reveals: different wall thicknesses produce different reveals [boq-adv]', () => {
  it('[nrm2] PLASTER.INT does not apply reveals to w1 (below threshold)', () => {
    // If w1 reveals were wrongly applied: 56.82 + reveals(w1) ≠ 56.82
    expect(result('qsrl-nrm2', reveals.model).items['PLASTER.INT']?.quantity).toBe('56.82');
  });

  it('[besmm4] PLASTER.INT includes w1 net (−180 000, adds to plaster)', () => {
    expect(result('qsrl-besmm4', reveals.model).items['PLASTER.INT']?.quantity).toBe('56.68');
  });

  it('[nrm2] PLASTER.INT does not deduct bl1 (960000 < 1000000 threshold)', () => {
    // bl1 (960 000 mm²) is below NRM2 1 000 000 mm² threshold (§28 Note 3) — not deducted
    expect(result('qsrl-nrm2', reveals.model).items['PLASTER.INT']?.quantity).toBe('56.82');
  });

  it('[smm7] LINTEL measures 2.60 m (w2=1500 + bl1=1100 with bearing)', () => {
    expect(result('qsrl-smm7', reveals.model).items['LINTEL']?.quantity).toBe('2.60');
  });

  for (const rs of ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const) {
    it(`[${rs}] full item map equals expected`, () => {
      expect(result(rs, reveals.model).items).toEqual(reveals.expected[rs]);
    });
  }
});

// ── adversarial-rounding [boq-adv] ───────────────────────────────────────────

describe('adversarial-rounding: half-up 2dp, sum-then-round [boq-adv]', () => {
  it('[nrm2] WALL.BLOCK.EXT rounds UP (rem=950000 ≥ 500000)', () => {
    expect(result('qsrl-nrm2', rounding.model).items['WALL.BLOCK.EXT']?.quantity).toBe('22.06');
  });

  it('[nrm2] RENDER.EXT rounds UP (rem=950000)', () => {
    expect(result('qsrl-nrm2', rounding.model).items['RENDER.EXT']?.quantity).toBe('23.50');
  });

  it('[nrm2] PLASTER.INT no deductions (w1=500500 < 1000000 threshold)', () => {
    expect(result('qsrl-nrm2', rounding.model).items['PLASTER.INT']?.quantity).toBe('21.12');
  });

  it('[smm7] LINTEL is 0.80 m not rounded up to 1.00 m', () => {
    expect(result('qsrl-smm7', rounding.model).items['LINTEL']?.quantity).toBe('0.80');
  });

  it('[besmm4] BESMM4 adds w2 (250800 > 250000) for WALL.BLOCK.EXT and RENDER.EXT', () => {
    expect(result('qsrl-besmm4', rounding.model).items['WALL.BLOCK.EXT']?.quantity).toBe('21.81');
    expect(result('qsrl-besmm4', rounding.model).items['RENDER.EXT']?.quantity).toBe('23.25');
  });

  it('[besmm4] PLASTER.INT same as NRM2 (w2 reveals ≈ opening: net=2700mm² not negative)', () => {
    expect(result('qsrl-besmm4', rounding.model).items['PLASTER.INT']?.quantity).toBe('20.99');
  });

  for (const rs of ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const) {
    it(`[${rs}] full item map equals expected`, () => {
      expect(result(rs, rounding.model).items).toEqual(rounding.expected[rs]);
    });
  }
});

// ── adversarial-enumerated [boq-adv] ─────────────────────────────────────────

describe('adversarial-enumerated: NRM2/BESMM4 count lintels; SMM7 measures m [boq-adv]', () => {
  it('[nrm2] LINTEL counts 4 nr (sm1 420 000 misses 500 000 threshold)', () => {
    expect(result('qsrl-nrm2', enumerated.model).items['LINTEL']?.quantity).toBe('4');
  });

  it('[smm7] LINTEL measures 7.60 m with 2×150 bearing per opening', () => {
    expect(result('qsrl-smm7', enumerated.model).items['LINTEL']?.quantity).toBe('7.60');
  });

  it('[besmm4] LINTEL counts 5 nr (sm1 420 000 > 250 000 threshold)', () => {
    expect(result('qsrl-besmm4', enumerated.model).items['LINTEL']?.quantity).toBe('5');
  });

  it('[besmm4] PLASTER.INT larger than NRM2 (sm1 net = −150 000 adds to plaster)', () => {
    const nrm2 = result('qsrl-nrm2', enumerated.model).items['PLASTER.INT']?.quantity;
    const besmm4 = result('qsrl-besmm4', enumerated.model).items['PLASTER.INT']?.quantity;
    expect(nrm2).toBe('42.93');
    expect(besmm4).toBe('43.08');
    expect(Number(nrm2)).toBeLessThan(Number(besmm4));
  });

  for (const rs of ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const) {
    it(`[${rs}] full item map equals expected`, () => {
      expect(result(rs, enumerated.model).items).toEqual(enumerated.expected[rs]);
    });
  }
});

// ── adversarial-full-house [boq-adv] ─────────────────────────────────────────

describe('adversarial-full-house: all rules active on a 4-room building [boq-adv]', () => {
  it('[nrm2] PLASTER.INT integrates ext + int walls with reveals', () => {
    expect(result('qsrl-nrm2', fullHouse.model).items['PLASTER.INT']?.quantity).toBe('103.68');
  });

  it('[besmm4] PLASTER.INT larger than NRM2 (sm1 net = −196 000 adds area)', () => {
    const nrm2 = result('qsrl-nrm2', fullHouse.model).items['PLASTER.INT']?.quantity;
    const b4   = result('qsrl-besmm4', fullHouse.model).items['PLASTER.INT']?.quantity;
    expect(Number(b4)).toBeGreaterThan(Number(nrm2));
    expect(b4).toBe('103.88');
  });

  it('[nrm2] LINTEL counts 6 nr (sm1 260 000 misses 500 000 threshold)', () => {
    expect(result('qsrl-nrm2', fullHouse.model).items['LINTEL']?.quantity).toBe('6');
  });

  it('[smm7] LINTEL measures 8.50 m (all openings with 2×150 bearing)', () => {
    expect(result('qsrl-smm7', fullHouse.model).items['LINTEL']?.quantity).toBe('8.50');
  });

  it('[besmm4] LINTEL counts 7 nr (sm1 260 000 > 250 000)', () => {
    expect(result('qsrl-besmm4', fullHouse.model).items['LINTEL']?.quantity).toBe('7');
  });

  it('[nrm2] SKIRTING deducts d1 (ext) and d2, d3 (int×2 each)', () => {
    expect(result('qsrl-nrm2', fullHouse.model).items['SKIRTING']?.quantity).toBe('41.80');
  });

  it('[smm7] SKIRTING does NOT deduct doors', () => {
    expect(result('qsrl-smm7', fullHouse.model).items['SKIRTING']?.quantity).toBe('46.40');
  });

  it('[nrm2] WALL.BLOCK.INT uses both faces of both internal walls', () => {
    expect(result('qsrl-nrm2', fullHouse.model).items['WALL.BLOCK.INT']?.quantity).toBe('49.08');
  });

  it('[nrm2] SCREED sums 4 rooms, each 3650×2150', () => {
    expect(result('qsrl-nrm2', fullHouse.model).items['SCREED']?.quantity).toBe('31.39');
  });

  it('[nrm2] EXCAV uses centreline girth 24 800 mm', () => {
    expect(result('qsrl-nrm2', fullHouse.model).items['EXCAV.TRENCH']?.quantity).toBe('8.93');
  });

  for (const rs of ['qsrl-nrm2', 'qsrl-smm7', 'qsrl-besmm4'] as const) {
    it(`[${rs}] full item map equals expected`, () => {
      expect(result(rs, fullHouse.model).items).toEqual(fullHouse.expected[rs]);
    });
  }
});

// ── adversarial-invalid [boq-adv] ────────────────────────────────────────────

describe('adversarial-invalid: engine throws MeasureError for bad inputs [boq-adv]', () => {
  it('INVALID_MODEL when model.kind is not "building"', () => {
    expect(() => measure(invalid.invalidModelReq)).toThrow(MeasureError);
    try {
      measure(invalid.invalidModelReq);
    } catch (e) {
      expect((e as MeasureError).code).toBe('INVALID_MODEL');
    }
  });

  it('UNKNOWN_RULESET when ruleset id does not exist', () => {
    expect(() => measure(invalid.unknownRulesetReq)).toThrow(MeasureError);
    try {
      measure(invalid.unknownRulesetReq);
    } catch (e) {
      expect((e as MeasureError).code).toBe('UNKNOWN_RULESET');
    }
  });

  it('validModel itself produces a successful result under qsrl-nrm2', () => {
    const r = measure(req('qsrl-nrm2', invalid.validModel));
    expect(typeof r.items).toBe('object');
    expect(Object.keys(r.items).length).toBeGreaterThan(0);
  });
});
