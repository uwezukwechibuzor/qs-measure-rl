// extract-terrace-spec — text measurement schedule parsed into a 2-room commercial terrace.
// Equivalent building to adversarial-tall-commercial (9 000×6 000 mm, h=3 300 mm).
//
// The description text is parsed by the boq-extract family parser into a BuildingModel
// and then measured by the same engine used for the boq family.
// Expected values are identical to adversarial-tall-commercial (same building, same rules).
//
// Traps carried over from the underlying case:
//   • Wrong storey height (2 400 vs 3 300 mm).
//   • Misreading BESMM4 threshold for w2 (800×600 = 480 000 mm²).
//   • Negative-net reveals for w2/sm1 → BESMM4 PLASTER larger than NRM2.
//
// ─────────────────────────────────────────────────────────────────────────────

import type { DrawingDescription } from '../../../src/types.js';

export const model: DrawingDescription = {
  kind: 'drawing-description',
  text: `MEASUREMENT SCHEDULE — COMMERCIAL TERRACE UNIT
Drawing ref: QS-EX-01

ENVELOPE
  External plan: 9 000 × 6 000 mm  (E-W × N-S, to outer face of walls)
  Storey height: 3 300 mm
  External wall thickness: 300 mm

INTERNAL WALLS
  Wall P1: N-S, centreline x = 4 500 mm from west face, thickness 100 mm

FOUNDATION
  Strip foundation to external walls: depth 750 mm, trench width 600 mm

OPENINGS
  South elevation
    1 no.  1 200 × 1 600 mm   window
    1 no.    800 ×   600 mm   window
  East elevation
    1 no.  1 500 × 1 500 mm   window
  North elevation
    1 no.    500 ×   600 mm   window
  West elevation
    1 no.  1 000 × 2 100 mm   door
  Wall P1
    1 no.    900 × 2 100 mm   door`,
};

export const expected = {
  'qsrl-nrm2': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '88.77',  sourceRef: 'NRM2 Section 14.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '31.86',  sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '92.73',  sourceRef: 'NRM2 Section 14.2' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '121.26', sourceRef: 'NRM2 Section 28' },
    'LINTEL':         { unit: 'nr' as const, quantity: '4',      sourceRef: 'NRM2 Section 14.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '44.82',  sourceRef: 'NRM2 Section 28' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '35.40',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
  },
  'qsrl-smm7': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '88.77',  sourceRef: 'SMM7 F20.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '31.86',  sourceRef: 'SMM7 F20.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '92.73',  sourceRef: 'SMM7 M20.1' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '121.26', sourceRef: 'SMM7 M60.1' },
    'LINTEL':         { unit: 'm'  as const, quantity: '5.80',   sourceRef: 'SMM7 F31.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '44.82',  sourceRef: 'SMM7 M13.1' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '38.20',  sourceRef: 'SMM7 L40.1' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'SMM7 D20.1' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'SMM7 E10.1' },
  },
  'qsrl-besmm4': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '87.99',  sourceRef: 'NRM2 Section 14.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '31.86',  sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '91.95',  sourceRef: 'NRM2 Section 14.2' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '121.59', sourceRef: 'NRM2 Section 28' },
    'LINTEL':         { unit: 'nr' as const, quantity: '6',      sourceRef: 'NRM2 Section 14.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '44.82',  sourceRef: 'NRM2 Section 28' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '35.40',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in adversarial-tall-commercial.case.ts',
  checkedBy: null as string | null,
  provisional: true,
};
