// simple-office — single-floor rectangular office block.
// Exercises: GEA vs GIA wall deduction; NIA element exclusions;
//            IPMS 2 adds covered-terrace; IPMS 3 retains columns;
//            headroom threshold (CMP 1500 vs IPMS 1800).
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 10 000 × 8 000 mm rectangle, t = 200 mm
//   External area:   10 000 × 8 000 = 80 000 000 mm² = 80.00 m²
//   External perimeter: 2(10 000 + 8 000) = 36 000 mm
//   Wall area (centreline × t): (36 000 − 4×200)×200 = 35 200×200 = 7 040 000 mm²
//   Internal area: 80 000 000 − 7 040 000 = 72 960 000 mm² = 72.96 m²
//
// ── Elements ─────────────────────────────────────────────────────────────────
//   stair-core    3 000 × 2 000 = 6 000 000 mm² =  6.00 m²  (internal)
//   lift-shaft    1 500 × 1 500 = 2 250 000 mm² =  2.25 m²  (internal)
//   toilet-block  3 000 × 2 000 = 6 000 000 mm² =  6.00 m²  (internal)
//   column        300 × 300 × 4 =   360 000 mm² =  0.36 m²  (internal, 4 columns)
//   corridor      2 000 × 7 600 = 15 200 000 mm² = 15.20 m²  (internal)
//   covered-terrace 2 000 × 3 000 = 6 000 000 mm² =  6.00 m²  (external; IPMS incl, CMP excl)
//   low-headroom  1 500 × 2 000 = 3 000 000 mm² =  3.00 m²  headroomMm=1600
//                 1600 ≥ 1500 → NOT excluded by CMP (threshold 1500)
//                 1600 <  1800 → EXCLUDED by IPMS (threshold 1800)
//
// ── Dimension sheet ─────────────────────────────────────────────────────────
//                            CMP          IPMS
//   GEA / IPMS 1  =  80.00 m²       80.00 m²
//
//   GIA: int_area = 72.96; CMP no adds, no subtracts, headroom 1600≥1500 → NOT subtracted
//        GIA = 72.96 m²
//
//   IPMS 2: int_area = 72.96; add covered-terrace = +6.00; subtract 1600 headroom (-3.00)
//        IPMS 2 = 72.96 + 6.00 − 3.00 = 75.96 m²
//
//   NIA: int_area = 72.96; subtract stair-core(-6.00), lift(-2.25), toilet(-6.00),
//        column(-0.36), corridor(-15.20); headroom 1600≥1500 → NOT subtracted
//        NIA = 72.96 − 6.00 − 2.25 − 6.00 − 0.36 − 15.20 = 43.15 m²
//
//   IPMS 3: int_area = 72.96; add covered-terrace(+6.00); subtract 1600(-3.00);
//           stair-core(-6.00), lift(-2.25), toilet(-6.00), corridor(-15.20)
//           NO column deduction! (IPMS 3 retains columns)
//        IPMS 3 = 72.96 + 6.00 − 3.00 − 6.00 − 2.25 − 6.00 − 15.20 = 46.51 m²
//
// Traps:
//   • Applying CMP NIA rules to IPMS 3: would subtract column → 46.15 not 46.51
//   • Applying IPMS 2 rules to CMP GIA: would add covered-terrace → 78.96 not 72.96
//   • Using IPMS 1800mm headroom for CMP measures: would subtract 3.00 → GIA=69.96, NIA=40.15
//   • Using CMP 1500mm for IPMS: would not subtract the 1600mm area → IPMS 2=78.96, IPMS 3=49.51
// ──────────────────────────────────────────────────────────────────────────────

import type { AreaModel } from '../../../src/types.js';

export const model: AreaModel = {
  kind: 'area',
  floors: [
    {
      id: 'floor-1',
      externalOutline: [
        { x: 0n,       y: 0n      },
        { x: 10000n,   y: 0n      },
        { x: 10000n,   y: 8000n   },
        { x: 0n,       y: 8000n   },
      ],
      externalWallThicknessMm: 200n,
      elements: [
        { id: 'sc-1',   tag: 'stair-core',       areaMm2: 6000000n  },
        { id: 'li-1',   tag: 'lift-shaft',        areaMm2: 2250000n  },
        { id: 'tl-1',   tag: 'toilet-block',      areaMm2: 6000000n  },
        { id: 'col-1',  tag: 'column',            areaMm2:  360000n  },
        { id: 'cor-1',  tag: 'corridor',          areaMm2: 15200000n },
        { id: 'ct-1',   tag: 'covered-terrace',   areaMm2: 6000000n  },
        { id: 'lhr-1',  tag: 'internal-partition', areaMm2: 3000000n, headroomMm: 1600n },
      ],
    },
  ],
};

export const expectedCmp = {
  'GEA': { unit: 'm2' as const, quantity: '80.00', sourceRef: 'CMP Section 1' },
  'GIA': { unit: 'm2' as const, quantity: '72.96', sourceRef: 'CMP Section 2' },
  'NIA': { unit: 'm2' as const, quantity: '43.15', sourceRef: 'CMP Section 3' },
};

export const expectedIpms = {
  'IPMS1': { unit: 'm2' as const, quantity: '80.00', sourceRef: 'IPMS Section 2' },
  'IPMS2': { unit: 'm2' as const, quantity: '75.96', sourceRef: 'IPMS Section 3' },
  'IPMS3': { unit: 'm2' as const, quantity: '46.51', sourceRef: 'IPMS Section 4' },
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
