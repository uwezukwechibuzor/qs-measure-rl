// Happy-path boq-extract tests: text schedule → parser → BOQ engine [boq-extract]
// Verifies that the description parser correctly reconstructs building geometry
// and that the engine produces correct quantities for all three rulesets.
import { describe, it, expect } from 'vitest';
import { measure } from '../../src/measure.js';
import type { MeasureRequest } from '../../src/types.js';
import * as terrace from '../../data/specs/boq-extract/extract-terrace-spec.case.js';
import * as sixRoom from '../../data/specs/boq-extract/extract-six-room-brief.case.js';
import * as highRise from '../../data/specs/boq-extract/extract-high-rise-spec.case.js';
import { parseDrawingDescription } from '../../src/families/boq-extract/parser.js';

// ── Helpers ─────────────────────────────────────────────────────────────────

function req(family: 'boq-extract', ruleset: string, model: MeasureRequest['model']): MeasureRequest {
  return { family, ruleset, model };
}

// ── Parser unit tests ────────────────────────────────────────────────────────

describe('parseDrawingDescription [boq-extract]', () => {
  it('extracts plan dimensions from terrace schedule', () => {
    const m = parseDrawingDescription(terrace.model.text);
    expect(m.externalOutline[1]?.x).toBe(9000n);
    expect(m.externalOutline[2]?.y).toBe(6000n);
  });

  it('extracts storey height from terrace schedule', () => {
    const m = parseDrawingDescription(terrace.model.text);
    expect(m.storeyHeightMm).toBe(3300n);
  });

  it('extracts foundation from high-rise schedule', () => {
    const m = parseDrawingDescription(highRise.model.text);
    expect(m.foundation.depthMm).toBe(1800n);
    expect(m.foundation.widthMm).toBe(1200n);
  });

  it('creates 2 rooms from terrace schedule (1 NS wall)', () => {
    const m = parseDrawingDescription(terrace.model.text);
    expect(m.rooms.length).toBe(2);
  });

  it('creates 6 rooms from six-room schedule (2 NS + 1 EW wall)', () => {
    const m = parseDrawingDescription(sixRoom.model.text);
    expect(m.rooms.length).toBe(6);
  });

  it('assigns internal walls the correct segment lengths', () => {
    // Terrace: NS wall at x=4500, interior length = 6000-300-300 = 5400 mm
    const m = parseDrawingDescription(terrace.model.text);
    const wall = m.internalWalls[0];
    expect(wall?.id).toBe('wall-p1');
    if (wall?.segment) {
      const len = wall.segment.endMm.y - wall.segment.startMm.y;
      expect(len).toBe(5400n);
    }
  });

  it('assigns NS wall correct centreline x', () => {
    const m = parseDrawingDescription(terrace.model.text);
    const wall = m.internalWalls[0];
    expect(wall?.segment?.startMm.x).toBe(4500n);
  });

  it('places all openings on the correct host wall', () => {
    const m = parseDrawingDescription(terrace.model.text);
    const extWalls = m.openings.filter(o => o.hostWallId.startsWith('ext-'));
    const intWalls = m.openings.filter(o => o.hostWallId.startsWith('wall-'));
    expect(extWalls.length).toBe(5);  // 4 ext + 1 on wall-p1 is 5 ext, but...
    // south=2, east=1, north=1, west=1 → 5 ext; wall-p1=1 → 1 int
    expect(extWalls.length).toBe(5);
    expect(intWalls.length).toBe(1);
  });

  it('assigns opening dimensions correctly (non-overlapping positions)', () => {
    const m = parseDrawingDescription(terrace.model.text);
    // South: w1=1200×1600, w2=800×600
    const southOpenings = m.openings.filter(o => o.hostWallId === 'ext-0');
    expect(southOpenings.length).toBe(2);
    expect(southOpenings[0]?.widthMm).toBe(1200n);
    expect(southOpenings[0]?.heightMm).toBe(1600n);
    expect(southOpenings[1]?.widthMm).toBe(800n);
    expect(southOpenings[1]?.heightMm).toBe(600n);
    // No overlap: w1 ends at 500+1200=1700, w2 starts at 1700+500=2200
    expect(southOpenings[1]?.distanceFromStartMm).toBe(2200n);
  });

  it('six-room: EW wall at correct centreline y', () => {
    const m = parseDrawingDescription(sixRoom.model.text);
    const ew = m.internalWalls.find(w => w.id === 'wall-p3');
    expect(ew?.segment?.startMm.y).toBe(4000n);
  });

  it('six-room: EW wall interior segment length = 12000-600 = 11400 mm', () => {
    const m = parseDrawingDescription(sixRoom.model.text);
    const ew = m.internalWalls.find(w => w.id === 'wall-p3');
    if (ew?.segment) {
      const len = ew.segment.endMm.x - ew.segment.startMm.x;
      expect(len).toBe(11400n);
    }
  });
});

