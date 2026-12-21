// DXF drawing extraction tests: canonical DXF → parser → BOQ engine [boq-extract-dxf]
// Verifies that the DXF parser reconstructs the same BuildingModel geometry
// as the equivalent text schedule (adversarial-tall-commercial / adversarial-high-rise),
// and that the engine produces the same quantities for all three rulesets.
import { describe, it, expect } from 'vitest';
import { measure } from '../../src/measure.js';
import type { MeasureRequest } from '../../src/types.js';
import * as terrace   from '../../data/specs/boq-extract-dxf/extract-dxf-terrace.case.js';
import * as highRise  from '../../data/specs/boq-extract-dxf/extract-dxf-high-rise.case.js';
import { parseDxfToModel } from '../../src/families/boq-extract-dxf/dxf-parser.js';

function req(ruleset: string, model: MeasureRequest['model']): MeasureRequest {
  return { family: 'boq-extract-dxf', ruleset, model };
}

// ── DXF parser unit tests ────────────────────────────────────────────────────

describe('parseDxfToModel [boq-extract-dxf]', () => {
  it('extracts building width and depth from EXT-WALLS LWPOLYLINE', () => {
    const m = parseDxfToModel(terrace.model.content);
    expect(m.externalOutline[1]?.x).toBe(9000n);
    expect(m.externalOutline[2]?.y).toBe(6000n);
  });

  it('extracts storey height from BLDG-STOREY TEXT annotation', () => {
    const m = parseDxfToModel(terrace.model.content);
    expect(m.storeyHeightMm).toBe(3300n);
  });

  it('extracts external wall thickness from BLDG-EXT-T TEXT annotation', () => {
    const m = parseDxfToModel(terrace.model.content);
    expect(m.externalWallThicknessMm).toBe(300n);
  });

  it('extracts foundation from BLDG-FOUND TEXT annotation', () => {
    const m = parseDxfToModel(terrace.model.content);
    expect(m.foundation.depthMm).toBe(750n);
    expect(m.foundation.widthMm).toBe(600n);
  });

  it('extracts foundation from high-rise BLDG-FOUND', () => {
    const m = parseDxfToModel(highRise.model.content);
    expect(m.foundation.depthMm).toBe(1800n);
    expect(m.foundation.widthMm).toBe(1200n);
  });

  it('creates 1 internal wall from INT-WALL-P1-100 LINE entity', () => {
    const m = parseDxfToModel(terrace.model.content);
    expect(m.internalWalls.length).toBe(1);
    expect(m.internalWalls[0]?.id).toBe('wall-p1');
    expect(m.internalWalls[0]?.thicknessMm).toBe(100n);
  });

  it('assigns NS internal wall the correct segment coordinates', () => {
    // INT-WALL-P1-100: LINE (4500,300)→(4500,5700)
    const m = parseDxfToModel(terrace.model.content);
    const wall = m.internalWalls[0];
    expect(wall?.segment?.startMm).toEqual({ x: 4500n, y: 300n });
    expect(wall?.segment?.endMm).toEqual({ x: 4500n, y: 5700n });
  });

  it('generates 2 rooms from 1 NS wall (terrace)', () => {
    const m = parseDxfToModel(terrace.model.content);
    expect(m.rooms.length).toBe(2);
  });

  it('generates 2 rooms from 1 NS wall (high-rise)', () => {
    const m = parseDxfToModel(highRise.model.content);
    expect(m.rooms.length).toBe(2);
  });

  it('extracts 6 openings from terrace DXF', () => {
    const m = parseDxfToModel(terrace.model.content);
    expect(m.openings.length).toBe(6);
  });

  it('extracts 9 openings from high-rise DXF', () => {
    const m = parseDxfToModel(highRise.model.content);
    expect(m.openings.length).toBe(9);
  });

  it('assigns external openings to ext-{n} host walls', () => {
    const m = parseDxfToModel(terrace.model.content);
    const extOpenings = m.openings.filter(o => o.hostWallId.startsWith('ext-'));
    expect(extOpenings.length).toBe(5);
  });

  it('assigns internal openings to wall-p1 host wall', () => {
    const m = parseDxfToModel(terrace.model.content);
    const intOpenings = m.openings.filter(o => o.hostWallId === 'wall-p1');
    expect(intOpenings.length).toBe(1);
    expect(intOpenings[0]?.widthMm).toBe(900n);
    expect(intOpenings[0]?.heightMm).toBe(2100n);
  });

  it('computes distanceFromStart for south-wall opening (wall 0: dist = INSERT_X)', () => {
    const m = parseDxfToModel(terrace.model.content);
    const w1 = m.openings.find(o => o.hostWallId === 'ext-0' && o.widthMm === 1200n);
    expect(w1?.distanceFromStartMm).toBe(500n);
  });

  it('computes distanceFromStart for north-wall opening (wall 2: dist = width - INSERT_X)', () => {
    // EXT-OPEN-2-WINDOW-500x600: INSERT_X=8500, buildingWidth=9000 → dist=500
    const m = parseDxfToModel(terrace.model.content);
    const sm1 = m.openings.find(o => o.hostWallId === 'ext-2' && o.widthMm === 500n);
    expect(sm1?.distanceFromStartMm).toBe(500n);
  });

  it('computes distanceFromStart for west-wall opening (wall 3: dist = depth - INSERT_Y)', () => {
    // EXT-OPEN-3-DOOR-1000x2100: INSERT_Y=4500, buildingDepth=6000 → dist=1500
    const m = parseDxfToModel(terrace.model.content);
    const d1 = m.openings.find(o => o.hostWallId === 'ext-3' && o.widthMm === 1000n);
    expect(d1?.distanceFromStartMm).toBe(1500n);
  });

  it('computes distanceFromStart for internal NS wall opening (dist = INSERT_Y - startMm.y)', () => {
    // INT-OPEN-P1-DOOR-900x2100: INSERT_Y=800, startMm.y=300 → dist=500
    const m = parseDxfToModel(terrace.model.content);
    const d2 = m.openings.find(o => o.hostWallId === 'wall-p1');
    expect(d2?.distanceFromStartMm).toBe(500n);
  });

  it('extracts 501 mm width for narrow north window in high-rise', () => {
    const m = parseDxfToModel(highRise.model.content);
    const sm2 = m.openings.find(o => o.widthMm === 501n);
    expect(sm2?.heightMm).toBe(1000n);
  });
});

