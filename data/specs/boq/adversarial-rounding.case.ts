// adversarial-rounding — precise 2dp half-up rounding with non-trivial remainder values.
//
// Traps:
//   • Per-element rounding instead of sum-then-round (scope: per-item).
//   • Using floor or truncation instead of half-up (e.g. 23499500 mm² → 23.49 not 23.50).
//   • Treating a 0.80 m SMM7 lintel as 1.00 m (minimumOneUnit is false for all rulesets).
//
// Building: 3000 × 2000 mm, t = 150 mm, h = 2400 mm (small building, interesting remainders).
// 1 room: (150, 150) → (2850, 1850) = 2700 × 1700 mm
// Room perimeter: 2(2700+1700) = 8800 mm
//
// Openings:
//   w1  window  ext-0 (south)  500 × 1001 mm  area = 500 500 mm²  (all deduct, > 500 000)
//       Reveals (ext, t=150): (2×1001+500)×150 = 2502×150 = 375 300 mm²
//       w1 net = 500 500 − 375 300 = 125 200 mm²
//
//   w2  window  ext-1 (east)   400 × 627 mm   area = 250 800 mm²
//       NRM2: 250 800 NOT > 500 000 → NOT deducted
//       BESMM4: 250 800     > 250 000 → DEDUCTED
//       w2 net = 250 800 − (2×627+400)×150 = 250 800 − 248 100 = 2 700 mm²
//       (reveals nearly equal to opening face; net is positive but very small)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   Centreline girth: 2(3000+2000)−4×150 = 9400 mm
//   External girth:   10 000 mm
//
//                       NRM2            SMM7            BESMM4
//   WALL.BLOCK.EXT  22.06 m²        22.06 m²        21.81 m²
//   RENDER.EXT      23.50 m²        23.50 m²        23.25 m²
//   PLASTER.INT     21.12 m²        20.99 m²        20.99 m²
//   LINTEL           1 nr            0.80 m (not 1!) 2 nr
//   SCREED           4.59 m²
//   SKIRTING         8.80 m
//   EXCAV/CONC       3.38 m³
//
// Working WALL.BLOCK.EXT NRM2: 9400×2400 − 500 500 = 22 059 500; ×100/1 000 000 = 2205.95
//   scaled=2205, rem=950 000; 950 000×2=1 900 000 ≥ 1 000 000 → round UP → 2206 → 22.06 ✓
// Working RENDER.EXT NRM2: 10 000×2400 − 500 500 = 23 499 500; ×100/1 000 000 = 2349.95
//   scaled=2349, rem=950 000 → round UP → 2350 → 23.50 ✓
// Working PLASTER.INT NRM2 (threshold 1 000 000 mm² per §28 Note 3):
//   w1 (500 500 mm²) NOT > 1 000 000 → NOT deducted by NRM2
//   8800×2400 = 21 120 000 mm² = 21.12 m²
// Working PLASTER.INT SMM7/BESMM4 (threshold 500 000/250 000 mm²):
//   w1 (500 500) > 500 000 (SMM7) → still deducted
//   8800×2400 − 125 200 = 20 994 800; ×100/1 000 000 = 2099.48
//   scaled=2099, rem=480 000; 480 000×2=960 000 < 1 000 000 → NO round up → 2099 → 20.99 ✓
// Working EXCAV: 9400×600×600 = 3 384 000 000; ×100/1 000 000 000 = 338.4
//   scaled=338, rem=400 000 000; 800 000 000 < 1 000 000 000 → 338 → 3.38 ✓
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 3000n, y: 0n    },
    { x: 3000n, y: 2000n },
    { x: 0n,    y: 2000n },
  ],
  externalWallThicknessMm: 150n,
  internalWalls: [],
  openings: [
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 500n,
      heightMm: 1001n,
      distanceFromStartMm: 1000n,
    },
    {
      id: 'w2',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 400n,
      heightMm: 627n,
      distanceFromStartMm: 500n,
    },
  ],
  rooms: [
    {
      id: 'room-1',
      outline: [
        { x: 150n,  y: 150n  },
        { x: 2850n, y: 150n  },
        { x: 2850n, y: 1850n },
        { x: 150n,  y: 1850n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '22.06', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '23.50', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '21.12', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '1',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '4.59',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '8.80',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '3.38',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '3.38',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '22.06', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '23.50', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '20.99', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '0.80',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '4.59',  sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '8.80',  sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '3.38',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '3.38',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '21.81', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '23.25', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '20.99', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '2',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '4.59',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '8.80',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '3.38',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '3.38',  sourceRef: 'NRM2 Section 5' },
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
