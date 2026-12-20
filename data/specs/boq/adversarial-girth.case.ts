// adversarial-girth — L-plan building demonstrates that centreline girth = ext − 4t
// regardless of vertex count.
//
// Trap:  naive model counts all 6 corners and subtracts 6×t instead of 4×t.
//        Another trap: using enclosing-rectangle area for SCREED instead of actual L area.
//
// Naive wrong answers:
//   WALL.BLOCK.EXT  20 000 − 6×300 = 18 200 mm → 18 200×2400 = 43 680 000 mm² = 43.68 m²
//   SCREED          (6000−2×300)×(4000−2×300) = 5400×3400 = 18.36 m²  (rectangle area, wrong)
//
// ── Dimension sheet ───────────────────────────────────────────────────────────
// External L-plan vertices (CCW):
//   (0,0), (6000,0), (6000,4000), (2000,4000), (2000,2500), (0,2500)
//   This is a 6000×4000 bounding box with a 2000×1500 notch removed from the top-left.
//
//   External perimeter     6000+4000+4000+1500+2000+2500 = 20 000 mm
//   Centreline girth       20 000 − 4×300  = 18 800 mm   (topological invariant: 4t, NOT 6t)
//   Internal girth         20 000 − 8×300  = 17 600 mm
//
// Room polygon (single L-shaped room, inward offset):
//   A(300,300), B(5700,300), C(5700,3700), D(2300,3700), E(2300,2200), F(300,2200)
//   Room perimeter  = 5400+3400+3400+1500+2000+1900 = 17 600 mm
//   Room area       = 15 360 000 mm² = 15.36 m²
//     (verify: 6000×4000 − 2000×1500 = 21 000 000; minus 18 800×300 walls = 15 360 000 ✓)
//
//   WALL.BLOCK.EXT  18 800 × 2 400 = 45 120 000 mm²          = 45.12 m²
//   WALL.BLOCK.INT  no internal walls                         =  0.00 m²
//   RENDER.EXT      20 000 × 2 400 = 48 000 000 mm²          = 48.00 m²
//   PLASTER.INT     17 600 × 2 400 = 42 240 000 mm²          = 42.24 m²
//   LINTEL          no openings                               = NRM2:0nr  SMM7:0.00m
//   SCREED          L-plan room area = 15 360 000 mm²         = 15.36 m²
//   SKIRTING        17 600 mm (no doors)                      = 17.60 m
//   EXCAV.TRENCH    18 800 × 600 × 600 = 6 768 000 000 mm³   =  6.77 m³
//   CONC.FOUND      same                                      =  6.77 m³
//
// All three rulesets produce identical results (no openings to exercise threshold differences).
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 6000n, y: 0n    },
    { x: 6000n, y: 4000n },
    { x: 2000n, y: 4000n },
    { x: 2000n, y: 2500n },
    { x: 0n,    y: 2500n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [],
  openings: [],
  rooms: [
    {
      id: 'room-l',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 5700n, y: 300n  },
        { x: 5700n, y: 3700n },
        { x: 2300n, y: 3700n },
        { x: 2300n, y: 2200n },
        { x: 300n,  y: 2200n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

const common = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '45.12', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '48.00', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '42.24', sourceRef: 'NRM2 Section 28' },
  'SCREED':         { unit: 'm2' as const, quantity: '15.36', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '17.60', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
};

export const expectedNrm2 = {
  ...common,
  'LINTEL': { unit: 'nr' as const, quantity: '0', sourceRef: 'NRM2 Section 14.1' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '45.12', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '48.00', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '42.24', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '0.00',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '15.36', sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '17.60', sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  ...common,
  'LINTEL': { unit: 'nr' as const, quantity: '0', sourceRef: 'NRM2 Section 14.1' },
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
