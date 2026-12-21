// adversarial-high-rise — commercial/industrial storey h = 4 800 mm
// (double the residential default), very deep/wide foundation (1 800 × 1 200 mm),
// curtain-height windows where reveals exceed opening area.
//
// Traps:
//   • Using residential h = 2 400 mm → all wall/plaster figures 50 % too small.
//   • Hardcoding EXCAV depth 600 mm → foundation volume 9× too small.
//   • Deducting sm2 (501 × 1 000 = 501 000 mm²) without checking reveals:
//       reveals = (2×1 000+501)×300 = 750 300 > 501 000 → net is NEGATIVE (adds to plaster).
//   • Applying BESMM4 threshold to w4 (600×800 = 480 000 mm²): correctly BESMM4-only,
//       and again reveals (660 000) > opening (480 000) → net negative.
//   • Forgetting sm1 (400×600 = 240 000 mm²) is BELOW BESMM4 threshold (250 000) too.
//   • Treating d1 and d2 (1 200×2 400 mm industrial doors) with wrong height in SMM7
//       lintel formula (lintel = width + 2×150 = 1 500 mm each, NOT 1 200+2 400).
//   • Plaster base uses only room perimeter (36 200 mm), not storey height (4 800 mm).
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 8 000 × 6 000 mm, t_ext = 300 mm, h = 4 800 mm
//   Foundation: depth = 1 800 mm, trench width = 1 200 mm
//
//   Internal wall:
//     wall-ns  x = 4 000, t_int = 100 mm, N–S
//       Segment: (4 000, 300) → (4 000, 5 700), length = 5 400 mm
//       West face x = 3 950;  East face x = 4 050
//
//   2 rooms (each 3 650 × 5 400 mm):
//     room-west: (300, 300) → (3 950, 5 700)
//     room-east: (4 050, 300) → (7 700, 5 700)
//   Total room perimeter: 2 × 2(3 650+5 400) = 36 200 mm
//   Total room area:      2 × 3 650 × 5 400  = 39 420 000 mm²
//
// ── Openings ─────────────────────────────────────────────────────────────────
//   w1  window  ext-0 (south, 8 000)  2 000×3 000 mm  area = 6 000 000 mm²  (all deduct)
//   w2  window  ext-0 (south)         2 000×3 000 mm  area = 6 000 000 mm²  (all deduct)
//   w3  window  ext-1 (east,  6 000)  1 500×3 000 mm  area = 4 500 000 mm²  (all deduct)
//   w4  window  ext-1 (east)            600×800 mm    area =   480 000 mm²
//       480 000 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       480 000     > 250 000 → DEDUCTED by BESMM4
//       w4 reveals (ext t=300): (2×800+600)×300 = 660 000 > 480 000 → net = −180 000 (adds!)
//   sm1 window  ext-2 (north, 8 000)   400×600 mm    area =   240 000 mm²
//       240 000 NOT > 500 000 → NOT NRM2
//       240 000 NOT > 250 000 → NOT BESMM4 either  (never deducted)
//   sm2 window  ext-2 (north)           501×1 000 mm  area =   501 000 mm²  (all deduct)
//       sm2 reveals (ext t=300): (2×1 000+501)×300 = 750 300 > 501 000 → net = −249 300 (adds!)
//   d1  door    ext-3 (west,  6 000)  1 200×2 400 mm  area = 2 880 000 mm²  (all deduct)
//   d2  door    ext-3 (west)          1 200×2 400 mm  area = 2 880 000 mm²  (all deduct)
//   d3  door    wall-ns (5 400)         900×2 100 mm  area = 1 890 000 mm²  (int, all deduct)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth     2(8 000 + 6 000) = 28 000 mm
//   Centre-line girth  2(8 000−300 + 6 000−300) = 2(7 700 + 5 700) = 26 800 mm
//
//   NRM2/SMM7 deduct ext: w1, w2, w3, sm2, d1, d2  (w4 not, sm1 not)
//   BESMM4   deduct ext: w1, w2, w3, sm2, d1, d2, w4  (sm1 still not)
//   sum NRM2 = 6 000 000+6 000 000+4 500 000+501 000+2 880 000+2 880 000 = 22 761 000 mm²
//
//   WALL.BLOCK.EXT NRM2  26 800×4 800 − 22 761 000 = 128 640 000 − 22 761 000 = 105 879 000 mm²
//                       = 105.88 m²
//   WALL.BLOCK.EXT BESMM4  105 879 000 − 480 000 = 105 399 000 mm² = 105.40 m²
//
//   RENDER.EXT NRM2    28 000×4 800 − 22 761 000 = 134 400 000 − 22 761 000 = 111 639 000 mm²
//                     = 111.64 m²
//   RENDER.EXT BESMM4  111 639 000 − 480 000 = 111 159 000 mm² = 111.16 m²
//
//   WALL.BLOCK.INT (all): 2×5 400×4 800 − 1 890 000×2 = 51 840 000 − 3 780 000
//                        = 48 060 000 mm² = 48.06 m²
//
//   PLASTER.INT base = 36 200 × 4 800 = 173 760 000 mm²
//     w1 (2 000×3 000, ext t=300): net = 6 000 000 − (2×3 000+2 000)×300 = 3 600 000
//     w2: same = 3 600 000
//     w3 (1 500×3 000, ext t=300): net = 4 500 000 − (2×3 000+1 500)×300 = 2 250 000
//     d1 (1 200×2 400, ext t=300): net = 2 880 000 − (2×2 400+1 200)×300 = 1 080 000
//     d2: same = 1 080 000
//     d3 (900×2 100, int t=100, 2×): net = 1 890 000×2 − (2×2 100+900)×100×2 = 2 760 000
//     sm2 (501×1 000=501 000 mm²) NOT > 1 000 000 → NOT deducted by NRM2 (§28 Note 3)
//     NRM2 total net = 3 600 000+3 600 000+2 250 000+1 080 000+1 080 000+2 760 000
//                    = 14 370 000 mm²
//   PLASTER.INT NRM2 = 173 760 000 − 14 370 000 = 159 390 000 mm² = 159.39 m²
//
//   PLASTER.INT SMM7 (threshold 500 000 mm²; sm2 still deducted):
//     sm2 net = −249 300 (adds!); SMM7 total net = 14 120 700 mm²
//   PLASTER.INT SMM7 = 173 760 000 − 14 120 700 = 159 639 300 mm² = 159.64 m²
//
//     w4 (600×800, ext t=300): net = 480 000 − (2×800+600)×300 = −180 000 (adds!)
//     BESMM4 total net = 14 120 700 + (−180 000) = 13 940 700 mm²
//   PLASTER.INT BESMM4 = 173 760 000 − 13 940 700 = 159 819 300 mm² = 159.82 m²
//
//   LINTEL NRM2:  w1,w2,w3,sm2,d1,d2,d3 all > 500 000 → 7 nr
//   LINTEL BESMM4: also w4 (480 000 > 250 000) → 8 nr
//   LINTEL SMM7:
//     w1=w2=2 300, w3=1 800, sm2=801, d1=d2=1 500, d3=1 200
//     total = 2×2 300+1 800+801+2×1 500+1 200 = 4 600+1 800+801+3 000+1 200 = 11 401 mm = 11.40 m
//
//   SCREED = 39 420 000 mm² = 39.42 m²
//
//   SKIRTING NRM2/BESMM4:
//     deduct d1(1 200)×1 + d2(1 200)×1 + d3(900)×2
//     = 1 200+1 200+1 800 = 4 200 mm
//     = 36 200 − 4 200 = 32 000 mm = 32.00 m
//   SKIRTING SMM7: 36 200 mm = 36.20 m
//
//   EXCAV/CONC: 26 800 × 1 800 × 1 200 = 57 888 000 000 mm³ = 57.89 m³
// ─────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 4800n,
  externalOutline: [
    { x: 0n,    y: 0n     },
    { x: 8000n, y: 0n     },
    { x: 8000n, y: 6000n  },
    { x: 0n,    y: 6000n  },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [
    {
      id: 'wall-ns',
      thicknessMm: 100n,
      rooms: ['room-west', 'room-east'],
      segment: { startMm: { x: 4000n, y: 300n }, endMm: { x: 4000n, y: 5700n } },
    },
  ],
  openings: [
    { id: 'w1',  hostWallId: 'ext-0',  type: 'window', widthMm: 2000n, heightMm: 3000n, distanceFromStartMm: 1000n },
    { id: 'w2',  hostWallId: 'ext-0',  type: 'window', widthMm: 2000n, heightMm: 3000n, distanceFromStartMm: 4500n },
    { id: 'w3',  hostWallId: 'ext-1',  type: 'window', widthMm: 1500n, heightMm: 3000n, distanceFromStartMm: 1000n },
    { id: 'w4',  hostWallId: 'ext-1',  type: 'window', widthMm: 600n,  heightMm: 800n,  distanceFromStartMm: 3500n },
    { id: 'sm1', hostWallId: 'ext-2',  type: 'window', widthMm: 400n,  heightMm: 600n,  distanceFromStartMm: 2000n },
    { id: 'sm2', hostWallId: 'ext-2',  type: 'window', widthMm: 501n,  heightMm: 1000n, distanceFromStartMm: 5000n },
    { id: 'd1',  hostWallId: 'ext-3',  type: 'door',   widthMm: 1200n, heightMm: 2400n, distanceFromStartMm: 1000n },
    { id: 'd2',  hostWallId: 'ext-3',  type: 'door',   widthMm: 1200n, heightMm: 2400n, distanceFromStartMm: 3500n },
    { id: 'd3',  hostWallId: 'wall-ns', type: 'door',  widthMm: 900n,  heightMm: 2100n, distanceFromStartMm: 2200n },
  ],
  rooms: [
    {
      id: 'room-west',
      outline: [
        { x: 300n,  y: 300n  }, { x: 3950n, y: 300n  },
        { x: 3950n, y: 5700n }, { x: 300n,  y: 5700n },
      ],
    },
    {
      id: 'room-east',
      outline: [
        { x: 4050n, y: 300n  }, { x: 7700n, y: 300n  },
        { x: 7700n, y: 5700n }, { x: 4050n, y: 5700n },
      ],
    },
  ],
  foundation: { depthMm: 1800n, widthMm: 1200n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '105.88', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '48.06',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '111.64', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '159.39', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '7',      sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '39.42',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '32.00',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '105.88', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '48.06',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '111.64', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '159.64', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '11.40',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '39.42',  sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '36.20',  sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '105.40', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '48.06',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '111.16', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '159.82', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '8',      sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '39.42',  sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '32.00',  sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '57.89',  sourceRef: 'NRM2 Section 5' },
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
