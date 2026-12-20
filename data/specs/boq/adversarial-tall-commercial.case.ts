// adversarial-tall-commercial — commercial-height storey (3 300 mm), non-standard
// foundation (depth 750 × width 600), mix of near-threshold and large openings.
//
// Traps:
//   • Hardcoding storey height 2 400 mm (residential default) → all wall/plaster/skirting wrong.
//   • Applying NRM2 threshold (500 000) to BESMM4, missing w2 and sm1 deductions.
//   • Applying gt-threshold as ≥ (w2 area 480 000 < 500 000 so NOT deducted by NRM2;
//     but 480 000 > 250 000 so IS deducted by BESMM4).
//   • Missing negative-net reveals for w2 / sm1 → plaster figures reversed.
//   • Using default foundation depth 600 mm instead of 750 mm.
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 9 000 × 6 000 mm, t_ext = 300 mm, h = 3 300 mm
//   Foundation: depth = 750 mm, trench width = 600 mm
//
//   Internal wall:
//     wall-ns  x = 4 500, t_int = 100 mm, N–S
//       Segment: (4 500, 300) → (4 500, 5 700), length = 5 400 mm
//       West face x = 4 450;  East face x = 4 550
//
//   2 rooms (each 4 150 × 5 400 mm):
//     room-west: (300, 300) → (4 450, 5 700)
//     room-east: (4 550, 300) → (8 700, 5 700)
//   Total room perimeter: 2 × 2(4 150 + 5 400) = 38 200 mm
//   Total room area:      2 × 4 150 × 5 400     = 44 820 000 mm²
//
// ── Openings ─────────────────────────────────────────────────────────────────
//   w1  window  ext-0 (south)  1 200 × 1 600 mm  area = 1 920 000 mm²  (all deduct)
//   w2  window  ext-0 (south)    800 × 600 mm    area =   480 000 mm²
//       480 000 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       480 000     > 250 000 → DEDUCTED by BESMM4
//   w3  window  ext-1 (east)   1 500 × 1 500 mm  area = 2 250 000 mm²  (all deduct)
//   d1  door    ext-3 (west)   1 000 × 2 100 mm  area = 2 100 000 mm²  (all deduct)
//   sm1 window  ext-2 (north)    500 × 600 mm    area =   300 000 mm²
//       300 000 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       300 000     > 250 000 → DEDUCTED by BESMM4
//   d2  door    wall-ns          900 × 2 100 mm  area = 1 890 000 mm²  (all deduct, int)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth     2(9 000 + 6 000) = 30 000 mm
//   Centre-line girth  2(9 000−300 + 6 000−300) = 2(8 700 + 5 700) = 28 800 mm
//
//   NRM2/SMM7 deduct: w1, w3, d1 (ext) + d2 (int)
//   BESMM4 also deduct: w2, sm1
//
//   WALL.BLOCK.EXT NRM2  28 800×3 300 − (1 920 000+2 250 000+2 100 000)
//                      = 95 040 000 − 6 270 000 = 88 770 000 mm² = 88.77 m²
//   WALL.BLOCK.EXT BESMM4 88 770 000 − 480 000 − 300 000 = 87 990 000 mm² = 87.99 m²
//
//   RENDER.EXT NRM2    30 000×3 300 − 6 270 000 = 92 730 000 mm² = 92.73 m²
//   RENDER.EXT BESMM4  92 730 000 − 480 000 − 300 000 = 91 950 000 mm² = 91.95 m²
//
//   WALL.BLOCK.INT (all): 2×5 400×3 300 − 1 890 000×2 = 35 640 000 − 3 780 000
//                        = 31 860 000 mm² = 31.86 m²
//
//   PLASTER.INT base = 38 200×3 300 = 126 060 000 mm²
//     w1 (ext t=300): net = 1 920 000 − (2×1 600+1 200)×300 = 1 920 000−1 320 000 = 600 000
//     w3 (ext t=300): net = 2 250 000 − (2×1 500+1 500)×300 = 2 250 000−1 350 000 = 900 000
//     d1 (ext t=300): net = 2 100 000 − (2×2 100+1 000)×300 = 2 100 000−1 560 000 = 540 000
//     d2 (int t=100, 2×): net = 1 890 000×2 − (2×2 100+900)×100×2 = 3 780 000−1 020 000 = 2 760 000
//     NRM2 total net = 4 800 000 mm²
//   PLASTER.INT NRM2 = 126 060 000 − 4 800 000 = 121 260 000 mm² = 121.26 m²
//
//     w2 (ext t=300): net = 480 000 − (2×600+800)×300 = 480 000−600 000 = −120 000 (adds)
//     sm1 (ext t=300): net = 300 000 − (2×600+500)×300 = 300 000−510 000 = −210 000 (adds)
//     BESMM4 total net = 4 800 000 − 120 000 − 210 000 = 4 470 000 mm²
//   PLASTER.INT BESMM4 = 126 060 000 − 4 470 000 = 121 590 000 mm² = 121.59 m²
//
//   LINTEL NRM2:  w1,w3,d1,d2 all > 500 000 → 4 nr
//   LINTEL BESMM4: also w2,sm1 > 250 000 → 6 nr
//   LINTEL SMM7:  w1=1500, w3=1800, d1=1300, d2=1200 → total = 5 800 mm = 5.80 m
//
//   SCREED = 44 820 000 mm² = 44.82 m²
//
//   SKIRTING NRM2/BESMM4: 38 200 − d1(1 000)×1 − d2(900)×2 = 35 400 mm = 35.40 m
//   SKIRTING SMM7: 38 200 mm = 38.20 m
//
//   EXCAV/CONC: 28 800 × 750 × 600 = 12 960 000 000 mm³ = 12.96 m³
// ─────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 3300n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 9000n, y: 0n    },
    { x: 9000n, y: 6000n },
    { x: 0n,    y: 6000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-ns',
      thicknessMm: 100n,
      rooms: ['room-west', 'room-east'],
      segment: { startMm: { x: 4500n, y: 300n }, endMm: { x: 4500n, y: 5700n } },
    },
  ],
  openings: [
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1600n,
      distanceFromStartMm: 2000n,
    },
    {
      id: 'w2',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 800n,
      heightMm: 600n,
      distanceFromStartMm: 5500n,
    },
    {
      id: 'w3',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 1500n,
      heightMm: 1500n,
      distanceFromStartMm: 2000n,
    },
    {
      id: 'd1',
      hostWallId: 'ext-3',
      type: 'door',
      widthMm: 1000n,
      heightMm: 2100n,
      distanceFromStartMm: 2000n,
    },
    {
      id: 'sm1',
      hostWallId: 'ext-2',
      type: 'window',
      widthMm: 500n,
      heightMm: 600n,
      distanceFromStartMm: 4000n,
    },
    {
      id: 'd2',
      hostWallId: 'wall-ns',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 2000n,
    },
  ],
  rooms: [
    {
      id: 'room-west',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 4450n, y: 300n  },
        { x: 4450n, y: 5700n },
        { x: 300n,  y: 5700n },
      ],
    },
    {
      id: 'room-east',
      outline: [
        { x: 4550n, y: 300n  },
        { x: 8700n, y: 300n  },
        { x: 8700n, y: 5700n },
        { x: 4550n, y: 5700n },
      ],
    },
  ],
  foundation: { depthMm: 750n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '88.77',  sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '31.86',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '92.73',  sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '121.26', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '4',      sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '44.82',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '35.40',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '88.77',  sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '31.86',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '92.73',  sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '121.26', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '5.80',   sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '44.82',  sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '38.20',  sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '87.99',  sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '31.86',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '91.95',  sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '121.59', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '6',      sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '44.82',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '35.40',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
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
