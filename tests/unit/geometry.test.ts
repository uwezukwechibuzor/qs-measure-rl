import { describe, it, expect } from 'vitest';
import {
  validateRectilinear,
  isRectilinear,
  perimeterMm,
  areaMm2,
  cornerCounts,
  centreLineGirthMm,
  translate,
  rotate90ccw,
  wallOrientation,
  wallLengthMm,
  findJunctions,
  clearLengthMm,
  openingWorldBounds,
  validateOpeningsNoOverlap,
} from '../../src/geometry/index.js';
import { MeasureError } from '../../src/errors.js';
import type { Point } from '../../src/types.js';
import type { WallSegment, OpeningGeometry } from '../../src/geometry/index.js';

// ── Helpers ───────────────────────────────────────────────────────────────────

function rect(w: bigint, h: bigint): Point[] {
  return [
    { x: 0n, y: 0n }, { x: w, y: 0n }, { x: w, y: h }, { x: 0n, y: h },
  ];
}

// L-plan: rectangle w1×h1 with a notch (nw×nh) removed from the top-right corner.
// CCW winding.
function lPlan(w1: bigint, h1: bigint, nw: bigint, nh: bigint): Point[] {
  return [
    { x: 0n, y: 0n },
    { x: w1, y: 0n },
    { x: w1, y: h1 - nh },
    { x: w1 - nw, y: h1 - nh },
    { x: w1 - nw, y: h1 },
    { x: 0n, y: h1 },
  ];
}

const RECT = rect(6000n, 4000n);                   // 6m × 4m
const L_PLAN = lPlan(6000n, 4000n, 2000n, 1500n); // L with 2m×1.5m notch

// ── validateRectilinear ───────────────────────────────────────────────────────

describe('validateRectilinear', () => {
  it('accepts a valid rectangle', () => expect(() => validateRectilinear(RECT)).not.toThrow());
  it('accepts a valid L-plan', () => expect(() => validateRectilinear(L_PLAN)).not.toThrow());

  it('rejects fewer than 4 vertices', () => {
    expect(() => validateRectilinear([{ x: 0n, y: 0n }, { x: 1n, y: 0n }, { x: 1n, y: 1n }]))
      .toThrow(expect.objectContaining({ code: 'NON_RECTILINEAR' } satisfies Partial<MeasureError>));
  });

  it('rejects a diagonal edge', () => {
    expect(() => validateRectilinear([
      { x: 0n, y: 0n }, { x: 1n, y: 1n }, { x: 1n, y: 0n }, { x: 0n, y: 0n },
    ])).toThrow(expect.objectContaining({ code: 'NON_RECTILINEAR' } satisfies Partial<MeasureError>));
  });

  it('rejects CW (clockwise) winding', () => {
    const cw = [...RECT].reverse();
    expect(() => validateRectilinear(cw))
      .toThrow(expect.objectContaining({ code: 'NON_RECTILINEAR' } satisfies Partial<MeasureError>));
  });

  it('rejects a zero-length edge', () => {
    expect(() => validateRectilinear([
      { x: 0n, y: 0n }, { x: 0n, y: 0n }, { x: 1000n, y: 0n }, { x: 1000n, y: 1000n },
    ])).toThrow(expect.objectContaining({ code: 'NON_RECTILINEAR' } satisfies Partial<MeasureError>));
  });

  it('isRectilinear returns true for a valid rectangle', () => expect(isRectilinear(RECT)).toBe(true));
  it('isRectilinear returns false for a diagonal polygon', () => {
    expect(isRectilinear([{ x: 0n, y: 0n }, { x: 1n, y: 1n }, { x: 0n, y: 1n }, { x: -1n, y: 0n }])).toBe(false);
  });
});

// ── perimeterMm ───────────────────────────────────────────────────────────────

