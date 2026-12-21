// extract-dxf-terrace — canonical DXF drawing for the same commercial terrace
// as adversarial-tall-commercial (9 000×6 000 mm, h=3 300 mm, t=300 mm).
//
// The DXF is parsed by the boq-extract-dxf family.  Expected values are
// identical to adversarial-tall-commercial (same building geometry, same rules).
//
// DXF layer mapping:
//   EXT-WALLS          → closed LWPOLYLINE 9 000×6 000, CCW
//   INT-WALL-P1-100    → LINE: NS wall centre at x=4 500, y: 300→5 700
//   EXT-OPEN-0-WINDOW-1200x1600  → south, dist 500 mm
//   EXT-OPEN-0-WINDOW-800x600    → south, dist 2 500 mm
//   EXT-OPEN-1-WINDOW-1500x1500  → east,  dist 1 000 mm
//   EXT-OPEN-2-WINDOW-500x600    → north, dist 500 mm  (INSERT X=8 500)
//   EXT-OPEN-3-DOOR-1000x2100    → west,  dist 1 500 mm (INSERT Y=4 500)
//   INT-OPEN-P1-DOOR-900x2100    → wall-p1, dist 500 mm (INSERT Y=800)
//   BLDG-STOREY "3300" / BLDG-EXT-T "300" / BLDG-FOUND "DEPTH:750,WIDTH:600"
//
// Traps:
//   • w2 (800×600 = 480 000 mm²): below NRM2/SMM7 threshold (500 000), above BESMM4 (250 000).
//   • Wrong storey height (2 400 vs 3 300 mm) → wall area 27% too small.
//   • Negative-net reveals for w2 under BESMM4.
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
9000.0
20
0.0
10
9000.0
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
4500.0
20
300.0
11
4500.0
21
5700.0
0
INSERT
8
EXT-OPEN-0-WINDOW-1200x1600
2
WIN
10
500.0
20
0.0
0
INSERT
8
EXT-OPEN-0-WINDOW-800x600
2
WIN
10
2500.0
20
0.0
0
INSERT
8
EXT-OPEN-1-WINDOW-1500x1500
2
WIN
10
9000.0
20
1000.0
0
INSERT
8
EXT-OPEN-2-WINDOW-500x600
2
WIN
10
8500.0
20
6000.0
0
INSERT
8
EXT-OPEN-3-DOOR-1000x2100
2
DOOR
10
0.0
20
4500.0
0
INSERT
8
INT-OPEN-P1-DOOR-900x2100
2
DOOR
10
4500.0
20
800.0
0
TEXT
8
BLDG-STOREY
1
3300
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
DEPTH:750,WIDTH:600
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
