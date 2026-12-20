// adversarial-two-sided — internal doors and borrowed lights (windows between rooms)
// must be deducted from BOTH room faces, not just one.
//
// Traps:
//   • Deducting internal openings from one face only (1× instead of 2×) for plaster.
//   • Deducting a borrowed light from only the wall-face side, missing the room-side.
//   • SKIRTING: SMM7 does not deduct doors; NRM2/BESMM4 deduct from both rooms (2×).
//
// Wrong answer (one-sided, no reveals): PLASTER.INT = 72 240 000 − 1 800 000 − 1 890 000
//   − 1 200 000 = 67 350 000 mm² = 67.35 m²
// Wrong answer (two-sided, no reveals): 72 240 000 − 1 800 000 − 3 780 000
//   − 2 400 000 = 64 260 000 mm² = 64.26 m²
// Correct (two-sided, with reveals): 67.92 m²
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 7000 × 5000 mm, t = 300 mm, h = 2400 mm
//   1 internal wall: wall-int-1  N–S at x = 3500, t_int = 150 mm
//     Segment centreline: (3500, 300) → (3500, 4700), clear length = 4400 mm
//     West face: x = 3425;  East face: x = 3575
//   2 rooms (each 3125 × 4400 mm):
//     room-west: (300, 300) → (3425, 4700)
//     room-east: (3575, 300) → (6700, 4700)
//   Total room perimeter: 2 × 2(3125+4400) = 30 100 mm
//
// Openings:
//   w1  window  ext-0 (south)        1500 × 1200 mm  area = 1 800 000 mm²  (all deduct)
//   d1  door    wall-int-1 (N–S)      900 × 2100 mm  area = 1 890 000 mm²  (all deduct, int)
//   bl1 window  wall-int-1 (N–S)     1200 × 1000 mm  area = 1 200 000 mm²  (all deduct, int)
//       ("borrowed light" — window between rooms)
//
// ── Dimension sheet ───────────────────────────────────────────────────────────
//   External girth     2(7000+5000)−4×300 = 22 800 mm
//   External perimeter 2(7000+5000)       = 24 000 mm
//
//   WALL.BLOCK.EXT  22 800×2 400 − 1 800 000              = 52 920 000 mm²  = 52.92 m²
//   WALL.BLOCK.INT  2×4400×2400 − 1 890 000×2 − 1 200 000×2
//                 = 21 120 000 − 6 180 000              = 14 940 000 mm²  = 14.94 m²
//   RENDER.EXT      24 000×2 400 − 1 800 000              = 55 800 000 mm²  = 55.80 m²
//   PLASTER.INT  base = 30 100×2 400 = 72 240 000 mm²
//     w1 (ext, t=300, 1×): net = 1 800 000 − (2×1200+1500)×300 = 630 000 mm²
//     d1 (int t=150, 2×):  net = 3 780 000 − (2×2100+900)×150×2 = 2 250 000 mm²
//     bl1 (int t=150, 2×): net = 2 400 000 − (2×1000+1200)×150×2 = 1 440 000 mm²
//     total net = 4 320 000 mm²;  72 240 000 − 4 320 000 = 67 920 000 mm² = 67.92 m²
//   LINTEL NRM2  3 nr (w1, d1, bl1 all > 500 000)
//   LINTEL SMM7  w1=1800 d1=1200 bl1=1500 mm; total = 4500 mm = 4.50 m
//   SCREED       2 × (3125×4400) = 27 500 000 mm²       = 27.50 m²
//   SKIRTING NRM2/BESMM4  30 100 − d1×2 = 30 100−1 800 = 28 300 mm = 28.30 m
//   SKIRTING SMM7         30 100 mm (no deduction)      = 30.10 m
//   EXCAV/CONC   22 800×600×600 = 8 208 000 000 mm³      =  8.21 m³
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 7000n, y: 0n    },
    { x: 7000n, y: 5000n },
    { x: 0n,    y: 5000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-int-1',
      thicknessMm: 150n,
      rooms: ['room-west', 'room-east'],
      segment: { startMm: { x: 3500n, y: 300n }, endMm: { x: 3500n, y: 4700n } },
    },
  ],
  openings: [
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1500n,
      heightMm: 1200n,
      distanceFromStartMm: 2000n,
    },
    {
      id: 'd1',
      hostWallId: 'wall-int-1',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 1200n,
    },
    {
      id: 'bl1',
      hostWallId: 'wall-int-1',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1000n,
      distanceFromStartMm: 2500n,
    },
  ],
  rooms: [
    {
      id: 'room-west',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 3425n, y: 300n  },
        { x: 3425n, y: 4700n },
        { x: 300n,  y: 4700n },
      ],
    },
    {
      id: 'room-east',
      outline: [
        { x: 3575n, y: 300n  },
        { x: 6700n, y: 300n  },
        { x: 6700n, y: 4700n },
        { x: 3575n, y: 4700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '52.92', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '14.94', sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '55.80', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '67.92', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '3',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '27.50', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '28.30', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '52.92', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '14.94', sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '55.80', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '67.92', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '4.50',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '27.50', sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '30.10', sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '52.92', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '14.94', sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '55.80', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '67.92', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '3',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '27.50', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '28.30', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
};

export const expected = {
  'qsrl-nrm2':   expectedNrm2,
  'qsrl-smm7':   expectedSmm7,
  'qsrl-besmm4': expectedBesmm4,
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
