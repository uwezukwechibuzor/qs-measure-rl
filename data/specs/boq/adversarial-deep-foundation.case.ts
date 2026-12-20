// adversarial-deep-foundation — 3-room terrace plan with deep/wide foundation
// (depth 1 200 mm, trench width 900 mm) and a near-threshold north window.
//
// Traps:
//   • Using standard foundation depth 600 mm → EXCAV/CONC wrong by 2×.
//   • Missing the foundation volume formula: centre-line girth × depth × width.
//   • Using external girth instead of centre-line for WALL.BLOCK.EXT → 1 200 mm off.
//   • Treating sm1 (700 × 700 = 490 000 mm²) as not deducted by BESMM4
//     (490 000 > 250 000 → IS deducted; but NOT by NRM2 since 490 000 < 500 000).
//   • Missing negative-net reveals for sm1 → PLASTER.INT BESMM4 lower than NRM2 instead
//     of higher (reveals area 630 000 > opening area 490 000 → adds to plaster).
//   • Wrong room-perimeter total → incorrect PLASTER.INT and SKIRTING.
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 12 000 × 4 500 mm, t_ext = 300 mm, h = 2 400 mm
//   Foundation: depth = 1 200 mm, trench width = 900 mm
//
//   Internal walls (two N–S walls, creating 3 side-by-side rooms):
//     wall-1  x = 4 000, t_int = 100 mm
//       Segment: (4 000, 300) → (4 000, 4 200), length = 3 900 mm
//       West face x = 3 950;  East face x = 4 050
//     wall-2  x = 8 000, t_int = 100 mm
//       Segment: (8 000, 300) → (8 000, 4 200), length = 3 900 mm
//       West face x = 7 950;  East face x = 8 050
//
//   3 rooms:
//     room-left:  (300, 300) → (3 950, 4 200)  = 3 650 × 3 900 mm
//     room-mid:   (4 050, 300) → (7 950, 4 200) = 3 900 × 3 900 mm
//     room-right: (8 050, 300) → (11 700, 4 200) = 3 650 × 3 900 mm
//
//   Room perimeters:
//     room-left:  2(3 650 + 3 900) = 15 100 mm
//     room-mid:   2(3 900 + 3 900) = 15 600 mm
//     room-right: 2(3 650 + 3 900) = 15 100 mm
//     Total = 45 800 mm
//   Total room area: 2×(3 650×3 900) + 3 900×3 900
//                  = 2×14 235 000 + 15 210 000 = 43 680 000 mm²
//
// ── Openings ─────────────────────────────────────────────────────────────────
//   w1  window  ext-0 (south)  1 200 × 1 200 mm  area = 1 440 000 mm²  (all deduct)
//   w2  window  ext-0 (south)  1 200 × 1 200 mm  area = 1 440 000 mm²  (all deduct)
//   w3  window  ext-0 (south)  1 200 × 1 200 mm  area = 1 440 000 mm²  (all deduct)
//   d1  door    ext-3 (west)     900 × 2 100 mm  area = 1 890 000 mm²  (all deduct)
//   sm1 window  ext-2 (north)    700 × 700 mm    area =   490 000 mm²
//       490 000 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       490 000     > 250 000 → DEDUCTED by BESMM4
//   d2  door    wall-1            900 × 2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//   d3  door    wall-2            900 × 2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth     2(12 000 + 4 500) = 33 000 mm
//   Centre-line girth  2(12 000−300 + 4 500−300) = 2(11 700 + 4 200) = 31 800 mm
//
//   WALL.BLOCK.EXT NRM2  31 800×2 400 − (1 440 000×3 + 1 890 000)
//                      = 76 320 000 − 6 210 000 = 70 110 000 mm² = 70.11 m²
//   WALL.BLOCK.EXT BESMM4  70 110 000 − 490 000 = 69 620 000 mm² = 69.62 m²
//
//   RENDER.EXT NRM2    33 000×2 400 − 6 210 000 = 72 990 000 mm² = 72.99 m²
//   RENDER.EXT BESMM4  72 990 000 − 490 000 = 72 500 000 mm² = 72.50 m²
//
//   WALL.BLOCK.INT (all):
//     wall-1: 2×3 900×2 400 − 1 890 000×2 = 18 720 000 − 3 780 000 = 14 940 000 mm²
//     wall-2: same = 14 940 000 mm²
//     Total = 29 880 000 mm² = 29.88 m²
//
//   PLASTER.INT base = 45 800 × 2 400 = 109 920 000 mm²
//     w1,w2,w3 (each, ext t=300): net = 1 440 000 − (2×1 200+1 200)×300 = 360 000
//     d1 (ext t=300):             net = 1 890 000 − (2×2 100+900)×300  = 360 000
//     d2 (int t=100, 2×):         net = 3 780 000 − (2×2 100+900)×100×2 = 2 760 000
//     d3 (int t=100, 2×):         net = same = 2 760 000
//     NRM2 total net = 360 000×4 + 2 760 000×2 = 1 440 000 + 5 520 000 = 6 960 000
//   PLASTER.INT NRM2 = 109 920 000 − 6 960 000 = 102 960 000 mm² = 102.96 m²
//
//     sm1 (ext t=300): net = 490 000 − (2×700+700)×300 = 490 000 − 630 000 = −140 000 (adds!)
//     BESMM4 total net = 6 960 000 − 140 000 = 6 820 000 mm²
//   PLASTER.INT BESMM4 = 109 920 000 − 6 820 000 = 103 100 000 mm² = 103.10 m²
//
//   LINTEL NRM2:  w1,w2,w3,d1,d2,d3 all > 500 000 → 6 nr
//   LINTEL BESMM4: also sm1 (490 000 > 250 000) → 7 nr
//   LINTEL SMM7:  w1=w2=w3=1 500, d1=d2=d3=1 200 → 3×1 500 + 3×1 200 = 8 100 mm = 8.10 m
//
//   SCREED = 43 680 000 mm² = 43.68 m²
//
//   SKIRTING NRM2/BESMM4: 45 800 − d1(900)×1 − d2(900)×2 − d3(900)×2 = 41 300 mm = 41.30 m
//   SKIRTING SMM7: 45 800 mm = 45.80 m
//
//   EXCAV/CONC: 31 800 × 1 200 × 900 = 34 344 000 000 mm³ = 34.34 m³
// ─────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,     y: 0n    },
    { x: 12000n, y: 0n    },
    { x: 12000n, y: 4500n },
    { x: 0n,     y: 4500n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-1',
      thicknessMm: 100n,
      rooms: ['room-left', 'room-mid'],
      segment: { startMm: { x: 4000n, y: 300n }, endMm: { x: 4000n, y: 4200n } },
    },
    {
      id: 'wall-2',
      thicknessMm: 100n,
      rooms: ['room-mid', 'room-right'],
      segment: { startMm: { x: 8000n, y: 300n }, endMm: { x: 8000n, y: 4200n } },
    },
  ],
  openings: [
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1200n,
      distanceFromStartMm: 1000n,
    },
    {
      id: 'w2',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1200n,
      distanceFromStartMm: 5000n,
    },
    {
      id: 'w3',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1200n,
      distanceFromStartMm: 9000n,
    },
    {
      id: 'd1',
      hostWallId: 'ext-3',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 1500n,
    },
    {
      id: 'sm1',
      hostWallId: 'ext-2',
      type: 'window',
      widthMm: 700n,
      heightMm: 700n,
      distanceFromStartMm: 5500n,
    },
    {
      id: 'd2',
      hostWallId: 'wall-1',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 1500n,
    },
    {
      id: 'd3',
      hostWallId: 'wall-2',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 1500n,
    },
  ],
  rooms: [
    {
      id: 'room-left',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 3950n, y: 300n  },
        { x: 3950n, y: 4200n },
        { x: 300n,  y: 4200n },
      ],
    },
    {
      id: 'room-mid',
      outline: [
        { x: 4050n, y: 300n  },
        { x: 7950n, y: 300n  },
        { x: 7950n, y: 4200n },
        { x: 4050n, y: 4200n },
      ],
    },
    {
      id: 'room-right',
      outline: [
        { x: 8050n,  y: 300n  },
        { x: 11700n, y: 300n  },
        { x: 11700n, y: 4200n },
        { x: 8050n,  y: 4200n },
      ],
    },
  ],
  foundation: { depthMm: 1200n, widthMm: 900n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '70.11',  sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '29.88',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '72.99',  sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '102.96', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '6',      sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '43.68',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '41.30',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '34.34',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '34.34',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '70.11',  sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '29.88',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '72.99',  sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '102.96', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '8.10',   sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '43.68',  sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '45.80',  sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '34.34',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '34.34',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '69.62',  sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '29.88',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '72.50',  sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '103.10', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '7',      sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '43.68',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '41.30',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '34.34',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '34.34',  sourceRef: 'NRM2 Section 5' },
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
