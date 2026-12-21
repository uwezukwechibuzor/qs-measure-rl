// adversarial-opening-cluster — 8 openings carefully placed at and around BOTH
// ruleset thresholds (NRM2 500 000 mm²; BESMM4 250 000 mm²) to test gt-threshold
// boundary conditions and counter-intuitive negative-net reveals.
//
// Traps:
//   • Using ≥ instead of > for gt-threshold → a1 and a3 incorrectly deducted.
//   • Applying NRM2 threshold (500 000) to BESMM4 or vice versa.
//   • Missing that reveals > opening area → net is NEGATIVE → plaster INCREASES.
//     (Deducting more openings under BESMM4 makes PLASTER.INT LARGER than NRM2.)
//   • Failing to deduct a4 (501 × 500 = 250 500 mm²) under BESMM4 (> 250 000).
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 7 000 × 5 000 mm, t_ext = 300 mm, h = 2 400 mm
//   No internal walls; 1 room covering full interior
//   Foundation: depth = 600 mm, trench width = 600 mm
//
// ── Openings (8 total) ───────────────────────────────────────────────────────
//   a1  window ext-0 (south)  1 000 × 500 mm  area = 500 000 mm²
//       500 000 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       500 000     > 250 000 → DEDUCTED by BESMM4
//
//   a2  window ext-0 (south)  1 000 × 501 mm  area = 501 000 mm²
//       501 000 > 500 000 → DEDUCTED by all
//
//   a3  window ext-1 (east)    500 × 500 mm   area = 250 000 mm²
//       250 000 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       250 000 NOT > 250 000 → NOT deducted by BESMM4
//       (never deducted — boundary trap for BESMM4)
//
//   a4  window ext-1 (east)    501 × 500 mm   area = 250 500 mm²
//       250 500 NOT > 500 000 → NOT deducted by NRM2 / SMM7
//       250 500     > 250 000 → DEDUCTED by BESMM4
//
//   b1  window ext-2 (north)   800 × 800 mm   area = 640 000 mm²  (all deduct)
//   b2  window ext-2 (north)   300 × 600 mm   area = 180 000 mm²  (never deduct)
//   c1  window ext-3 (west)  1 200 × 1 200 mm area = 1 440 000 mm²  (all deduct)
//   d1  door   ext-3 (west)    900 × 2 100 mm area = 1 890 000 mm²  (all deduct)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth     2(7 000 + 5 000) = 24 000 mm
//   Centre-line girth  2(7 000−300 + 5 000−300) = 2(6 700 + 4 700) = 22 800 mm
//   Room perimeter     2(6 400 + 4 400) = 21 600 mm
//   Room area          6 400 × 4 400 = 28 160 000 mm²
//
//   NRM2/SMM7 deduct: a2, b1, c1, d1
//   BESMM4 deduct:    a1, a2, a4, b1, c1, d1  (adds a1 and a4 vs NRM2)
//
//   WALL.BLOCK.EXT NRM2  22 800×2 400 − (501 000+640 000+1 440 000+1 890 000)
//                      = 54 720 000 − 4 471 000 = 50 249 000 mm² = 50.25 m²
//   WALL.BLOCK.EXT BESMM4  54 720 000 − (500 000+501 000+250 500+640 000+1 440 000+1 890 000)
//                        = 54 720 000 − 5 221 500 = 49 498 500 mm² = 49.50 m²
//
//   RENDER.EXT NRM2    24 000×2 400 − 4 471 000 = 53 129 000 mm² = 53.13 m²
//   RENDER.EXT BESMM4  57 600 000 − 5 221 500 = 52 378 500 mm² = 52.38 m²
//
//   PLASTER.INT base = 21 600 × 2 400 = 51 840 000 mm²
//
//   NRM2 deductions (threshold 1 000 000 mm² per §28 Note 3):
//     a2 (501 000) NOT > 1 000 000 → NOT deducted
//     b1 (640 000) NOT > 1 000 000 → NOT deducted
//     c1 (1 200×1 200): 1 440 000 − (2×1 200+1 200)×300 = 360 000
//     d1 (900×2 100):  1 890 000 − (2×2 100+900)×300  = 360 000
//     NRM2 total net = 720 000 mm²
//   PLASTER.INT NRM2 = 51 840 000 − 720 000 = 51 120 000 mm² = 51.12 m²
//
//   SMM7 deductions (threshold 500 000 mm²):
//     a2 (1 000×501): 501 000 − (2×501+1 000)×300 = −99 600 (adds!)
//     b1 (800×800):   640 000 − (2×800+800)×300  = −80 000 (adds!)
//     c1 (1 200×1 200): net = 360 000
//     d1 (900×2 100):  net = 360 000
//     SMM7 total net = 540 400 mm²
//   PLASTER.INT SMM7 = 51 840 000 − 540 400 = 51 299 600 mm² = 51.30 m²
//
//   BESMM4 also a1, a4 (reveals > area → net negative):
//     a1 (1 000×500): 500 000 − (2×500+1 000)×300 = 500 000−600 000 = −100 000 (adds!)
//     a4 (501×500):   250 500 − (2×500+501)×300  = 250 500−450 300 = −199 800 (adds!)
//     BESMM4 total net = 540 400 − 100 000 − 199 800 = 240 600 mm²
//   PLASTER.INT BESMM4 = 51 840 000 − 240 600 = 51 599 400 mm² = 51.60 m²
//   (NOTE: more openings deducted → LARGER plaster because extra reveals > extra openings)
//
//   LINTEL NRM2:   a2, b1, c1, d1 all > 500 000 → 4 nr
//   LINTEL BESMM4: also a1(500 000>250 000), a4(250 500>250 000) → 6 nr
//   LINTEL SMM7:   a2=1 300, b1=1 100, c1=1 500, d1=1 200 → total = 5 100 mm = 5.10 m
//
//   SCREED = 28 160 000 mm² = 28.16 m²
//
//   SKIRTING NRM2/BESMM4: 21 600 − d1(900)×1 = 20 700 mm = 20.70 m
//   SKIRTING SMM7: 21 600 mm = 21.60 m
//
//   EXCAV/CONC: 22 800 × 600 × 600 = 8 208 000 000 mm³ = 8.21 m³
// ─────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 7000n, y: 0n    },
    { x: 7000n, y: 5000n },
    { x: 0n,    y: 5000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [],
  openings: [
    {
      id: 'a1',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1000n,
      heightMm: 500n,
      distanceFromStartMm: 1000n,
    },
    {
      id: 'a2',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1000n,
      heightMm: 501n,
      distanceFromStartMm: 3500n,
    },
    {
      id: 'a3',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 500n,
      heightMm: 500n,
      distanceFromStartMm: 1500n,
    },
    {
      id: 'a4',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 501n,
      heightMm: 500n,
      distanceFromStartMm: 3000n,
    },
    {
      id: 'b1',
      hostWallId: 'ext-2',
      type: 'window',
      widthMm: 800n,
      heightMm: 800n,
      distanceFromStartMm: 3000n,
    },
    {
      id: 'b2',
      hostWallId: 'ext-2',
      type: 'window',
      widthMm: 300n,
      heightMm: 600n,
      distanceFromStartMm: 5500n,
    },
    {
      id: 'c1',
      hostWallId: 'ext-3',
      type: 'window',
      widthMm: 1200n,
      heightMm: 1200n,
      distanceFromStartMm: 1200n,
    },
    {
      id: 'd1',
      hostWallId: 'ext-3',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 3200n,
    },
  ],
  rooms: [
    {
      id: 'room-1',
      outline: [
        { x: 300n,  y: 300n  },
        { x: 6700n, y: 300n  },
        { x: 6700n, y: 4700n },
        { x: 300n,  y: 4700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '50.25', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '53.13', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '51.12', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '4',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '28.16', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '20.70', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '50.25', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '53.13', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '51.30', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '5.10',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '28.16', sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '21.60', sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '49.50', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '52.38', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '51.60', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '6',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '28.16', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '20.70', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '8.21',  sourceRef: 'NRM2 Section 5' },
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