// ── Integration: boq-extract-dxf × all three rulesets ───────────────────────

describe('boq-extract-dxf terrace × qsrl-nrm2', () => {
  it('scores every item exactly', () => {
    const result = measure(req('qsrl-nrm2', terrace.model));
    for (const [key, exp] of Object.entries(terrace.expected['qsrl-nrm2'])) {
      expect(result.items[key]?.quantity, key).toBe(exp.quantity);
      expect(result.items[key]?.unit,     key).toBe(exp.unit);
    }
  });
});

describe('boq-extract-dxf terrace × qsrl-smm7', () => {
  it('scores every item exactly', () => {
    const result = measure(req('qsrl-smm7', terrace.model));
    for (const [key, exp] of Object.entries(terrace.expected['qsrl-smm7'])) {
      expect(result.items[key]?.quantity, key).toBe(exp.quantity);
      expect(result.items[key]?.unit,     key).toBe(exp.unit);
    }
  });
});

describe('boq-extract-dxf terrace × qsrl-besmm4', () => {
  it('scores every item exactly', () => {
    const result = measure(req('qsrl-besmm4', terrace.model));
    for (const [key, exp] of Object.entries(terrace.expected['qsrl-besmm4'])) {
      expect(result.items[key]?.quantity, key).toBe(exp.quantity);
      expect(result.items[key]?.unit,     key).toBe(exp.unit);
    }
  });
});

describe('boq-extract-dxf high-rise × qsrl-nrm2', () => {
  it('scores every item exactly', () => {
    const result = measure(req('qsrl-nrm2', highRise.model));
    for (const [key, exp] of Object.entries(highRise.expected['qsrl-nrm2'])) {
      expect(result.items[key]?.quantity, key).toBe(exp.quantity);
      expect(result.items[key]?.unit,     key).toBe(exp.unit);
    }
  });
});

describe('boq-extract-dxf high-rise × qsrl-smm7', () => {
  it('scores every item exactly', () => {
    const result = measure(req('qsrl-smm7', highRise.model));
    for (const [key, exp] of Object.entries(highRise.expected['qsrl-smm7'])) {
      expect(result.items[key]?.quantity, key).toBe(exp.quantity);
      expect(result.items[key]?.unit,     key).toBe(exp.unit);
    }
  });
});

describe('boq-extract-dxf high-rise × qsrl-besmm4', () => {
  it('scores every item exactly', () => {
    const result = measure(req('qsrl-besmm4', highRise.model));
    for (const [key, exp] of Object.entries(highRise.expected['qsrl-besmm4'])) {
      expect(result.items[key]?.quantity, key).toBe(exp.quantity);
      expect(result.items[key]?.unit,     key).toBe(exp.unit);
    }
  });
});
