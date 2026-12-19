// Happy-path BOQ tests under qsrl-nrm2 [boq-happy]
// All expected values are hand-measured; see dimension sheets in data/specs/boq/*.case.ts
import { describe, it, expect } from 'vitest';
import { measure } from '../../src/measure.js';
import type { MeasureRequest } from '../../src/types.js';
import * as singleBox from '../../data/specs/boq/single-room-box.case.js';
import * as twoRoom from '../../data/specs/boq/two-room-bungalow.case.js';

function cloneModel(m: MeasureRequest['model']): MeasureRequest['model'] {
  return JSON.parse(JSON.stringify(m, (_k, v) =>
    typeof v === 'bigint' ? { $b: String(v) } : v,
  ), (_k, v) =>
    v !== null && typeof v === 'object' && '$b' in v ? BigInt(v.$b as string) : v,
  ) as MeasureRequest['model'];
}

describe('BOQ happy-path: qsrl-nrm2 [boq-happy]', () => {
  // ── single-room-box ────────────────────────────────────────────────────────

  describe('single-room-box', () => {
    const req: MeasureRequest = { family: 'boq', ruleset: 'qsrl-nrm2', model: singleBox.model };

    it('returns all expected item codes', () => {
      const result = measure(req);
      expect(Object.keys(result.items).sort()).toEqual(Object.keys(singleBox.expected['qsrl-nrm2']).sort());
    });

    it('returns correct quantities for all items', () => {
      const result = measure(req);
      expect(result.items).toEqual(singleBox.expected['qsrl-nrm2']);
    });

    it('records the ruleset id+version in the result', () => {
      const result = measure(req);
      expect(result.ruleset).toBe('qsrl-nrm2@1.0');
    });

    it('does not mutate the input model', () => {
      const snapshot = cloneModel(singleBox.model);
      measure(req);
      expect(singleBox.model).toEqual(snapshot);
    });
  });

  // ── two-room-bungalow ──────────────────────────────────────────────────────

  describe('two-room-bungalow', () => {
    const req: MeasureRequest = { family: 'boq', ruleset: 'qsrl-nrm2', model: twoRoom.model };

    it('returns all expected item codes', () => {
      const result = measure(req);
      expect(Object.keys(result.items).sort()).toEqual(Object.keys(twoRoom.expected['qsrl-nrm2']).sort());
    });

    it('returns correct quantities for all items', () => {
      const result = measure(req);
      expect(result.items).toEqual(twoRoom.expected['qsrl-nrm2']);
    });

    it('records the ruleset id+version in the result', () => {
      const result = measure(req);
      expect(result.ruleset).toBe('qsrl-nrm2@1.0');
    });

    it('does not mutate the input model', () => {
      const snapshot = cloneModel(twoRoom.model);
      measure(req);
      expect(twoRoom.model).toEqual(snapshot);
    });
  });

  // ── item-level spot checks ─────────────────────────────────────────────────

  it('[single-room-box] WALL.BLOCK.EXT centreline girth × h minus window', () => {
    // 18 800 × 2 400 − 1 800×1 200 = 42 960 000 mm² = 42.96 m²
    const r = measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: singleBox.model });
    expect(r.items['WALL.BLOCK.EXT']?.quantity).toBe('42.96');
  });

  it('[single-room-box] LINTEL counts only openings > 0.5 m²', () => {
    const r = measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: singleBox.model });
    expect(r.items['LINTEL']?.quantity).toBe('1');
  });

  it('[two-room-bungalow] WALL.BLOCK.INT uses both faces of internal wall', () => {
    // 2 × 3 400 × 2 400 − 800×2 100×2 = 12 960 000 mm² = 12.96 m²
    const r = measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: twoRoom.model });
    expect(r.items['WALL.BLOCK.INT']?.quantity).toBe('12.96');
  });

  it('[two-room-bungalow] PLASTER.INT uses room perimeters, deducts both sides with reveals', () => {
    // base = 24 200×2400 = 58 080 000; net(w1) = 360 000; net(d1×2) = 2 360 000
    // 58 080 000 − 2 720 000 = 55 360 000 mm² = 55.36 m²
    const r = measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: twoRoom.model });
    expect(r.items['PLASTER.INT']?.quantity).toBe('55.36');
  });

  it('[two-room-bungalow] SKIRTING deducts internal door width from both room perimeters', () => {
    // 24 200 − 800×2 = 22 600 mm = 22.60 m
    const r = measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: twoRoom.model });
    expect(r.items['SKIRTING']?.quantity).toBe('22.60');
  });

  it('[single-room-box] order of items in result is irrelevant to equality check', () => {
    const r1 = measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: singleBox.model });
    const r2 = measure({ family: 'boq', ruleset: 'qsrl-nrm2', model: singleBox.model });
    // Sort keys to confirm order-invariant equality
    const sorted1 = Object.fromEntries(Object.entries(r1.items).sort(([a], [b]) => a.localeCompare(b)));
    const sorted2 = Object.fromEntries(Object.entries(r2.items).sort(([a], [b]) => a.localeCompare(b)));
    expect(sorted1).toEqual(sorted2);
  });
});