describe('perimeterMm', () => {
  it('rectangle 6000×4000 → 20000mm', () => expect(perimeterMm(RECT)).toBe(20_000n));
  it('L-plan has correct perimeter', () => {
    // Outer: 6+4+2+1.5+4+2.5 = 20 no... Let's compute:
    // edges: (0,0)→(6000,0)=6000, (6000,0)→(6000,2500)=2500,
    //        (6000,2500)→(4000,2500)=2000, (4000,2500)→(4000,4000)=1500,
    //        (4000,4000)→(0,4000)=4000, (0,4000)→(0,0)=4000
    // total = 6000+2500+2000+1500+4000+4000 = 20000
    expect(perimeterMm(L_PLAN)).toBe(20_000n);
  });
});

// ── areaMm2 ───────────────────────────────────────────────────────────────────

describe('areaMm2', () => {
  it('rectangle 6000×4000 → 24_000_000 mm²', () => expect(areaMm2(RECT)).toBe(24_000_000n));
  it('L-plan area = full rect minus notch', () => {
    // 6000×4000 − 2000×1500 = 24_000_000 − 3_000_000 = 21_000_000
    expect(areaMm2(L_PLAN)).toBe(21_000_000n);
  });
  it('area is non-negative for CW polygon too (absolute value)', () => {
    expect(areaMm2([...RECT].reverse())).toBe(areaMm2(RECT));
  });
});

// ── cornerCounts ──────────────────────────────────────────────────────────────

describe('cornerCounts', () => {
  it('rectangle has 4 convex 0 reentrant', () => {
    expect(cornerCounts(RECT)).toEqual({ convex: 4, reentrant: 0 });
  });
  it('L-plan has 6 convex 2 reentrant', () => {
    // Wait: 6 vertices, 1 re-entrant corner (the inner corner of the L)
    // Actually an L-plan has 2 re-entrant corners? No: an L-plan has 6 vertices:
    // 4 from the outer rectangle + 2 at the step. The step creates 1 re-entrant corner
    // and 1 extra convex corner. So: 5 convex, 1 reentrant.
    // Let me verify: for lPlan(6000, 4000, 2000, 1500):
    // vertices: (0,0), (6000,0), (6000,2500), (4000,2500), (4000,4000), (0,4000)
    // CCW:
    // (0,0)→(6000,0): right
    // (6000,0)→(6000,2500): up
    // (6000,2500)→(4000,2500): left → cross at (6000,2500) and (4000,2500)
    // At (6000,2500): prev=(6000,0), curr=(6000,2500), next=(4000,2500)
    //   cross = (0, 2500, -6000, 0) = hmm let me compute
    //   prev→curr = (0, 2500), curr→next = (-2000, 0)
    //   cross = 0*0 - 2500*(-2000) = 5_000_000 > 0 → convex
    // At (4000,2500): prev=(6000,2500), curr=(4000,2500), next=(4000,4000)
    //   prev→curr = (-2000, 0), curr→next = (0, 1500)
    //   cross = -2000*1500 - 0*0 = -3_000_000 < 0 → reentrant
    // So L-plan has 5 convex, 1 reentrant: convex - reentrant = 4 ✓
    expect(cornerCounts(L_PLAN)).toEqual({ convex: 5, reentrant: 1 });
  });
  it('convex minus reentrant equals 4 for L-plan', () => {
    const { convex, reentrant } = cornerCounts(L_PLAN);
    expect(convex - reentrant).toBe(4);
  });
  it('convex minus reentrant equals 4 for rectangle', () => {
    const { convex, reentrant } = cornerCounts(RECT);
    expect(convex - reentrant).toBe(4);
  });
});

// ── centreLineGirthMm ─────────────────────────────────────────────────────────

describe('centreLineGirthMm', () => {
  it('rectangle 6000×4000 with 300mm walls → 20000 − 1200 = 18800mm', () => {
    expect(centreLineGirthMm(RECT, 300n)).toBe(18_800n);
  });
  it('L-plan with 300mm walls → 20000 − 1200 = 18800mm', () => {
    expect(centreLineGirthMm(L_PLAN, 300n)).toBe(18_800n);
  });
  it('equals perimeter − 4t for rectangle', () => {
    expect(centreLineGirthMm(RECT, 300n)).toBe(perimeterMm(RECT) - 4n * 300n);
  });
});

