// extract-high-rise-spec — text measurement schedule parsed into a 2-room industrial building.
// Equivalent building to adversarial-high-rise (8 000×6 000 mm, h=4 800 mm,
// very deep foundation 1 800×1 200 mm, curtain-height windows).
//
// Traps carried over from the underlying case:
//   • Hardcoding residential h=2 400 mm → wall/plaster figures 50% too small.
//   • Wrong foundation depth (600 vs 1 800 mm) → volume 9× too small.
//   • sm2 (501×1 000 mm) has negative-net reveals (750 300 > 501 000).
//   • w4 (600×800 mm) is BESMM4-only with negative-net reveals (660 000 > 480 000).
//   • sm1 (400×600 = 240 000 mm²) is below both thresholds — never deducted.
//
// ─────────────────────────────────────────────────────────────────────────────

import type { DrawingDescription } from '../../../src/types.js';

export const model: DrawingDescription = {
  kind: 'drawing-description',
  text: `MEASUREMENT SCHEDULE — INDUSTRIAL UNIT
Drawing ref: QS-EX-03

ENVELOPE
  External plan: 8 000 × 6 000 mm  (E-W × N-S, to outer face of walls)
  Storey height: 4 800 mm
  External wall thickness: 300 mm

INTERNAL WALLS
  Wall P1: N-S, centreline x = 4 000 mm from west face, thickness 100 mm

FOUNDATION
  Strip foundation to external walls: depth 1 800 mm, trench width 1 200 mm

OPENINGS
  South elevation
    2 no.  2 000 × 3 000 mm   window
  East elevation
    1 no.  1 500 × 3 000 mm   window
    1 no.    600 ×   800 mm   window
  North elevation
    1 no.    400 ×   600 mm   window
    1 no.    501 × 1 000 mm   window
  West elevation
    2 no.  1 200 × 2 400 mm   door
  Wall P1
    1 no.    900 × 2 100 mm   door`,
};

export const expected = {
  'qsrl-nrm2': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '105.88', sourceRef: 'NRM2 Section 14.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '48.06',  sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '111.64', sourceRef: 'NRM2 Section 14.2' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '159.64', sourceRef: 'NRM2 Section 28' },
    'LINTEL':         { unit: 'nr' as const, quantity: '7',      sourceRef: 'NRM2 Section 14.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '39.42',  sourceRef: 'NRM2 Section 28' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '32.00',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
  },
  'qsrl-smm7': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '105.88', sourceRef: 'SMM7 F20.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '48.06',  sourceRef: 'SMM7 F20.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '111.64', sourceRef: 'SMM7 M20.1' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '159.64', sourceRef: 'SMM7 M60.1' },
    'LINTEL':         { unit: 'm'  as const, quantity: '11.40',  sourceRef: 'SMM7 F31.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '39.42',  sourceRef: 'SMM7 M13.1' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '36.20',  sourceRef: 'SMM7 L40.1' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'SMM7 D20.1' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'SMM7 E10.1' },
  },
  'qsrl-besmm4': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '105.40', sourceRef: 'NRM2 Section 14.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '48.06',  sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '111.16', sourceRef: 'NRM2 Section 14.2' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '159.82', sourceRef: 'NRM2 Section 28' },
    'LINTEL':         { unit: 'nr' as const, quantity: '8',      sourceRef: 'NRM2 Section 14.1' },
    'SCREED':         { unit: 'm2' as const, quantity: '39.42',  sourceRef: 'NRM2 Section 28' },
    'SKIRTING':       { unit: 'm'  as const, quantity: '32.00',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':     { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in adversarial-high-rise.case.ts',
  checkedBy: null as string | null,
  provisional: true,
};
