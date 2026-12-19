// multifloor-core — 3-floor office with a stair/lift core present on all floors.
// Exercises: floor aggregation; core present on every floor; terrace only on roof level.
//
// ── Building ─────────────────────────────────────────────────────────────────
//   Each floor: 8 000 × 6 000 mm, t = 250 mm
//   External area per floor: 8 000 × 6 000 = 48 000 000 mm²
//   Perimeter per floor: 2(8 000 + 6 000) = 28 000 mm
//   Wall area per floor: (28 000 − 4×250)×250 = 27 000×250 = 6 750 000 mm²
//   Internal area per floor: 48 000 000 − 6 750 000 = 41 250 000 mm²
//
//   GEA = 3 × 48 000 000 = 144 000 000 mm² = 144.00 m²
//   Internal total = 3 × 41 250 000 = 123 750 000 mm²
//
// ── Elements per floor ───────────────────────────────────────────────────────
//   Floor 1 (ground):
//     stair-core:   2 000 × 2 000 = 4 000 000 mm² = 4.00 m²
//     lift-shaft:   1 200 × 1 200 = 1 440 000 mm² = 1.44 m²
//     entrance-hall: 2 000 × 3 000 = 6 000 000 mm² = 6.00 m²
//     plant-room:   3 000 × 2 000 = 6 000 000 mm² = 6.00 m²
//     column × 2:   300 × 300 × 2 =   180 000 mm² = 0.18 m²
//
//   Floor 2 (upper):
//     stair-core:   4 000 000 mm² = 4.00 m²
//     lift-shaft:   1 440 000 mm² = 1.44 m²
//     toilet-block: 2 000 × 2 000 = 4 000 000 mm² = 4.00 m²
//     column × 2:                     180 000 mm² = 0.18 m²
//
//   Floor 3 (top):
//     stair-core:   4 000 000 mm² = 4.00 m²
//     lift-shaft:   1 440 000 mm² = 1.44 m²
//     column × 2:                     180 000 mm² = 0.18 m²
//     covered-terrace: 3 000 × 2 000 = 6 000 000 mm² = 6.00 m² (IPMS incl; CMP excl)
//
// ── Dimension sheet ─────────────────────────────────────────────────────────
//   GEA = 144.00 m²
//   IPMS 1 = 144.00 m²
//
//   GIA = 123.75 m²  (internal total; no headroom elements; no external adds for CMP)
//
//   IPMS 2 = 123.75 + 6.00 (covered-terrace floor 3) = 129.75 m²
//
//   NIA subtractions (CMP):
//     all stair-cores: 3 × 4.00 = 12.00 m²
//     all lift-shafts: 3 × 1.44 =  4.32 m²
//     entrance-hall:                6.00 m²
//     plant-room:                   6.00 m²
//     toilet-block:                 4.00 m²
//     column × 6:    6 × 0.18 =    1.08 m² (wait: 2 per floor × 3 floors × 180000mm²)
//     total subtractions: 12.00+4.32+6.00+6.00+4.00+1.08 = 33.40 m²
//     column areaMm2 per floor = 180000 mm² = 0.18 m²; ×3 floors = 0.54 m²
//     Recount: columns: fl1=0.18, fl2=0.18, fl3=0.18; total=0.54 m²
//     total subtractions: 12.00+4.32+6.00+6.00+4.00+0.54 = 32.86 m²
//     NIA = 123.75 − 32.86 = 90.89 m²
//
//   IPMS 3 subtractions (structural+service+common, NO column):
//     all stair-cores: 12.00 m²
//     all lift-shafts:  4.32 m²
//     entrance-hall:    6.00 m²
//     plant-room:       6.00 m²
//     toilet-block:     4.00 m²
//     total: 32.32 m²
//     IPMS 3 = 123.75 + 6.00 (covered-terrace) − 32.32 = 97.43 m²
// ──────────────────────────────────────────────────────────────────────────────

import type { AreaModel } from '../../../src/types.js';

export const model: AreaModel = {
  kind: 'area',
  floors: [
    {
      id: 'floor-1',
      externalOutline: [
        { x: 0n,    y: 0n    },
        { x: 8000n, y: 0n    },
        { x: 8000n, y: 6000n },
        { x: 0n,    y: 6000n },
      ],
      externalWallThicknessMm: 250n,
      elements: [
        { id: 'sc-1',  tag: 'stair-core',    areaMm2: 4000000n },
        { id: 'li-1',  tag: 'lift-shaft',    areaMm2: 1440000n },
        { id: 'eh-1',  tag: 'entrance-hall', areaMm2: 6000000n },
        { id: 'pr-1',  tag: 'plant-room',    areaMm2: 6000000n },
        { id: 'col-1', tag: 'column',        areaMm2:  180000n },
      ],
    },
    {
      id: 'floor-2',
      externalOutline: [
        { x: 0n,    y: 0n    },
        { x: 8000n, y: 0n    },
        { x: 8000n, y: 6000n },
        { x: 0n,    y: 6000n },
      ],
      externalWallThicknessMm: 250n,
      elements: [
        { id: 'sc-2',  tag: 'stair-core',    areaMm2: 4000000n },
        { id: 'li-2',  tag: 'lift-shaft',    areaMm2: 1440000n },
        { id: 'tl-2',  tag: 'toilet-block',  areaMm2: 4000000n },
        { id: 'col-2', tag: 'column',        areaMm2:  180000n },
      ],
    },
    {
      id: 'floor-3',
      externalOutline: [
        { x: 0n,    y: 0n    },
        { x: 8000n, y: 0n    },
        { x: 8000n, y: 6000n },
        { x: 0n,    y: 6000n },
      ],
      externalWallThicknessMm: 250n,
      elements: [
        { id: 'sc-3',  tag: 'stair-core',       areaMm2: 4000000n },
        { id: 'li-3',  tag: 'lift-shaft',        areaMm2: 1440000n },
        { id: 'col-3', tag: 'column',            areaMm2:  180000n },
        { id: 'ct-3',  tag: 'covered-terrace',   areaMm2: 6000000n },
      ],
    },
  ],
};

export const expectedCmp = {
  'GEA': { unit: 'm2' as const, quantity: '144.00', sourceRef: 'CMP Section 1' },
  'GIA': { unit: 'm2' as const, quantity: '123.75', sourceRef: 'CMP Section 2' },
  'NIA': { unit: 'm2' as const, quantity:  '90.89', sourceRef: 'CMP Section 3' },
};

export const expectedIpms = {
  'IPMS1': { unit: 'm2' as const, quantity: '144.00', sourceRef: 'IPMS Section 2' },
  'IPMS2': { unit: 'm2' as const, quantity: '129.75', sourceRef: 'IPMS Section 3' },
  'IPMS3': { unit: 'm2' as const, quantity:  '97.43', sourceRef: 'IPMS Section 4' },
};

export const expected = {
  'qsrl-cmp':  expectedCmp,
  'qsrl-ipms': expectedIpms,
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
