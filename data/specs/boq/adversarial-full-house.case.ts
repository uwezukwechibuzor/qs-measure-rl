// adversarial-full-house — 4-room building under all three rulesets.
// All rules interact: girth, threshold, two-sided internal walls, reveals,
// door deductions from skirting, lintels (nr vs m), and foundation volume.
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 8000 × 5000 mm, t = 300 mm, h = 2400 mm
//   Foundation: depth = 600 mm, trench width = 600 mm
//
//   Internal walls (two full-width/full-height walls creating a 2×2 room grid):
//     wall-ns:  x = 4000, t_int = 100 mm, N–S
//       Segment: (4000, 300) → (4000, 4700), length = 4400 mm
//       West face x = 3950;  East face x = 4050
//     wall-ew:  y = 2500, t_int = 100 mm, E–W
//       Segment: (300, 2500) → (7700, 2500), length = 7400 mm
//       South face y = 2450;  North face y = 2550
//
//   4 rooms (each 3650 × 2150 mm):
//     room-sw: (300, 300) → (3950, 2450)
//     room-se: (4050, 300) → (7700, 2450)
//     room-nw: (300, 2550) → (3950, 4700)
//     room-ne: (4050, 2550) → (7700, 4700)
//   Total room perimeter: 4 × 2(3650+2150) = 46 400 mm
//   Total room area:      4 × 3650 × 2150  = 31 390 000 mm²
//
//   Openings:
//     w1   window ext-0 (south)  1200 × 1200 mm  area = 1 440 000 mm²
//     w2   window ext-0 (south)  1200 × 1200 mm  area = 1 440 000 mm²
//     w3   window ext-1 (east)   1500 × 1500 mm  area = 2 250 000 mm²
//     d1   door   ext-3 (west)   1000 × 2100 mm  area = 2 100 000 mm²
//     sm1  window ext-2 (north)  1000 × 260 mm   area = 260 000 mm²
//          NRM2:  260 000 NOT > 500 000 → NOT deducted
//          BESMM4: 260 000     > 250 000 → DEDUCTED
//          sm1 net = 260 000 − (2×260+1000)×300 = −196 000 mm² (reveals > deduction)
//     d2   door   wall-ns         900 × 2100 mm  area = 1 890 000 mm²  (internal, 2×)
//     d3   door   wall-ew         900 × 2100 mm  area = 1 890 000 mm²  (internal, 2×)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth     2(8000+5000)−4×300 = 24 800 mm
//   External perimeter 2(8000+5000)       = 26 000 mm
//
//                           NRM2            SMM7            BESMM4
//   WALL.BLOCK.EXT          52.29 m²        52.29 m²        52.03 m²
//   WALL.BLOCK.INT          49.08 m²        49.08 m²        49.08 m²
//   RENDER.EXT              55.17 m²        55.17 m²        54.91 m²
//   PLASTER.INT            103.68 m²       103.68 m²       103.88 m²
//   LINTEL                   6 nr            8.50 m           7 nr
//   SCREED                  31.39 m²        31.39 m²        31.39 m²
//   SKIRTING                41.80 m         46.40 m         41.80 m
//   EXCAV.TRENCH             8.93 m³         8.93 m³         8.93 m³
//   CONC.FOUND               8.93 m³         8.93 m³         8.93 m³
//
// Working WALL.BLOCK.EXT NRM2 (deduct w1,w2,w3,d1; sm1 not):
//   24 800×2 400 − (1 440 000+1 440 000+2 250 000+2 100 000)
//   = 59 520 000 − 7 230 000 = 52 290 000 mm² = 52.29 m²
// Working WALL.BLOCK.EXT BESMM4 (also sm1: 260 000 > 250 000):
//   52 290 000 − 260 000 = 52 030 000 mm² = 52.03 m²
//
// Working WALL.BLOCK.INT (all rulesets; d2 and d3 in internal walls):
//   wall-ns: 2×4400×2400 − 1 890 000×2 = 21 120 000 − 3 780 000 = 17 340 000 mm²
//   wall-ew: 2×7400×2400 − 1 890 000×2 = 35 520 000 − 3 780 000 = 31 740 000 mm²
//   total = 49 080 000 mm² = 49.08 m²
//
// Working PLASTER.INT NRM2:
//   base = 46 400×2400 = 111 360 000 mm²
//   w1,w2 each (ext, t=300): net = 1 440 000 − (2×1200+1200)×300 = 360 000 mm²
//   w3 (ext, t=300):         net = 2 250 000 − (2×1500+1500)×300 = 900 000 mm²
//   d1 (ext, t=300):         net = 2 100 000 − (2×2100+1000)×300 = 540 000 mm²
//   d2 (wall-ns t=100, 2×):  net = 3 780 000 − (2×2100+900)×100×2 = 2 760 000 mm²
//   d3 (wall-ew t=100, 2×):  net = 3 780 000 − (2×2100+900)×100×2 = 2 760 000 mm²
//   total net = 7 680 000 mm²
//   111 360 000 − 7 680 000 = 103 680 000 mm² = 103.68 m²
//
// Working PLASTER.INT BESMM4 (also sm1):
//   sm1 net = 260 000 − (2×260+1000)×300 = −196 000 mm² (adds to plaster)
//   total net = 7 680 000 − 196 000 = 7 484 000 mm²
//   111 360 000 − 7 484 000 = 103 876 000 mm² → 103.88 m²
//
// Working LINTEL NRM2: w1,w2,w3,d1,d2,d3 all > 500 000 → 6 nr
// Working LINTEL SMM7: w1=1500, w2=1500, w3=1800, d1=1300, d2=1200, d3=1200
//   (each = width + 2×150 bearing); total = 8500 mm = 8.50 m
// Working LINTEL BESMM4: also sm1 (260 000 > 250 000) → 7 nr
//
// Working SKIRTING NRM2/BESMM4:
//   46 400 − d1×1(ext) − d2×2(int) − d3×2(int) = 46 400−1 000−1 800−1 800 = 41 800 mm = 41.80 m
// Working SKIRTING SMM7 (no deductDoors): 46 400 mm = 46.40 m
//
// Working EXCAV: 24 800×600×600 = 8 928 000 000; ×100/10^9 = 892.8 → 893 → 8.93 m³ ✓
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 8000n, y: 0n    },
    { x: 8000n, y: 5000n },
    { x: 0n,    y: 5000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-ns',
      thicknessMm: 100n,
      rooms: ['room-sw', 'room-se'],  // west side, east side (representative)
      segment: { startMm: { x: 4000n, y: 300n }, endMm: { x: 4000n, y: 4700n } },
    },
    {
      id: 'wall-ew',
      thicknessMm: 100n,
      rooms: ['room-sw', 'room-nw'],  // south side, north side (representative)
      segment: { startMm: { x: 300n, y: 2500n }, endMm: { x: 7700n, y: 2500n } },
    },
  ],
  openings: [
    { id: 'w1',  hostWallId: 'ext-0', type: 'window', widthMm: 1200n, heightMm: 1200n, distanceFromStartMm: 1500n },
    { id: 'w2',  hostWallId: 'ext-0', type: 'window', widthMm: 1200n, heightMm: 1200n, distanceFromStartMm: 5000n },
    { id: 'w3',  hostWallId: 'ext-1', type: 'window', widthMm: 1500n, heightMm: 1500n, distanceFromStartMm: 1800n },
    { id: 'd1',  hostWallId: 'ext-3', type: 'door',   widthMm: 1000n, heightMm: 2100n, distanceFromStartMm: 1500n },
    { id: 'sm1', hostWallId: 'ext-2', type: 'window', widthMm: 1000n, heightMm: 260n,  distanceFromStartMm: 2500n },
    { id: 'd2',  hostWallId: 'wall-ns', type: 'door', widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 1200n },
    { id: 'd3',  hostWallId: 'wall-ew', type: 'door', widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 2000n },
  ],
  rooms: [
    {
      id: 'room-sw',
      outline: [
        { x: 300n,  y: 300n  }, { x: 3950n, y: 300n  },
        { x: 3950n, y: 2450n }, { x: 300n,  y: 2450n },
      ],
    },
    {
      id: 'room-se',
      outline: [
        { x: 4050n, y: 300n  }, { x: 7700n, y: 300n  },
        { x: 7700n, y: 2450n }, { x: 4050n, y: 2450n },
      ],
    },
    {
      id: 'room-nw',
      outline: [
        { x: 300n,  y: 2550n }, { x: 3950n, y: 2550n },
        { x: 3950n, y: 4700n }, { x: 300n,  y: 4700n },
      ],
    },
    {
      id: 'room-ne',
      outline: [
        { x: 4050n, y: 2550n }, { x: 7700n, y: 2550n },
        { x: 7700n, y: 4700n }, { x: 4050n, y: 4700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '52.29',  sourceRef: 'NRM2 Section 11.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '49.08',  sourceRef: 'NRM2 Section 11.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '55.17',  sourceRef: 'NRM2 Section 11.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '103.68', sourceRef: 'NRM2 Section 29' },
  'LINTEL':         { unit: 'nr' as const, quantity: '6',      sourceRef: 'NRM2 Section 11.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '31.39',  sourceRef: 'NRM2 Section 29' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '41.80',  sourceRef: 'NRM2 Section 29' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.93',   sourceRef: 'NRM2 Section 1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.93',   sourceRef: 'NRM2 Section 1' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '52.29',  sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '49.08',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '55.17',  sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '103.68', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '8.50',   sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '31.39',  sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '46.40',  sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.93',   sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.93',   sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '52.03',  sourceRef: 'NRM2 Section 11.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '49.08',  sourceRef: 'NRM2 Section 11.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '54.91',  sourceRef: 'NRM2 Section 11.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '103.88', sourceRef: 'NRM2 Section 29' },
  'LINTEL':         { unit: 'nr' as const, quantity: '7',      sourceRef: 'NRM2 Section 11.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '31.39',  sourceRef: 'NRM2 Section 29' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '41.80',  sourceRef: 'NRM2 Section 29' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.93',   sourceRef: 'NRM2 Section 1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.93',   sourceRef: 'NRM2 Section 1' },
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
