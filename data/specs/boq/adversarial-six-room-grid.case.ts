// adversarial-six-room-grid — 6-room 3×2 grid, h = 2 700 mm, 3 internal walls,
// 13 openings (6 external + 7 internal doors), deep-ish foundation.
//
// Traps:
//   • Using residential h = 2 400 mm instead of 2 700 mm → all area items wrong.
//   • Treating sm1/sm2 (480 000 mm²) as NRM2-deducted — 480 000 NOT > 500 000.
//   • Only deducting d7/d8 from wall-ew1 (missing d9 → WALL.INT 3 780 000 short).
//   • For 2-sided doors (d3–d9), forgetting ×2 on both deduction and reveals.
//   • Counting skirting deductions for external doors ×2 (should be ×1).
//   • Using ext girth (40 000) instead of centre-line (38 800) for WALL.BLOCK.EXT.
//   • Confusion between 3 internal walls: wall-ns1 and wall-ns2 same length but
//     wall-ew1 is longer (11 400 vs 7 400) — mixing them up gives wrong WALL.INT.
//   • Negative-net reveals for sm1/sm2 (reveals 660 000 > opening 480 000) → BESMM4
//     PLASTER.INT is LARGER than NRM2, counter-intuitive.
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 12 000 × 8 000 mm, t_ext = 300 mm, h = 2 700 mm
//   Foundation: depth = 900 mm, trench width = 750 mm
//
//   Internal walls (3 walls creating a 3×2 room grid):
//     wall-ns1  x = 4 000, t_int = 100 mm
//       Segment: (4 000, 300) → (4 000, 7 700), length = 7 400 mm
//       West face x = 3 950;  East face x = 4 050
//     wall-ns2  x = 8 000, t_int = 100 mm
//       Segment: (8 000, 300) → (8 000, 7 700), length = 7 400 mm
//       West face x = 7 950;  East face x = 8 050
//     wall-ew1  y = 4 000, t_int = 100 mm
//       Segment: (300, 4 000) → (11 700, 4 000), length = 11 400 mm
//       South face y = 3 950; North face y = 4 050
//
//   6 rooms (3 columns × 2 rows):
//     room-s1:  (300,  300) → (3 950, 3 950) = 3 650 × 3 650 mm
//     room-s2:  (4 050, 300) → (7 950, 3 950) = 3 900 × 3 650 mm
//     room-s3:  (8 050, 300) → (11 700, 3 950) = 3 650 × 3 650 mm
//     room-n1:  (300,  4 050) → (3 950, 7 700) = 3 650 × 3 650 mm
//     room-n2:  (4 050, 4 050) → (7 950, 7 700) = 3 900 × 3 650 mm
//     room-n3:  (8 050, 4 050) → (11 700, 7 700) = 3 650 × 3 650 mm
//
//   Room perimeters:
//     room-s1,s3,n1,n3: 2(3 650 + 3 650) = 14 600 mm each
//     room-s2,n2:        2(3 900 + 3 650) = 15 100 mm each
//     Total = 4 × 14 600 + 2 × 15 100 = 88 600 mm
//   Total room area: 4 × 3 650² + 2 × 3 900 × 3 650
//                  = 53 290 000 + 28 470 000 = 81 760 000 mm²
//
// ── Openings ─────────────────────────────────────────────────────────────────
//   w1  window  ext-0 (south, 12 000)  1 500×1 200 mm  area = 1 800 000 mm²  (all deduct)
//   w2  window  ext-0 (south)          1 500×1 200 mm  area = 1 800 000 mm²  (all deduct)
//   sm1 window  ext-2 (north, 12 000)    600×800 mm    area =   480 000 mm²
//       480 000 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       480 000     > 250 000 → DEDUCTED by BESMM4
//   sm2 window  ext-2 (north)             600×800 mm    area =   480 000 mm²  (same as sm1)
//   d1  door    ext-3 (west,  8 000)   1 000×2 100 mm  area = 2 100 000 mm²  (all deduct)
//   d2  door    ext-3 (west)           1 000×2 100 mm  area = 2 100 000 mm²  (all deduct)
//   d3  door    wall-ns1 (7 400)         900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//   d4  door    wall-ns1               900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//   d5  door    wall-ns2 (7 400)         900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//   d6  door    wall-ns2               900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//   d7  door    wall-ew1 (11 400)        900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//   d8  door    wall-ew1               900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//   d9  door    wall-ew1               900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth     2(12 000 + 8 000) = 40 000 mm
//   Centre-line girth  2(12 000−300 + 8 000−300) = 2(11 700 + 7 700) = 38 800 mm
//
//   NRM2/SMM7 deduct ext: w1, w2, d1, d2  (sm1,sm2 NOT > 500 000)
//   BESMM4   deduct ext: w1, w2, d1, d2, sm1, sm2
//
//   WALL.BLOCK.EXT NRM2  38 800×2 700 − (1 800 000×2 + 2 100 000×2)
//                      = 104 760 000 − 7 800 000 = 96 960 000 mm² = 96.96 m²
//   WALL.BLOCK.EXT BESMM4  96 960 000 − 480 000×2 = 96 000 000 mm² = 96.00 m²
//
//   RENDER.EXT NRM2    40 000×2 700 − 7 800 000 = 100 200 000 mm² = 100.20 m²
//   RENDER.EXT BESMM4  100 200 000 − 960 000 = 99 240 000 mm² = 99.24 m²
//
//   WALL.BLOCK.INT (all rulesets):
//     wall-ns1 (len=7 400): 2×7 400×2 700 − 1 890 000×2×2 = 39 960 000 − 7 560 000 = 32 400 000
//     wall-ns2 (len=7 400): same = 32 400 000
//     wall-ew1 (len=11 400): 2×11 400×2 700 − 1 890 000×2×3 = 61 560 000 − 11 340 000 = 50 220 000
//     Total = 115 020 000 mm² = 115.02 m²
//
//   PLASTER.INT base = 88 600 × 2 700 = 239 220 000 mm²
//     w1 (1 500×1 200, ext t=300): net = 1 800 000 − (2×1 200+1 500)×300 = 630 000
//     w2: same = 630 000
//     d1 (1 000×2 100, ext t=300): net = 2 100 000 − (2×2 100+1 000)×300 = 540 000
//     d2: same = 540 000
//     d3–d9 (each int t=100, 2×): net = 1 890 000×2 − (2×2 100+900)×100×2 = 2 760 000 each
//     NRM2 total net = 2×630 000 + 2×540 000 + 7×2 760 000
//                    = 1 260 000 + 1 080 000 + 19 320 000 = 21 660 000 mm²
//   PLASTER.INT NRM2 = 239 220 000 − 21 660 000 = 217 560 000 mm² = 217.56 m²
//
//     sm1 (600×800, ext t=300): net = 480 000 − (2×800+600)×300 = −180 000 (adds!)
//     sm2: same = −180 000
//     BESMM4 total net = 21 660 000 − 360 000 = 21 300 000 mm²
//   PLASTER.INT BESMM4 = 239 220 000 − 21 300 000 = 217 920 000 mm² = 217.92 m²
//   (NOTE: BESMM4 deducts more openings yet PLASTER is LARGER due to negative-net reveals)
//
//   LINTEL NRM2:  w1,w2,d1,d2,d3–d9 all > 500 000 → 11 nr
//   LINTEL BESMM4: also sm1,sm2 (480 000 > 250 000) → 13 nr
//   LINTEL SMM7:
//     w1=w2=1 800, d1=d2=1 300, d3–d9=1 200 each
//     total = 2×1 800 + 2×1 300 + 7×1 200 = 3 600+2 600+8 400 = 14 600 mm = 14.60 m
//
//   SCREED = 81 760 000 mm² = 81.76 m²
//
//   SKIRTING NRM2/BESMM4:
//     deduct d1(1 000)×1 + d2(1 000)×1 + d3–d9(900)×2 each
//     = 1 000+1 000 + 7×1 800 = 2 000+12 600 = 14 600 mm
//     = 88 600 − 14 600 = 74 000 mm = 74.00 m
//   SKIRTING SMM7: 88 600 mm = 88.60 m
//
//   EXCAV/CONC: 38 800 × 900 × 750 = 26 190 000 000 mm³ = 26.19 m³
// ─────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2700n,
  externalOutline: [
    { x: 0n,     y: 0n     },
    { x: 12000n, y: 0n     },
    { x: 12000n, y: 8000n  },
    { x: 0n,     y: 8000n  },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-ns1',
      thicknessMm: 100n,
      rooms: ['room-s1', 'room-s2'],
      segment: { startMm: { x: 4000n, y: 300n }, endMm: { x: 4000n, y: 7700n } },
    },
    {
      id: 'wall-ns2',
      thicknessMm: 100n,
      rooms: ['room-s2', 'room-s3'],
      segment: { startMm: { x: 8000n, y: 300n }, endMm: { x: 8000n, y: 7700n } },
    },
    {
      id: 'wall-ew1',
      thicknessMm: 100n,
      rooms: ['room-s2', 'room-n2'],
      segment: { startMm: { x: 300n, y: 4000n }, endMm: { x: 11700n, y: 4000n } },
    },
  ],
  openings: [
    { id: 'w1',  hostWallId: 'ext-0',   type: 'window', widthMm: 1500n, heightMm: 1200n, distanceFromStartMm: 2000n  },
    { id: 'w2',  hostWallId: 'ext-0',   type: 'window', widthMm: 1500n, heightMm: 1200n, distanceFromStartMm: 7500n  },
    { id: 'sm1', hostWallId: 'ext-2',   type: 'window', widthMm: 600n,  heightMm: 800n,  distanceFromStartMm: 2000n  },
    { id: 'sm2', hostWallId: 'ext-2',   type: 'window', widthMm: 600n,  heightMm: 800n,  distanceFromStartMm: 8000n  },
    { id: 'd1',  hostWallId: 'ext-3',   type: 'door',   widthMm: 1000n, heightMm: 2100n, distanceFromStartMm: 1500n  },
    { id: 'd2',  hostWallId: 'ext-3',   type: 'door',   widthMm: 1000n, heightMm: 2100n, distanceFromStartMm: 5000n  },
    { id: 'd3',  hostWallId: 'wall-ns1', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 1500n  },
    { id: 'd4',  hostWallId: 'wall-ns1', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 5000n  },
    { id: 'd5',  hostWallId: 'wall-ns2', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 1500n  },
    { id: 'd6',  hostWallId: 'wall-ns2', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 5000n  },
    { id: 'd7',  hostWallId: 'wall-ew1', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 1500n  },
    { id: 'd8',  hostWallId: 'wall-ew1', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 5500n  },
    { id: 'd9',  hostWallId: 'wall-ew1', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 9500n  },
  ],
  rooms: [
    {
      id: 'room-s1',
      outline: [
        { x: 300n,  y: 300n  }, { x: 3950n, y: 300n  },
        { x: 3950n, y: 3950n }, { x: 300n,  y: 3950n },
      ],
    },
    {
      id: 'room-s2',
      outline: [
        { x: 4050n, y: 300n  }, { x: 7950n, y: 300n  },
        { x: 7950n, y: 3950n }, { x: 4050n, y: 3950n },
      ],
    },
    {
      id: 'room-s3',
      outline: [
        { x: 8050n,  y: 300n  }, { x: 11700n, y: 300n  },
        { x: 11700n, y: 3950n }, { x: 8050n,  y: 3950n },
      ],
    },
    {
      id: 'room-n1',
      outline: [
        { x: 300n,  y: 4050n }, { x: 3950n, y: 4050n },
        { x: 3950n, y: 7700n }, { x: 300n,  y: 7700n },
      ],
    },
    {
      id: 'room-n2',
      outline: [
        { x: 4050n, y: 4050n }, { x: 7950n, y: 4050n },
        { x: 7950n, y: 7700n }, { x: 4050n, y: 7700n },
      ],
    },
    {
      id: 'room-n3',
      outline: [
        { x: 8050n,  y: 4050n }, { x: 11700n, y: 4050n },
        { x: 11700n, y: 7700n }, { x: 8050n,  y: 7700n },
      ],
    },
  ],
  foundation: { depthMm: 900n, widthMm: 750n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '96.96',  sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '115.02', sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '100.20', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '217.56', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '11',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '81.76',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '74.00',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '96.96',  sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '115.02', sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '100.20', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '217.56', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '14.60',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '81.76',  sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '88.60',  sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '96.00',  sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '115.02', sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '99.24',  sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '217.92', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '13',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '81.76',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '74.00',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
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
