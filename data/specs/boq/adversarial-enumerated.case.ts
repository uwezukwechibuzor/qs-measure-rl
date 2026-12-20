// adversarial-enumerated — lintels: NRM2/BESMM4 count openings (nr) while SMM7
// measures clear span + 2 bearings (m). Same openings, radically different BOQ lines.
//
// Traps:
//   • Using nr count for SMM7 (should be m with bearing).
//   • Using measured m for NRM2/BESMM4 (should be nr enumeration).
//   • Missing the bearing allowance in the SMM7 measurement.
//   • Applying NRM2 threshold (0.5 m²) for BESMM4 — sm1 (420 000 mm²) would then be missed.
//
// Building: 6000 × 5000 mm, t = 300 mm, h = 2400 mm.
// 1 room (5400 × 4400 mm). No internal walls.
//
// Openings:
//   sm1  window ext-0  700 × 600 mm  area = 420 000 mm²
//        NRM2:  420 000 NOT > 500 000 → NOT deducted → no lintel (NRM2)
//        BESMM4: 420 000     > 250 000 → DEDUCTED → 1 extra lintel (BESMM4)
//        sm1 net = 420 000 − (2×600+700)×300 = 420 000 − 570 000 = −150 000 mm²
//
//   w1   window ext-0  1800 × 1200 mm  area = 2 160 000 mm²  (all deduct)
//        net = 2 160 000 − (2×1200+1800)×300 = 900 000 mm²
//
//   w2   window ext-1  2500 × 1800 mm  area = 4 500 000 mm²  (all deduct)
//        net = 4 500 000 − (2×1800+2500)×300 = 2 670 000 mm²
//
//   w3   window ext-2  1200 × 900 mm   area = 1 080 000 mm²  (all deduct)
//        net = 1 080 000 − (2×900+1200)×300 = 180 000 mm²
//
//   d1   door   ext-3  900 × 2100 mm   area = 1 890 000 mm²  (all deduct)
//        net = 1 890 000 − (2×2100+900)×300 = 360 000 mm²
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth 2(6000+5000)−4×300 = 20 800 mm;  Ext perimeter 22 000 mm
//   Room perimeter 2(5400+4400) = 19 600 mm;  Room area 5400×4400 = 23 760 000 mm²
//
//                       NRM2        SMM7        BESMM4
//   WALL.BLOCK.EXT  40.29 m²    40.29 m²    39.87 m²
//   RENDER.EXT      43.17 m²    43.17 m²    42.75 m²
//   PLASTER.INT     42.93 m²    42.93 m²    43.08 m²
//   LINTEL           4 nr        7.60 m       5 nr
//   SKIRTING        18.70 m     19.60 m     18.70 m
//   SCREED          23.76 m²    23.76 m²    23.76 m²
//   EXCAV/CONC       7.49 m³     7.49 m³     7.49 m³
//
// Working PLASTER.INT NRM2:
//   base = 19 600×2400 = 47 040 000 mm²
//   w1 net = 2 160 000 − (2×1200+1800)×300 = 900 000 mm²
//   w2 net = 4 500 000 − (2×1800+2500)×300 = 4 500 000 − 1 830 000 = 2 670 000 mm²
//   w3 net = 1 080 000 − (2×900+1200)×300 = 180 000 mm²
//   d1 net = 1 890 000 − (2×2100+900)×300 = 360 000 mm²
//   total net = 4 110 000 mm²; 47 040 000 − 4 110 000 = 42 930 000 mm² = 42.93 m²
// Working PLASTER.INT BESMM4 (adds sm1):
//   sm1 net = 420 000 − (2×600+700)×300 = 420 000 − 570 000 = −150 000 mm²
//   total net = 4 110 000 − 150 000 = 3 960 000 mm²
//   47 040 000 − 3 960 000 = 43 080 000 mm² = 43.08 m²
// Working LINTEL NRM2: w1,w2,w3,d1 → 4 nr (sm1 misses 500 000 threshold)
// Working LINTEL SMM7: w1=1800+300=2100, w2=2500+300=2800, w3=1200+300=1500,
//   d1=900+300=1200; total = 7600 mm = 7.60 m
// Working LINTEL BESMM4: sm1,w1,w2,w3,d1 → 5 nr
// Working EXCAV: 20 800×600×600 = 7 488 000 000; ×100/10^9 = 748.8 → 749 → 7.49 m³ ✓
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 6000n, y: 0n    },
    { x: 6000n, y: 5000n },
    { x: 0n,    y: 5000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [],
  openings: [
    {
      id: 'sm1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 700n,
      heightMm: 600n,
      distanceFromStartMm: 500n,
    },
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1800n,
      heightMm: 1200n,
      distanceFromStartMm: 2500n,
    },
    {
      id: 'w2',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 2500n,
      heightMm: 1800n,
      distanceFromStartMm: 1000n,
    },
    {
      id: 'w3',
      hostWallId: 'ext-2',
      type: 'window',
      widthMm: 1200n,
      heightMm: 900n,
      distanceFromStartMm: 2000n,
    },
    {
      id: 'd1',
      hostWallId: 'ext-3',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 1500n,
    },
  ],
  rooms: [
    {
      id: 'room-1',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 5700n, y: 300n  },
        { x: 5700n, y: 4700n },
        { x: 300n,  y: 4700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '40.29', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '43.17', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '42.93', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '4',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '23.76', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '18.70', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '7.49',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '7.49',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '40.29', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '43.17', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '42.93', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '7.60',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '23.76', sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '19.60', sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '7.49',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '7.49',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '39.87', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '42.75', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '43.08', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '5',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '23.76', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '18.70', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '7.49',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '7.49',  sourceRef: 'NRM2 Section 5' },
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
