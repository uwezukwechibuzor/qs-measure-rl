// extract-dxf-ambiguous — DXF drawing with real-world "messiness" that tests
// the tolerant parser.  Requires DxfDrawing.tolerant = true to parse.
//
// Ambiguities introduced:
//   1. All layer names are lowercase (ext-wall, bldg-h, bldg-ext-t, etc.)
//   2. Coordinates are in metres (8.0 × 5.0 instead of 8 000 × 5 000)
//   3. EXT-WALLS alias: 'ext-wall' (without trailing S)
//   4. BLDG-STOREY alias: 'bldg-h'
//   5. SPLINE entity on unknown layer 'arch-detail' — must be silently ignored
//   6. INSERT on 'int-open-phantom-window-500x600' referencing a non-existent
//      wall 'wall-phantom' — must be skipped in tolerant mode
//
// ── Building ──────────────────────────────────────────────────────────────────
//   External: 8 000 × 5 000 mm (DXF: 8.0 × 5.0 m)
//   t_ext = 275 mm  (via bldg-ext-t TEXT annotation)
//   h = 3 000 mm    (via bldg-h TEXT annotation → alias for BLDG-STOREY)
//   Foundation: depth = 800 mm, width = 500 mm (via bldg-found TEXT annotation)
//   Internal wall: NS at x = 4 000 mm (DXF x = 4.0 m), t = 100 mm
//     Segment: (4 000, 275) → (4 000, 4 725)  length = 4 450 mm
//
// ── Rooms (from buildRoomsFromWalls) ─────────────────────────────────────────
//   extWallT = 275, NS wall half-thickness = 50
//   xBounds: 275 | 3950 (wall west face) | 4050 (wall east face) | 7725
//   yBounds: 275 | 4725
//   room-a0: (275,275)→(3950,4725)   width=3 675, depth=4 450
//   room-b0: (4050,275)→(7725,4725)  width=3 675, depth=4 450
//   Area A = Area B = 3 675 × 4 450 = 16 353 750 mm²
//   Perimeter A = Perimeter B = 2(3 675+4 450) = 16 250 mm
//
// ── Openings ─────────────────────────────────────────────────────────────────
//   Window w1 (ext-0, south):   layer 'ext-open-0-window-1200x900'
//     INSERT at (2.0, 0.0) m → dist = 2 000 mm
//     area = 1 200 × 900 = 1 080 000 mm²  > NRM2 threshold (500 000) → all deduct
//   Door d1 (ext-3, west):      layer 'ext-open-3-door-900x2100'
//     INSERT at (0.0, 2.0) m → dist = maxY − Y = 5 000 − 2 000 = 3 000 mm
//     area = 900 × 2 100 = 1 890 000 mm²  > NRM2 threshold → all deduct
//
// ── Dimension sheet ───────────────────────────────────────────────────────────
//   External girth          2(8 000+5 000) = 26 000 mm
//   Centre-line girth       26 000 − 4×275 = 24 900 mm
//   Total room perimeters   2 × 16 250     = 32 500 mm
//   Total room area         2 × 16 353 750 = 32 707 500 mm²
//
//   WALL.BLOCK.EXT NRM2     24 900×3 000 − (1 080 000+1 890 000) = 71 730 000 mm² = 71.73 m²
//   RENDER.EXT NRM2         26 000×3 000 − 2 970 000             = 75 030 000 mm² = 75.03 m²
//   WALL.BLOCK.INT          2×4 450×3 000                        = 26 700 000 mm² = 26.70 m²
//   PLASTER.INT NRM2        32 500×3 000 − net(w1) − net(d1)     = 96 757 500 mm² = 96.76 m²
//     net(w1) = 1 080 000 − (2×900+1200)×275 = 1 080 000 − 825 000 = 255 000
//     net(d1) = 1 890 000 − (2×2100+900)×275 = 1 890 000 − 1 402 500 = 487 500
//   LINTEL NRM2             2 nr  (both > 500 000)
//   LINTEL SMM7             (1200+300)+(900+300) = 2 700 mm = 2.70 m
//   SCREED                  32 707 500 mm² = 32.71 m²
//   SKIRTING NRM2/BESMM4    32 500 − 900 (d1 ext door ×1) = 31 600 mm = 31.60 m
//   SKIRTING SMM7           32 500 mm = 32.50 m (no deductions)
//   EXCAV.TRENCH            24 900×800×500 = 9 960 000 000 mm³ = 9.96 m³
//   CONC.FOUND              same = 9.96 m³
// ─────────────────────────────────────────────────────────────────────────────

