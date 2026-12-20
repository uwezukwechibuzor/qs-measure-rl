// extract-six-room-brief — text measurement schedule parsed into a 6-room 3×2 grid.
// Equivalent building to adversarial-six-room-grid (12 000×8 000 mm, h=2 700 mm,
// 3 internal walls, 13 openings).
//
// Traps carried over from the underlying case:
//   • Wrong storey height (2 400 vs 2 700 mm).
//   • sm1/sm2 (480 000 mm²) below NRM2 threshold (500 000) but above BESMM4 (250 000).
//   • Negative-net reveals for sm1/sm2 → BESMM4 PLASTER is LARGER than NRM2.
//   • wall-ew1 is longer than wall-ns1/ns2 (11 400 vs 7 400 mm).
//   • 7 internal doors total (3 on ew1, 2 each on ns1/ns2).
//
// ─────────────────────────────────────────────────────────────────────────────

import type { DrawingDescription } from '../../../src/types.js';

export const model: DrawingDescription = {
  kind: 'drawing-description',
  text: `MEASUREMENT SCHEDULE — 6-ROOM COMMERCIAL UNIT
Drawing ref: QS-EX-02

ENVELOPE
  External plan: 12 000 × 8 000 mm  (E-W × N-S, to outer face of walls)
  Storey height: 2 700 mm
  External wall thickness: 300 mm

INTERNAL WALLS
  Wall P1: N-S, centreline x = 4 000 mm from west face, thickness 100 mm
  Wall P2: N-S, centreline x = 8 000 mm from west face, thickness 100 mm
  Wall P3: E-W, centreline y = 4 000 mm from south face, thickness 100 mm

FOUNDATION
  Strip foundation to external walls: depth 900 mm, trench width 750 mm

OPENINGS
  South elevation
    2 no.  1 500 × 1 200 mm   window
  North elevation
    2 no.    600 ×   800 mm   window
  West elevation
    2 no.  1 000 × 2 100 mm   door
  Wall P1
    2 no.    900 × 2 100 mm   door
  Wall P2
    2 no.    900 × 2 100 mm   door
  Wall P3
    3 no.    900 × 2 100 mm   door`,
};

export const expected = {
  'qsrl-nrm2': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '96.96',  sourceRef: 'NRM2 Section 14.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '115.02', sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '100.20', sourceRef: 'NRM2 Section 14.2' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '217.56', sourceRef: 'NRM2 Section 28' },
    'LINTEL':         { unit: 'nr' as const, quantity: '11',     sourceRef: 'NRM2 Section 14.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '81.76',  sourceRef: 'NRM2 Section 28' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '74.00',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
  },
  'qsrl-smm7': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '96.96',  sourceRef: 'SMM7 F20.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '115.02', sourceRef: 'SMM7 F20.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '100.20', sourceRef: 'SMM7 M20.1' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '217.56', sourceRef: 'SMM7 M60.1' },
    'LINTEL':         { unit: 'm'  as const, quantity: '14.60',  sourceRef: 'SMM7 F31.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '81.76',  sourceRef: 'SMM7 M13.1' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '88.60',  sourceRef: 'SMM7 L40.1' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'SMM7 D20.1' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'SMM7 E10.1' },
  },
  'qsrl-besmm4': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '96.00',  sourceRef: 'NRM2 Section 14.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '115.02', sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '99.24',  sourceRef: 'NRM2 Section 14.2' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '217.92', sourceRef: 'NRM2 Section 28' },
    'LINTEL':         { unit: 'nr' as const, quantity: '13',     sourceRef: 'NRM2 Section 14.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '81.76',  sourceRef: 'NRM2 Section 28' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '74.00',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '26.19',  sourceRef: 'NRM2 Section 5' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in adversarial-six-room-grid.case.ts',
  checkedBy: null as string | null,
  provisional: true,
};