// ── translate / rotate90ccw ───────────────────────────────────────────────────

describe('translate', () => {
  it('shifts all points by (dx, dy)', () => {
    const t = translate(RECT, 1000n, 2000n);
    expect(t[0]).toEqual({ x: 1000n, y: 2000n });
    expect(t[1]).toEqual({ x: 7000n, y: 2000n });
  });
  it('preserves area', () => {
    expect(areaMm2(translate(RECT, 999n, 777n))).toBe(areaMm2(RECT));
  });
});

describe('rotate90ccw', () => {
  it('rotates (w, 0) → (0, w)', () => {
    const r = rotate90ccw(RECT);
    expect(r[1]).toEqual({ x: 0n, y: 6000n });
  });
  it('preserves area after rotation', () => {
    expect(areaMm2(rotate90ccw(RECT))).toBe(areaMm2(RECT));
  });
  it('preserves perimeter after rotation', () => {
    expect(perimeterMm(rotate90ccw(RECT))).toBe(perimeterMm(RECT));
  });
});

// ── wallOrientation / wallLengthMm ────────────────────────────────────────────

describe('wallOrientation', () => {
  const hWall: WallSegment = { id: 'h1', startMm: { x: 0n, y: 1000n }, endMm: { x: 5000n, y: 1000n }, thicknessMm: 100n };
  const vWall: WallSegment = { id: 'v1', startMm: { x: 2000n, y: 0n }, endMm: { x: 2000n, y: 4000n }, thicknessMm: 100n };

  it('identifies a horizontal wall', () => expect(wallOrientation(hWall)).toBe('h'));
  it('identifies a vertical wall', () => expect(wallOrientation(vWall)).toBe('v'));
  it('throws NON_RECTILINEAR for diagonal', () => {
    const diag: WallSegment = { id: 'd', startMm: { x: 0n, y: 0n }, endMm: { x: 1n, y: 1n }, thicknessMm: 100n };
    expect(() => wallOrientation(diag)).toThrow(
      expect.objectContaining({ code: 'NON_RECTILINEAR' } satisfies Partial<MeasureError>),
    );
  });
  it('length of horizontal wall', () => expect(wallLengthMm(hWall)).toBe(5000n));
  it('length of vertical wall', () => expect(wallLengthMm(vWall)).toBe(4000n));
});

// ── findJunctions / clearLengthMm ─────────────────────────────────────────────

describe('findJunctions', () => {
  // Simple T-junction: horizontal wall spans the full width, vertical wall butts in from bottom
  const hWall: WallSegment = {
    id: 'h1', startMm: { x: 0n, y: 2000n }, endMm: { x: 6000n, y: 2000n }, thicknessMm: 100n,
  };
  const vWall: WallSegment = {
    id: 'v1', startMm: { x: 3000n, y: 0n }, endMm: { x: 3000n, y: 2000n }, thicknessMm: 100n,
  };

  it('finds the T-junction between h1 and v1', () => {
    const junctions = findJunctions([hWall, vWall]);
    expect(junctions.some(j => j.wallId === 'v1' && j.otherWallId === 'h1')).toBe(true);
  });

  it('records the correct selfEnd for the wall that butts in', () => {
    const junctions = findJunctions([hWall, vWall]);
    const j = junctions.find(j => j.wallId === 'v1')!;
    expect(j.selfEnd).toBe('end'); // v1 ends at y=2000 (which is on h1)
  });

  it('records mid for the other wall at a T-junction', () => {
    const junctions = findJunctions([hWall, vWall]);
    const j = junctions.find(j => j.wallId === 'v1')!;
    expect(j.otherEnd).toBe('mid'); // the junction is in the middle of h1
  });

  it('returns no junctions for parallel walls', () => {
    const h2: WallSegment = {
      id: 'h2', startMm: { x: 0n, y: 3000n }, endMm: { x: 6000n, y: 3000n }, thicknessMm: 100n,
    };
    expect(findJunctions([hWall, h2])).toHaveLength(0);
  });
});

