// adversarial-thresholds — openings at exactly, just above, and just below each ruleset's
// deduction threshold.
//
// Traps:
//   • Using ≥ instead of > for gt-threshold (or vice versa).
//   • Applying a different ruleset's threshold to the wrong standard.
//   • Forgetting that reveals are only computed for openings that ARE deducted.
//
// Building: 6000 × 4000 mm, t = 300 mm, h = 2400 mm.
// 1 room covering full interior.
//
// Openings (all external windows — no doors, so SKIRTING is unaffected):
//   AT        1000 × 500 mm  area = 500 000 mm²
//             500 000 NOT > 500 000 (NRM2 gt-threshold) → NOT deducted by NRM2 or SMM7
//             500 000     > 250 000 (BESMM4 gt-threshold) → DEDUCTED by BESMM4
//
//   ABOVE     1000 × 600 mm  area = 600 000 mm²
//             600 000 > 500 000 → DEDUCTED by all three rulesets
//
//   BETWEEN   600 × 500 mm  area = 300 000 mm²
//             300 000 NOT > 500 000 → NOT deducted by NRM2 or SMM7
//             300 000     > 250 000 → DEDUCTED by BESMM4
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth         20 000 mm; Centreline 18 800 mm; Internal 17 600 mm
//   Room perimeter         17 600 mm; Room area 18 360 000 mm² (5400×3400)
//
//                               NRM2            SMM7            BESMM4
//   WALL.BLOCK.EXT          44.52 m²        44.52 m²        43.72 m²
//   RENDER.EXT              47.40 m²        47.40 m²        46.60 m²
//   PLASTER.INT             42.24 m²        42.30 m²        42.58 m²
//   LINTEL                  1nr             1.30m           3nr
//   SCREED                  18.36 m²        18.36 m²        18.36 m²
//   SKIRTING                17.60 m         17.60 m         17.60 m
//
// Working:
//   WALL.BLOCK.EXT  NRM2/SMM7: 18 800×2 400 − 600 000 = 44 520 000 mm² = 44.52 m²
//   WALL.BLOCK.EXT  BESMM4:    18 800×2 400 − (500 000+600 000+300 000) = 43 720 000 mm² = 43.72 m²
//
//   RENDER.EXT      NRM2/SMM7: 20 000×2 400 − 600 000 = 47 400 000 mm² = 47.40 m²
//   RENDER.EXT      BESMM4:    20 000×2 400 − 1 400 000 = 46 600 000 mm² = 46.60 m²
//
//   PLASTER.INT NRM2 (threshold 1 000 000 mm² per §28 Note 3):
//     ABOVE (600 000) NOT > 1 000 000 → NOT deducted by NRM2
//     PLASTER.INT NRM2 = 42 240 000 mm² = 42.24 m²
//
//   PLASTER.INT SMM7 (threshold 500 000 mm²):
//     ABOVE net  = 600 000 − (2×600+1000)×300 = 600 000 − 660 000 = −60 000 mm²
//     Net negative: reveals > opening area (reveals ADD to plaster)
//     PLASTER.INT SMM7: 42 240 000 − (−60 000) = 42 300 000 mm² = 42.30 m²
//
//   PLASTER.INT BESMM4 (threshold 250 000 mm²):
//     AT net    = 500 000 − (2×500+1000)×300 = 500 000 − 600 000 = −100 000 mm²
//     BETWEEN net= 300 000 − (2×500+600)×300 = 300 000 − 480 000 = −180 000 mm²
//   PLASTER.INT BESMM4: 42 240 000 − (−60 000 − 100 000 − 180 000)
//                     = 42 240 000 + 340 000 = 42 580 000 mm² = 42.58 m²
//
//   LINTEL NRM2:  1 nr (ABOVE > 500 000)
//   LINTEL SMM7:  ABOVE: 1000+2×150 = 1300 mm = 1.30 m
//   LINTEL BESMM4: 3 nr (AT, ABOVE, BETWEEN all > 250 000)
// ──────────────────────────────────────────────────────────────────────────────

import type { BuildingModel } from '../../../src/types.js';

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 6000n, y: 0n    },
    { x: 6000n, y: 4000n },
    { x: 0n,    y: 4000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: [],
  openings: [
    {
      id: 'AT',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 1000n,
      heightMm: 500n,
      distanceFromStartMm: 1000n,
    },
    {
      id: 'ABOVE',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 1000n,
      heightMm: 600n,
      distanceFromStartMm: 1500n,
    },
    {
      id: 'BETWEEN',
      hostWallId: 'ext-2',
      type: 'window',
      widthMm: 600n,
      heightMm: 500n,
      distanceFromStartMm: 2000n,
    },
  ],
  rooms: [
    {
      id: 'room-1',
      outline: [
        { x: 300n, y: 300n  },
        { x: 5700n, y: 300n  },
        { x: 5700n, y: 3700n },
        { x: 300n, y: 3700n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
};

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '44.52', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '47.40', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '42.24', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '1',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.36', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '17.60', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '44.52', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '47.40', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '42.30', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '1.30',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.36', sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '17.60', sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '43.72', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '46.60', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '42.58', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '3',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.36', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '17.60', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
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
