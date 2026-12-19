// single-room-box — hand-measured dimension sheet
//
// External outline:  6000 × 4000 mm (CCW)
// External wall:     t = 300 mm
// Storey height:     h = 2400 mm
// Foundation:        depth = 600 mm, trench width = 600 mm
// 1 room covering full interior
//
// Openings:
//   w1  window on south wall (ext-0)  1800 × 1200 mm  d = 1500 mm
//       area = 1 800 000 mm²  > 500 000 mm² threshold  → DEDUCTED
//
// ── Dimension sheet ───────────────────────────────────────────────────────────
//   External girth          2(6000+4000)         = 20 000 mm
//   Centreline girth        20 000 − 4×300       = 18 800 mm
//   Internal girth          20 000 − 8×300       = 17 600 mm
//   Room outline            (6000−2×300)×(4000−2×300) = 5400 × 3400 mm
//   Room perimeter          2(5400+3400)         = 17 600 mm
//
//   WALL.BLOCK.EXT          18 800 × 2 400 − 1 800×1 200 = 42 960 000 mm²  = 42.96 m²
//   WALL.BLOCK.INT          no internal walls             =  0.00 m²
//   RENDER.EXT              20 000 × 2 400 − 2 160 000   = 45 840 000 mm²  = 45.84 m²
//   PLASTER.INT             17 600 × 2 400 − net(w1)      = 41 340 000 mm²  = 41.34 m²
//     net(w1) = 2 160 000 − (2×1200+1800)×300 = 900 000 mm²  (reveals offset deduction)
//   LINTEL                  1 (window > threshold)        = 1 nr
//   SCREED                  5400 × 3400                   = 18 360 000 mm²  = 18.36 m²
//   SKIRTING                17 600 (no doors)             = 17 600 mm        = 17.60 m
//   EXCAV.TRENCH            18 800 × 600 × 600            =  6 768 000 000 mm³ = 6.77 m³
//   CONC.FOUND              18 800 × 600 × 600            =  6 768 000 000 mm³ = 6.77 m³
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
  internalWalls: [],
  openings: [
    {
      id: 'w1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1800n,
      heightMm: 1200n,
      distanceFromStartMm: 1500n,
    },
  ],
  rooms: [
    {
      id: 'room-1',
      outline: [
        { x: 300n, y: 300n },
        { x: 5700n, y: 300n },
        { x: 5700n, y: 3700n },
        { x: 300n, y: 3700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

const items = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '42.96', sourceRef: 'NRM2 Section 11.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00', sourceRef: 'NRM2 Section 11.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '45.84', sourceRef: 'NRM2 Section 11.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '41.34', sourceRef: 'NRM2 Section 29' },
  'LINTEL':         { unit: 'nr' as const, quantity: '1',     sourceRef: 'NRM2 Section 11.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.36', sourceRef: 'NRM2 Section 29' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '17.60', sourceRef: 'NRM2 Section 29' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 1' },
};
export const expected = { 'qsrl-nrm2': items };

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
