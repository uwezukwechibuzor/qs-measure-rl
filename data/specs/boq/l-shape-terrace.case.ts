// l-shape-terrace — L-shaped single-storey building, 10 000 × 9 000 mm bounding box
// with a 4 000 × 4 000 mm notch cut from the north-east corner.
//
// Traps:
//   • Using bounding-box area (90 000 000 mm²) for SCREED instead of the L-shaped rooms.
//   • Computing room B perimeter as a simple rectangle (misses the step corner,
//     understates room B by 2×4000 = 8000 mm → PLASTER.INT short by 21.60 m²).
//   • Using the bounding rectangle 10 000 × 9 000 for WALL.BLOCK.EXT instead of CL girth.
//     NOTE: the L-shape perimeter equals the bounding rectangle perimeter (38 000 mm)
//     — this is a topological invariant of rectilinear polygons — so WALL.BLOCK.EXT
//     happens to be the same. The real trap is SCREED and PLASTER.INT.
//
// ── Building ──────────────────────────────────────────────────────────────────
//   External vertices (CCW):
//     (0,0) → (10000,0) → (10000,5000) → (6000,5000) → (6000,9000) → (0,9000)
//   t_ext = 300 mm, h = 2 700 mm
//   Foundation: depth = 750 mm, trench width = 600 mm
//   Internal wall: wall-ns  NS direction, x = 3 000 mm, t = 150 mm
//     Segment: (3000, 300) → (3000, 8700)  length = 8 400 mm
//     (x=3000 is within left 6 000 mm span, so wall runs full NS depth)
//
// ── Rooms ────────────────────────────────────────────────────────────────────
//   Int wall centre-line x=3 000, t=150: west face x=2 925, east face x=3 075
//   External wall inner face:
//     south: y=300, north: y=8 700, west: x=300
//     east (lower,  y≤4700): x=9 700
//     step south wall inner face: y=4 700  (5000−300)
//     step west wall inner face:  x=5 700  (6000−300)
//   Room A (west): (300,300)→(2925,300)→(2925,8700)→(300,8700)
//     width  = 2925 − 300 = 2 625 mm
//     depth  = 8700 − 300 = 8 400 mm
//     perim  = 2(2625+8400) = 22 050 mm
//     area   = 2625 × 8400  = 22 050 000 mm²
//   Room B (east, L-shaped):
//     (3075,300)→(9700,300)→(9700,4700)→(5700,4700)→(5700,8700)→(3075,8700)
//     Shoelace:
//       i0: 3075×300 − 9700×300   = 922500−2910000 = −1 987 500
//       i1: 9700×4700 − 9700×300  = 45590000−2910000 = 42 680 000
//       i2: 9700×4700 − 5700×4700 = 45590000−26790000 = 18 800 000
//       i3: 5700×8700 − 5700×4700 = 49590000−26790000 = 22 800 000
//       i4: 5700×8700 − 3075×8700 = 49590000−26752500 = 22 837 500
//       i5: 3075×300 − 3075×8700  = 922500−26752500 = −25 830 000
//       sum = 79 300 000  →  area = 39 650 000 mm²
//     perim = 6625+4400+4000+4000+2625+8400 = 30 050 mm
//
// ── Dimension sheet ───────────────────────────────────────────────────────────
//   External perimeter       10000+5000+4000+4000+6000+9000 = 38 000 mm
//   Centre-line girth        38 000 − 4×300 = 36 800 mm
//   Total room perimeters    22 050+30 050   = 52 100 mm
//   Total room area          22 050 000+39 650 000 = 61 700 000 mm²
//
//   WALL.BLOCK.EXT  36 800×2 700                = 99 360 000 mm² = 99.36 m²
//   RENDER.EXT      38 000×2 700                = 102 600 000 mm² = 102.60 m²
//   WALL.BLOCK.INT  2×8 400×2 700               = 45 360 000 mm² = 45.36 m²
//   PLASTER.INT     52 100×2 700                = 140 670 000 mm² = 140.67 m²
//     (no openings → no deductions)
//   LINTEL NRM2/BESMM4  0 nr  |  SMM7  0.00 m
//   SCREED              61 700 000 mm²           = 61.70 m²
//   SKIRTING            52 100 mm                = 52.10 m  (all rulesets — no doors)
//   EXCAV.TRENCH  36 800×750×600 = 16 560 000 000 mm³ = 16.56 m³
//   CONC.FOUND    same = 16.56 m³
// ─────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2700n,
  externalOutline: [
    { x: 0n,     y: 0n    },
    { x: 10000n, y: 0n    },
    { x: 10000n, y: 5000n },
    { x: 6000n,  y: 5000n },
    { x: 6000n,  y: 9000n },
    { x: 0n,     y: 9000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-ns',
      thicknessMm: 150n,
      rooms: ['room-a', 'room-b'],
      segment: { startMm: { x: 3000n, y: 300n }, endMm: { x: 3000n, y: 8700n } },
    },
  ],
  openings: [],
  rooms: [
    {
      id: 'room-a',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 2925n, y: 300n  },
        { x: 2925n, y: 8700n },
        { x: 300n,  y: 8700n },
      ],
    },
    {
      id: 'room-b',
      outline: [
        { x: 3075n, y: 300n  },
        { x: 9700n, y: 300n  },
        { x: 9700n, y: 4700n },
        { x: 5700n, y: 4700n },
        { x: 5700n, y: 8700n },
        { x: 3075n, y: 8700n },
      ],
    },
  ],
  foundation: { depthMm: 750n, widthMm: 600n },
};

const nrm2smm7besmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '99.36',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '102.60', sourceRef: 'NRM2 Section 14.2' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '45.36',  sourceRef: 'NRM2 Section 14.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '140.67', sourceRef: 'NRM2 Section 28' },
  'SCREED':         { unit: 'm2' as const, quantity: '61.70',  sourceRef: 'NRM2 Section 29' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '52.10',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '16.56',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '16.56',  sourceRef: 'NRM2 Section 5' },
};

export const expected = {
  'qsrl-nrm2': {
    ...nrm2smm7besmm4,
    'LINTEL': { unit: 'nr' as const, quantity: '0', sourceRef: 'NRM2 Section 14.1' },
  },
  'qsrl-smm7': {
    ...nrm2smm7besmm4,
    'LINTEL':   { unit: 'm'  as const, quantity: '0.00', sourceRef: 'SMM7 G.20' },
    'EXCAV.TRENCH': { unit: 'm3' as const, quantity: '16.56', sourceRef: 'SMM7 D.20' },
    'CONC.FOUND':   { unit: 'm3' as const, quantity: '16.56', sourceRef: 'SMM7 E10.1' },
  },
  'qsrl-besmm4': {
    ...nrm2smm7besmm4,
    'LINTEL': { unit: 'nr' as const, quantity: '0', sourceRef: 'NRM2 Section 14.1' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
