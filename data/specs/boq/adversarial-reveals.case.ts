// adversarial-reveals — deducted openings in walls of different thicknesses.
//
// Traps:
//   • Missing reveals entirely: PLASTER.INT = 57 360 000 − 1 800 000 − 1 920 000
//       = 53 640 000 mm² = 53.64 m² (wrong)
//   • Applying reveals to opening w1 (which is NOT deducted by NRM2/SMM7):
//       adds reveals area for a non-deducted opening (wrong: 56.98 m² for NRM2)
//   • Using external wall thickness for the internal-wall borrowed light
//       (would give wrong reveals area: (2×1200+800)×300×2 = 2 400 000 instead
//        of (2×1200+800)×250×2 = 1 600 000)
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 6000 × 4000 mm, t_ext = 300 mm, h = 2400 mm
//   1 internal wall: wall-int-1  N–S at x = 3000, t_int = 250 mm  (thicker than typical)
//     Segment: (3000, 300) → (3000, 3700), length = 3400 mm
//     West face: x = 2875;  East face: x = 3125
//   2 rooms (each 2575 × 3400 mm):
//     room-west: (300, 300) → (2875, 3700)
//     room-east: (3125, 300) → (5700, 3700)
//   Total room perimeter: 2 × 2(2575+3400) = 23 900 mm
//
// Openings:
//   w1   window  ext-0 (south)  600 × 500 mm  area = 300 000 mm²
//        NRM2/SMM7: 300 000 NOT > 500 000 → NOT deducted → NO reveals
//        BESMM4:    300 000     > 250 000 → DEDUCTED
//          BESMM4 w1 net = 300 000 − (2×500+600)×300 = 300 000 − 480 000 = −180 000 mm²
//          reveals > opening area (small opening in thick wall)
//
//   w2   window  ext-1 (east)  1200 × 1500 mm  area = 1 800 000 mm²  (all deduct)
//        net = 1 800 000 − (2×1500+1200)×300 = 540 000 mm²
//
//   bl1  window  wall-int-1    800 × 1200 mm   area = 960 000 mm²   (all deduct, twoSided)
//        net (2×) = 1 920 000 − (2×1200+800)×250×2 = 320 000 mm²
//        Note: uses t_int=250 mm, NOT t_ext=300 mm
//
// ── Dimension sheet ───────────────────────────────────────────────────────────
//   Centreline girth  18 800 mm; External 20 000 mm; Room perimeter 23 900 mm
//
//                           NRM2            SMM7            BESMM4
//   WALL.BLOCK.EXT          43.32 m²        43.32 m²        43.02 m²
//   WALL.BLOCK.INT          14.40 m²        14.40 m²        14.40 m²
//   RENDER.EXT              46.20 m²        46.20 m²        45.90 m²
//   PLASTER.INT             56.82 m²        56.50 m²        56.68 m²
//   LINTEL                  2 nr            2.60 m          3 nr
//   SCREED                  17.51 m²        17.51 m²        17.51 m²
//   SKIRTING                23.90 m         23.90 m         23.90 m
//   EXCAV/CONC               6.77 m³         6.77 m³         6.77 m³
//
// Working PLASTER.INT NRM2 (threshold 1 000 000 mm² per §28 Note 3):
//   bl1 (960 000 mm²) NOT > 1 000 000 → NOT deducted by NRM2
//   NRM2 = 57 360 000 − 540 000 = 56 820 000 mm² = 56.82 m²
// Working PLASTER.INT SMM7 (threshold 500 000 mm²):
//   bl1 (960 000 mm²) > 500 000 → still deducted by SMM7
//   SMM7 = 57 360 000 − 540 000 − 320 000 = 56 500 000 mm² = 56.50 m²
// Working PLASTER.INT BESMM4 = 57 360 000 − (−180 000) − 540 000 − 320 000
//   = 57 360 000 − 680 000 = 56 680 000 mm² = 56.68 m²
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 6000n, y: 0n    },
    { x: 6000n, y: 4000n },
    { x: 0n,    y: 4000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-int-1',
      thicknessMm: 250n,
      rooms: ['room-west', 'room-east'],
      segment: { startMm: { x: 3000n, y: 300n }, endMm: { x: 3000n, y: 3700n } },
    },
  ],
  openings: [
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 600n,
      heightMm: 500n,
      distanceFromStartMm: 1500n,
    },
    {
      id: 'w2',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1500n,
      distanceFromStartMm: 1000n,
    },
    {
      id: 'bl1',
      hostWallId: 'wall-int-1',
      type: 'window',
      widthMm: 800n,
      heightMm: 1200n,
      distanceFromStartMm: 1200n,
    },
  ],
  rooms: [
    {
      id: 'room-west',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 2875n, y: 300n  },
        { x: 2875n, y: 3700n },
        { x: 300n,  y: 3700n },
      ],
    },
    {
      id: 'room-east',
      outline: [
        { x: 3125n, y: 300n  },
        { x: 5700n, y: 300n  },
        { x: 5700n, y: 3700n },
        { x: 3125n, y: 3700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '43.32', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '14.40', sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '46.20', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '56.82', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '2',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '17.51', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '23.90', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '43.32', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '14.40', sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '46.20', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '56.50', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '2.60',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '17.51', sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '23.90', sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '43.02', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '14.40', sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '45.90', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '56.68', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '3',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '17.51', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '23.90', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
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
