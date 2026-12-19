// two-room-bungalow — hand-measured dimension sheet
//
// External outline:  6000 × 4000 mm (CCW), t = 300 mm, h = 2400 mm
// Foundation:        depth = 600 mm, trench width = 600 mm
//
// Internal wall:     id = wall-int-1,  t_int = 100 mm,  N–S orientation
//   Centreline:      x = 3000 mm,  from y = 300 to y = 3700  (length = 3400 mm)
//   West face:       x = 2950 mm   East face: x = 3050 mm
//
// Rooms:
//   room-west  x: 300–2950   y: 300–3700   clear 2650 × 3400 mm
//   room-east  x: 3050–5700  y: 300–3700   clear 2650 × 3400 mm
//
// Openings:
//   w1  window on south ext wall (ext-0)  1200 × 1200 mm  d = 1500 mm
//       area = 1 440 000 mm²  > 500 000 mm²  → DEDUCTED  (external)
//   d1  door  in internal wall (wall-int-1)  800 × 2100 mm  d = 900 mm
//       area = 1 680 000 mm²  > 500 000 mm²  → DEDUCTED  (internal, both faces)
//
// ── Dimension sheet ───────────────────────────────────────────────────────────
//   External girth           2(6000+4000)          = 20 000 mm
//   Centreline girth         20 000 − 4×300        = 18 800 mm
//   Room perimeters          2(2650+3400) × 2       = 24 200 mm
//   Internal wall length     3400 mm (clear span)
//
//   WALL.BLOCK.EXT  18 800 × 2 400 − 1 200×1 200    = 43 680 000 mm²  = 43.68 m²
//   WALL.BLOCK.INT  2 × 3 400 × 2 400 − 800×2 100×2 = 12 960 000 mm²  = 12.96 m²
//   RENDER.EXT      20 000 × 2 400 − 1 440 000       = 46 560 000 mm²  = 46.56 m²
//   PLASTER.INT     24 200 × 2 400 − net(w1) − net(d1×2)
//     net(w1) = 1 440 000 − (2×1200+1200)×300 = 360 000 mm²
//     net(d1×2) = 3 360 000 − (2×2100+800)×100×2 = 2 360 000 mm²
//                   = 58 080 000 − 2 720 000         = 55 360 000 mm²  = 55.36 m²
//   LINTEL          1 window + 1 internal door        = 2 nr
//   SCREED          2650×3400 × 2                     = 18 020 000 mm²  = 18.02 m²
//   SKIRTING        24 200 − 800×2 (int door)         = 22 600 mm        = 22.60 m
//   EXCAV.TRENCH    18 800 × 600 × 600                =  6 768 000 000 mm³ = 6.77 m³
//   CONC.FOUND      18 800 × 600 × 600                =  6 768 000 000 mm³ = 6.77 m³
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n, y: 0n },
    { x: 6000n, y: 0n },
    { x: 6000n, y: 4000n },
    { x: 0n, y: 4000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-int-1',
      thicknessMm: 100n,
      rooms: ['room-west', 'room-east'],
      segment: { startMm: { x: 3000n, y: 300n }, endMm: { x: 3000n, y: 3700n } },
    },
  ],
  openings: [
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1200n,
      distanceFromStartMm: 1500n,
    },
    {
      id: 'd1',
      hostWallId: 'wall-int-1',
      type: 'door',
      widthMm: 800n,
      heightMm: 2100n,
      distanceFromStartMm: 900n,
    },
  ],
  rooms: [
    {
      id: 'room-west',
      outline: [
        { x: 300n, y: 300n },
        { x: 2950n, y: 300n },
        { x: 2950n, y: 3700n },
        { x: 300n, y: 3700n },
      ],
    },
    {
      id: 'room-east',
      outline: [
        { x: 3050n, y: 300n },
        { x: 5700n, y: 300n },
        { x: 5700n, y: 3700n },
        { x: 3050n, y: 3700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

const items = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '43.68', sourceRef: 'NRM2 Section 11.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '12.96', sourceRef: 'NRM2 Section 11.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '46.56', sourceRef: 'NRM2 Section 11.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '55.36', sourceRef: 'NRM2 Section 29' },
  'LINTEL':         { unit: 'nr' as const, quantity: '2',     sourceRef: 'NRM2 Section 11.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.02', sourceRef: 'NRM2 Section 29' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '22.60', sourceRef: 'NRM2 Section 29' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 1' },
};
export const expected = { 'qsrl-nrm2': items };

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