// ── Integration: parser → engine produces correct quantities ─────────────────

describe('boq-extract terrace qsrl-nrm2 [boq-extract]', () => {
  it('produces correct WALL.BLOCK.EXT', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', terrace.model));
    expect(r.items['WALL.BLOCK.EXT']?.quantity).toBe('88.77');
  });

  it('produces correct PLASTER.INT', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', terrace.model));
    expect(r.items['PLASTER.INT']?.quantity).toBe('121.26');
  });

  it('produces correct LINTEL count', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', terrace.model));
    expect(r.items['LINTEL']?.quantity).toBe('4');
  });

  it('produces correct EXCAV.TRENCH', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', terrace.model));
    expect(r.items['EXCAV.TRENCH']?.quantity).toBe('12.96');
  });

  it('produces all expected items matching adversarial-tall-commercial NRM2', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', terrace.model));
    expect(r.items).toEqual(terrace.expected['qsrl-nrm2']);
  });
});

describe('boq-extract terrace qsrl-besmm4 [boq-extract]', () => {
  it('BESMM4 PLASTER is larger than NRM2 (negative-net reveals)', () => {
    const nrm2 = measure(req('boq-extract', 'qsrl-nrm2', terrace.model));
    const besmm4 = measure(req('boq-extract', 'qsrl-besmm4', terrace.model));
    expect(parseFloat(besmm4.items['PLASTER.INT']?.quantity ?? '0')).toBeGreaterThan(
      parseFloat(nrm2.items['PLASTER.INT']?.quantity ?? '0'),
    );
  });

  it('produces all expected items matching adversarial-tall-commercial BESMM4', () => {
    const r = measure(req('boq-extract', 'qsrl-besmm4', terrace.model));
    expect(r.items).toEqual(terrace.expected['qsrl-besmm4']);
  });
});

describe('boq-extract six-room qsrl-nrm2 [boq-extract]', () => {
  it('produces correct WALL.BLOCK.INT (3 internal walls)', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', sixRoom.model));
    expect(r.items['WALL.BLOCK.INT']?.quantity).toBe('115.02');
  });

  it('produces all expected items matching adversarial-six-room-grid NRM2', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', sixRoom.model));
    expect(r.items).toEqual(sixRoom.expected['qsrl-nrm2']);
  });

  it('produces all expected items matching adversarial-six-room-grid BESMM4', () => {
    const r = measure(req('boq-extract', 'qsrl-besmm4', sixRoom.model));
    expect(r.items).toEqual(sixRoom.expected['qsrl-besmm4']);
  });
});

describe('boq-extract high-rise qsrl-nrm2 [boq-extract]', () => {
  it('produces correct EXCAV.TRENCH for deep foundation', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', highRise.model));
    expect(r.items['EXCAV.TRENCH']?.quantity).toBe('57.89');
  });

  it('produces all expected items matching adversarial-high-rise NRM2', () => {
    const r = measure(req('boq-extract', 'qsrl-nrm2', highRise.model));
    expect(r.items).toEqual(highRise.expected['qsrl-nrm2']);
  });

  it('produces all expected items matching adversarial-high-rise SMM7', () => {
    const r = measure(req('boq-extract', 'qsrl-smm7', highRise.model));
    expect(r.items).toEqual(highRise.expected['qsrl-smm7']);
  });

  it('produces all expected items matching adversarial-high-rise BESMM4', () => {
    const r = measure(req('boq-extract', 'qsrl-besmm4', highRise.model));
    expect(r.items).toEqual(highRise.expected['qsrl-besmm4']);
  });
});