import type { DxfDrawing } from '../../../src/types.js';

export const model: DxfDrawing = {
  kind: 'dxf',
  tolerant: true,
  content: `0
SECTION
2
ENTITIES
0
LWPOLYLINE
8
ext-wall
70
1
90
4
10
0.0
20
0.0
10
8.0
20
0.0
10
8.0
20
5.0
10
0.0
20
5.0
0
LINE
8
int-wall-ns-100
10
4.0
20
0.275
11
4.0
21
4.725
0
INSERT
8
ext-open-0-window-1200x900
2
WIN
10
2.0
20
0.0
0
INSERT
8
ext-open-3-door-900x2100
2
DOOR
10
0.0
20
2.0
0
INSERT
8
int-open-phantom-window-500x600
2
WIN
10
5.0
20
2.5
0
SPLINE
8
arch-detail
70
8
71
3
72
8
73
4
74
0
0
TEXT
8
bldg-h
1
3000
10
0.0
20
-0.5
0
TEXT
8
bldg-ext-t
1
275
10
0.0
20
-1.0
0
TEXT
8
bldg-found
1
DEPTH:800,WIDTH:500
10
0.0
20
-1.5
0
ENDSEC
0
EOF`,
};

export const expected = {
  'qsrl-nrm2': {
    'WALL.BLOCK.EXT':  { unit: 'm2' as const, quantity: '71.73', sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':      { unit: 'm2' as const, quantity: '75.03', sourceRef: 'NRM2 Section 14.2' },
    'WALL.BLOCK.INT':  { unit: 'm2' as const, quantity: '26.70', sourceRef: 'NRM2 Section 14.1' },
    'PLASTER.INT':     { unit: 'm2' as const, quantity: '96.76', sourceRef: 'NRM2 Section 28' },
    'LINTEL':          { unit: 'nr' as const, quantity: '2',     sourceRef: 'NRM2 Section 14.1' },
    'SCREED':          { unit: 'm2' as const, quantity: '32.71', sourceRef: 'NRM2 Section 29' },
    'SKIRTING':        { unit: 'm'  as const, quantity: '31.60', sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':    { unit: 'm3' as const, quantity: '9.96',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':      { unit: 'm3' as const, quantity: '9.96',  sourceRef: 'NRM2 Section 5' },
  },
  'qsrl-smm7': {
    'WALL.BLOCK.EXT':  { unit: 'm2' as const, quantity: '71.73', sourceRef: 'SMM7 F20.1' },
    'RENDER.EXT':      { unit: 'm2' as const, quantity: '75.03', sourceRef: 'SMM7 M20.1' },
    'WALL.BLOCK.INT':  { unit: 'm2' as const, quantity: '26.70', sourceRef: 'SMM7 F20.1' },
    'PLASTER.INT':     { unit: 'm2' as const, quantity: '96.76', sourceRef: 'SMM7 M60.1' },
    'LINTEL':          { unit: 'm'  as const, quantity: '2.70',  sourceRef: 'SMM7 G.20' },
    'SCREED':          { unit: 'm2' as const, quantity: '32.71', sourceRef: 'SMM7 M10.1' },
    'SKIRTING':        { unit: 'm'  as const, quantity: '32.50', sourceRef: 'SMM7 P20.1' },
    'EXCAV.TRENCH':    { unit: 'm3' as const, quantity: '9.96',  sourceRef: 'SMM7 D.20' },
    'CONC.FOUND':      { unit: 'm3' as const, quantity: '9.96',  sourceRef: 'SMM7 E10.1' },
  },
  'qsrl-besmm4': {
    'WALL.BLOCK.EXT':  { unit: 'm2' as const, quantity: '71.73', sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':      { unit: 'm2' as const, quantity: '75.03', sourceRef: 'NRM2 Section 14.2' },
    'WALL.BLOCK.INT':  { unit: 'm2' as const, quantity: '26.70', sourceRef: 'NRM2 Section 14.1' },
    'PLASTER.INT':     { unit: 'm2' as const, quantity: '96.76', sourceRef: 'NRM2 Section 28' },
    'LINTEL':          { unit: 'nr' as const, quantity: '2',     sourceRef: 'NRM2 Section 14.1' },
    'SCREED':          { unit: 'm2' as const, quantity: '32.71', sourceRef: 'NRM2 Section 29' },
    'SKIRTING':        { unit: 'm'  as const, quantity: '31.60', sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':    { unit: 'm3' as const, quantity: '9.96',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':      { unit: 'm3' as const, quantity: '9.96',  sourceRef: 'NRM2 Section 5' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