describe('clearLengthMm', () => {
  const hWall: WallSegment = {
    id: 'h1', startMm: { x: 0n, y: 2000n }, endMm: { x: 6000n, y: 2000n }, thicknessMm: 200n,
  };
  const vWall: WallSegment = {
    id: 'v1', startMm: { x: 3000n, y: 0n }, endMm: { x: 3000n, y: 2000n }, thicknessMm: 100n,
  };

  it('deducts half the h-wall thickness from the v-wall that butts in', () => {
    const walls = [hWall, vWall];
    const junctions = findJunctions(walls);
    // v1 length = 2000mm; deduct h1.thickness/2 = 100mm → clear = 1900mm
    expect(clearLengthMm(vWall, walls, junctions)).toBe(1900n);
  });

  it('wall with no junctions has clear length equal to its full length', () => {
    const isolated: WallSegment = {
      id: 'iso', startMm: { x: 10n, y: 10n }, endMm: { x: 2000n, y: 10n }, thicknessMm: 100n,
    };
    expect(clearLengthMm(isolated, [isolated], [])).toBe(1990n);
  });
});

// ── openingWorldBounds / validateOpeningsNoOverlap ───────────────────────────

describe('openingWorldBounds', () => {
  const hWall: WallSegment = {
    id: 'w1', startMm: { x: 0n, y: 0n }, endMm: { x: 5000n, y: 0n }, thicknessMm: 300n,
  };
  const opening: OpeningGeometry = {
    id: 'o1', hostWallId: 'w1', widthMm: 900n, heightMm: 2100n, distanceFromStartMm: 1000n,
  };

  it('returns correct world bounds for a horizontal wall opening', () => {
    const { nearMm, farMm } = openingWorldBounds(opening, hWall);
    expect(nearMm).toEqual({ x: 1000n, y: 0n });
    expect(farMm).toEqual({ x: 1900n, y: 0n });
  });

  it('throws OPENING_OUT_OF_HOST when opening extends beyond wall', () => {
    const tooFar: OpeningGeometry = { ...opening, distanceFromStartMm: 4500n };
    expect(() => openingWorldBounds(tooFar, hWall))
      .toThrow(expect.objectContaining({ code: 'OPENING_OUT_OF_HOST' } satisfies Partial<MeasureError>));
  });
});

describe('validateOpeningsNoOverlap', () => {
  const makeOpening = (id: string, dist: bigint, w: bigint): OpeningGeometry => ({
    id, hostWallId: 'w1', widthMm: w, heightMm: 2100n, distanceFromStartMm: dist,
  });

  it('accepts non-overlapping openings', () => {
    expect(() =>
      validateOpeningsNoOverlap([makeOpening('o1', 500n, 900n), makeOpening('o2', 1500n, 900n)], 'w1'),
    ).not.toThrow();
  });

  it('throws OPENINGS_OVERLAP when openings overlap', () => {
    expect(() =>
      validateOpeningsNoOverlap([makeOpening('o1', 500n, 900n), makeOpening('o2', 900n, 900n)], 'w1'),
    ).toThrow(expect.objectContaining({ code: 'OPENINGS_OVERLAP' } satisfies Partial<MeasureError>));
  });

  it('accepts adjacent (touching) openings', () => {
    // o1 ends at 500+900=1400; o2 starts at 1400 — touching, not overlapping
    expect(() =>
      validateOpeningsNoOverlap([makeOpening('o1', 500n, 900n), makeOpening('o2', 1400n, 900n)], 'w1'),
    ).not.toThrow();
  });
});
