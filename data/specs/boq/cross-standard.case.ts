// cross-standard-box — same building measured under qsrl-nrm2, qsrl-smm7, qsrl-besmm4
// to verify that every divergent rule produces a detectably different result.
//
// Building: 6000 × 4000 mm, t = 300 mm, h = 2400 mm, foundation 600 × 600 mm
// 1 room covering full interior.
//
// Openings (chosen to exercise every divergent param):
//   A  window  ext-0 (south)   700 × 500 mm   area =   350 000 mm²
//      350 000 ≤  500 000 mm² → NOT deducted by NRM2 or SMM7 (threshold 0.5 m²)
//      350 000 >  250 000 mm² → DEDUCTED by BESMM4 (threshold 0.25 m²)
//
//   B  window  ext-1 (east)  1600 × 1000 mm   area = 1 600 000 mm²
//      All three rulesets deduct (> 500 000 mm²)
//
//   C  door    ext-3 (west)   900 × 2100 mm   area = 1 890 000 mm²
//      All three rulesets deduct (> 500 000 mm²)
//      NRM2 / BESMM4: deduct from SKIRTING (deductDoors=true)
//      SMM7: does NOT deduct from SKIRTING (deductDoors absent)
//
// ── Dimension sheet ──────────────────────────────────────────────────────────
//   External girth          2(6000+4000)         = 20 000 mm
//   Centreline girth        20 000 − 4×300       = 18 800 mm
//   Internal girth          20 000 − 8×300       = 17 600 mm   (= room perimeter)
//
//                           NRM2            SMM7            BESMM4
//   deductions scope        B+C             B+C             A+B+C
//   deductions total (mm²)  3 490 000       3 490 000       3 840 000
//
//   WALL.BLOCK.EXT          41.63 m²        41.63 m²        41.28 m²
//   WALL.BLOCK.INT          0.00 m²         0.00 m²         0.00 m²
//   RENDER.EXT              44.51 m²        44.51 m²        44.16 m²
//   PLASTER.INT             41.36 m²        41.36 m²        41.52 m²
//   LINTEL                  2 nr            3.10 m          3 nr
//   SCREED                  18.36 m²        18.36 m²        18.36 m²
//   SKIRTING                16.70 m         17.60 m         16.70 m
//   EXCAV.TRENCH            6.77 m³         6.77 m³         6.77 m³
//   CONC.FOUND              6.77 m³         6.77 m³         6.77 m³
//
// Working for each cell that differs:
//
//   WALL.BLOCK.EXT  NRM2/SMM7: 18 800 × 2 400 − 1 600 000 − 1 890 000
//                  = 45 120 000 − 3 490 000 = 41 630 000 mm² = 41.63 m²
//
//   WALL.BLOCK.EXT  BESMM4:    18 800 × 2 400 − 350 000 − 1 600 000 − 1 890 000
//                  = 45 120 000 − 3 840 000 = 41 280 000 mm² = 41.28 m²
//
//   RENDER.EXT      NRM2/SMM7: 20 000 × 2 400 − 3 490 000 = 44 510 000 mm² = 44.51 m²
//   RENDER.EXT      BESMM4:    20 000 × 2 400 − 3 840 000 = 44 160 000 mm² = 44.16 m²
//
//   PLASTER.INT     reveals reduce net deductions; net(B) = 1 600 000 − (2×1000+1600)×300
//                  = 520 000 mm²; net(C) = 1 890 000 − (2×2100+900)×300 = 360 000 mm²
//   PLASTER.INT     NRM2/SMM7: 42 240 000 − 880 000 = 41 360 000 mm² = 41.36 m²
//   PLASTER.INT     BESMM4:    also deducts A; net(A) = 350 000 − 510 000 = −160 000 mm²
//                  (reveals > opening face in this narrow+thick-wall case)
//                  total net = −160 000 + 880 000 = 720 000 mm²
//                  42 240 000 − 720 000 = 41 520 000 mm² = 41.52 m²
//
//   LINTEL NRM2:    2 nr  (openings B and C qualify, A does not)
//   LINTEL SMM7:    B = 1600 + 2×150 = 1900 mm;  C = 900 + 2×150 = 1200 mm
//                   total = 3100 mm = 3.10 m
//   LINTEL BESMM4:  3 nr  (all three qualify under 0.25 m² threshold)
//
//   SKIRTING NRM2/BESMM4:  17 600 − 900 (door C) = 16 700 mm = 16.70 m
//   SKIRTING SMM7:          17 600 mm (no deduction) = 17.60 m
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
      id: 'A',
      hostWallId: 'ext-0',
      type: 'window',
      widthMm: 700n,
      heightMm: 500n,
      distanceFromStartMm: 2000n,
    },
    {
      id: 'B',
      hostWallId: 'ext-1',
      type: 'window',
      widthMm: 1600n,
      heightMm: 1000n,
      distanceFromStartMm: 1500n,
    },
    {
      id: 'C',
      hostWallId: 'ext-3',
      type: 'door',
      widthMm: 900n,
      heightMm: 2100n,
      distanceFromStartMm: 1200n,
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

export const expectedNrm2 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '41.63', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '44.51', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '41.36', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '2',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.36', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '16.70', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
};

export const expectedSmm7 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '41.63', sourceRef: 'SMM7 F20.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'SMM7 F20.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '44.51', sourceRef: 'SMM7 M20.1' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '41.36', sourceRef: 'SMM7 M60.1' },
  'LINTEL':         { unit: 'm'  as const, quantity: '3.10',  sourceRef: 'SMM7 F31.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.36', sourceRef: 'SMM7 M13.1' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '17.60', sourceRef: 'SMM7 L40.1' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 D20.1' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'SMM7 E10.1' },
};

export const expectedBesmm4 = {
  'WALL.BLOCK.EXT': { unit: 'm2' as const, quantity: '41.28', sourceRef: 'NRM2 Section 14.1' },
  'WALL.BLOCK.INT': { unit: 'm2' as const, quantity: '0.00',  sourceRef: 'NRM2 Section 14.1' },
  'RENDER.EXT':     { unit: 'm2' as const, quantity: '44.16', sourceRef: 'NRM2 Section 14.2' },
  'PLASTER.INT':    { unit: 'm2' as const, quantity: '41.52', sourceRef: 'NRM2 Section 28' },
  'LINTEL':         { unit: 'nr' as const, quantity: '3',     sourceRef: 'NRM2 Section 14.1' },
  'SCREED':         { unit: 'm2' as const, quantity: '18.36', sourceRef: 'NRM2 Section 28' },
  'SKIRTING':       { unit: 'm'  as const, quantity: '16.70', sourceRef: 'NRM2 Section 28' },
  'EXCAV.TRENCH':   { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
  'CONC.FOUND':     { unit: 'm3' as const, quantity: '6.77',  sourceRef: 'NRM2 Section 5' },
};

// Maps ruleset id → expected items (for generate-cases script and RL grader)
export const expected = {
  'qsrl-nrm2': expectedNrm2,
  'qsrl-smm7': expectedSmm7,
  'qsrl-besmm4': expectedBesmm4,
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
