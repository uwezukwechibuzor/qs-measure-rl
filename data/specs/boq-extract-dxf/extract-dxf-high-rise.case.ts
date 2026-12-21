// extract-dxf-high-rise — canonical DXF drawing for the same industrial building
// as adversarial-high-rise (8 000×6 000 mm, h=4 800 mm, foundation 1 800×1 200 mm).
//
// The DXF is parsed by the boq-extract-dxf family.  Expected values are
// identical to adversarial-high-rise (same geometry, same measurement rules).
//
// DXF layer mapping:
//   EXT-WALLS             → closed LWPOLYLINE 8 000×6 000, CCW
//   INT-WALL-P1-100       → LINE: NS wall at x=4 000, y: 300→5 700
//   EXT-OPEN-0-WINDOW-2000x3000  × 2 (south, dists 500 and 3 000 mm)
//   EXT-OPEN-1-WINDOW-1500x3000  east,  dist 500 mm
//   EXT-OPEN-1-WINDOW-600x800    east,  dist 2 500 mm  (BESMM4 only: 480 000 mm²)
//   EXT-OPEN-2-WINDOW-400x600    north, dist 500 mm    (never deducted: 240 000 mm²)
//   EXT-OPEN-2-WINDOW-501x1000   north, dist 1 000 mm  (negative-net reveals)
//   EXT-OPEN-3-DOOR-1200x2400    × 2 (west, dists 500 and 2 300 mm)
//   INT-OPEN-P1-DOOR-900x2100    wall-p1, dist 500 mm
//   BLDG-STOREY "4800" / BLDG-EXT-T "300" / BLDG-FOUND "DEPTH:1800,WIDTH:1200"
//
// Traps:
//   • h=4 800 mm — naive residential assumption of 2 400 mm gives 50% error on walls.
//   • Foundation depth 1 800 mm (not 600) — 9× error on volume if hardcoded.
//   • sm1 (400×600 = 240 000 mm²) is below both thresholds — never deducted.
//   • sm2 (501×1 000): negative-net reveals under NRM2 and SMM7.
//   • w4 (600×800 = 480 000 mm²): above BESMM4 threshold (250 000) only.
//
// ─────────────────────────────────────────────────────────────────────────────

import type { DxfDrawing } from '../../../src/types.js';

export const model: DxfDrawing = {
  kind: 'dxf',
  content: `0
SECTION
2
HEADER
9
$INSUNITS
70
4
0
ENDSEC
0
SECTION
2
ENTITIES
0
LWPOLYLINE
8
EXT-WALLS
70
1
90
4
10
0.0
20
0.0
10
8000.0
20
0.0
10
8000.0
20
6000.0
10
0.0
20
6000.0
0
LINE
8
INT-WALL-P1-100
10
4000.0
20
300.0
11
4000.0
21
5700.0
0
INSERT
8
EXT-OPEN-0-WINDOW-2000x3000
2
WIN
10
500.0
20
0.0
0
INSERT
8
EXT-OPEN-0-WINDOW-2000x3000
2
WIN
10
3000.0
20
0.0
0
INSERT
8
EXT-OPEN-1-WINDOW-1500x3000
2
WIN
10
8000.0
20
500.0
0
INSERT
8
EXT-OPEN-1-WINDOW-600x800
2
WIN
10
8000.0
20
2500.0
0
INSERT
8
EXT-OPEN-2-WINDOW-400x600
2
WIN
10
7500.0
20
6000.0
0
INSERT
8
EXT-OPEN-2-WINDOW-501x1000
2
WIN
10
7000.0
20
6000.0
0
INSERT
8
EXT-OPEN-3-DOOR-1200x2400
2
DOOR
10
0.0
20
5500.0
0
INSERT
8
EXT-OPEN-3-DOOR-1200x2400
2
DOOR
10
0.0
20
3700.0
0
INSERT
8
INT-OPEN-P1-DOOR-900x2100
2
DOOR
10
4000.0
20
800.0
0
TEXT
8
BLDG-STOREY
1
4800
10
0.0
20
-500.0
0
TEXT
8
BLDG-EXT-T
1
300
10
0.0
20
-1000.0
0
TEXT
8
BLDG-FOUND
1
DEPTH:1800,WIDTH:1200
10
0.0
20
-1500.0
0
ENDSEC
0
EOF`,
};

export const expected = {
  'qsrl-nrm2': {
    'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '105.88', sourceRef: 'NRM2 Section 14.1' },
    'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '48.06',  sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':     { unit: 'm2' as const, quantity: '111.64', sourceRef: 'NRM2 Section 14.2' },
    'PLASTER.INT':    { unit: 'm2' as const, quantity: '159.39', sourceRef: 'NRM2 Section 28' },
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
