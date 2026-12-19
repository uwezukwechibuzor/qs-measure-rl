// full-elemental — 7-element plan across 4 groups; exercises correct oncost order,
// correct OHP base and correct RISK base (the three main RL traps).
//
// ── Building ─────────────────────────────────────────────────────────────────
//   GIFA = 450.00 m²  (gifaMm2 = 450 000 000 mm²)
//
// ── Elements ─────────────────────────────────────────────────────────────────
//   1.1  Substructure       450.00 m²  @ £180.00/m²  (18 000 p/m²)
//        total = 450 × 18 000 = 8 100 000 p
//
//   2.1  Frame              450.00 m²  @ £120.00/m²  (12 000 p/m²)
//        total = 450 × 12 000 = 5 400 000 p
//
//   2.3  Roof               450.00 m²  @  £80.00/m²  ( 8 000 p/m²)
//        total = 450 × 8 000 = 3 600 000 p
//
//   2.5  External walls     480.00 m²  @  £75.00/m²  ( 7 500 p/m²)
//        total = 480 × 7 500 = 3 600 000 p
//
//   2.7  Internal walls     350.00 m²  @  £40.00/m²  ( 4 000 p/m²)
//        total = 350 × 4 000 = 1 400 000 p
//
//   3.2  Floor finishes     450.00 m²  @  £35.00/m²  ( 3 500 p/m²)
//        total = 450 × 3 500 = 1 575 000 p
//
//   5.8  Electrical         450.00 m²  @  £60.00/m²  ( 6 000 p/m²)
//        total = 450 × 6 000 = 2 700 000 p
//
//   WORKS.SUBTOTAL = 8 100 000 + 5 400 000 + 3 600 000 + 3 600 000
//                  + 1 400 000 + 1 575 000 + 2 700 000 = 26 375 000 p
//
// ── Oncosts (qsrl-nrm1 basisPoints — all draft) ──────────────────────────────
//
//   PRELIMS (1250 bp, appliesTo: [WORKS.SUBTOTAL])
//     base   = 26 375 000
//     amount = halfUp(26 375 000 × 1250 / 10 000)
//            = halfUp(32 968 750 000 / 10 000)
//            = halfUp(3 296 875) = 3 296 875 p
//
//   OHP (600 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS])
//     base   = 26 375 000 + 3 296 875 = 29 671 875
//     amount = halfUp(29 671 875 × 600 / 10 000)
//            = halfUp(17 803 125 000 / 10 000)
//            = halfUp(1 780 312.5) = 1 780 313 p
//     ⚠ Trap: OHP on WORKS.SUBTOTAL alone → 1 582 500 p (wrong; misses PRELIMS in base)
//
//   FEES (1250 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS, OHP])
//     base   = 26 375 000 + 3 296 875 + 1 780 313 = 31 452 188
//     amount = halfUp(31 452 188 × 1250 / 10 000)
//            = halfUp(39 315 235 000 / 10 000)
//            = halfUp(3 931 523.5) = 3 931 524 p
//
//   OTHER.DEV (200 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS, OHP])
//     base   = 31 452 188  (same as FEES)
//     amount = halfUp(31 452 188 × 200 / 10 000)
//            = halfUp(6 290 437 600 / 10 000)
//            = halfUp(629 043.76) = 629 044 p
//
//   RISK (750 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS, OHP, FEES, OTHER.DEV])
//     base   = 26 375 000 + 3 296 875 + 1 780 313 + 3 931 524 + 629 044 = 36 012 756
//     amount = halfUp(36 012 756 × 750 / 10 000)
//            = halfUp(27 009 567 000 / 10 000)
//            = halfUp(2 700 956.7) = 2 700 957 p
//     ⚠ Trap: RISK on WORKS.COST only (before fees) → 2 358 914 p (wrong; fees not in base)
//
//   INFLATION (300 bp, appliesTo: [..., RISK])
//     base   = 36 012 756 + 2 700 957 = 38 713 713
//     amount = halfUp(38 713 713 × 300 / 10 000)
//            = halfUp(11 614 113 900 / 10 000)
//            = halfUp(1 161 411.39) = 1 161 411 p
//
// ── Totals ───────────────────────────────────────────────────────────────────
//   oncostSum = 3 296 875 + 1 780 313 + 3 931 524 + 629 044 + 2 700 957 + 1 161 411
//             = 13 500 124 p
//   COST.EX.INFLATION = 26 375 000 + 13 500 124 − 1 161 411 = 38 713 713 p
//   COST.TOTAL = 26 375 000 + 13 500 124 = 39 875 124 p
//
//   COST.PER.M2 = halfUp(39 875 124 × 1 000 000 / 450 000 000)
//               = halfUp(39 875 124 / 450)
//               = halfUp(88 611.386...) = 88 611 p/m²  (= £886.11/m²)
// ──────────────────────────────────────────────────────────────────────────────

import type { CostPlanInput } from '../../../src/types.js';

export const model: CostPlanInput = {
  kind: 'costplan',
  gifaMm2: 450_000_000n,
  elements: [
    { code: '1.1', quantity: '450.00', unit: 'm2', ratePence: 18000n },
    { code: '2.1', quantity: '450.00', unit: 'm2', ratePence: 12000n },
    { code: '2.3', quantity: '450.00', unit: 'm2', ratePence:  8000n },
    { code: '2.5', quantity: '480.00', unit: 'm2', ratePence:  7500n },
    { code: '2.7', quantity: '350.00', unit: 'm2', ratePence:  4000n },
    { code: '3.2', quantity: '450.00', unit: 'm2', ratePence:  3500n },
    { code: '5.8', quantity: '450.00', unit: 'm2', ratePence:  6000n },
  ],
};

export const expected = {
  'qsrl-nrm1': {
    '1.1':              { unit: 'sum' as const, quantity: '8100000',  sourceRef: 'NRM1 Section 2.1 (Group 1, element 1.1)' },
    '2.1':              { unit: 'sum' as const, quantity: '5400000',  sourceRef: 'NRM1 Section 2.1 (Group 2, element 2.1 — Frame)' },
    '2.3':              { unit: 'sum' as const, quantity: '3600000',  sourceRef: 'NRM1 Section 2.1 (Group 2, element 2.3 — Roof)' },
    '2.5':              { unit: 'sum' as const, quantity: '3600000',  sourceRef: 'NRM1 Section 2.1 (Group 2, element 2.5 — External walls)' },
    '2.7':              { unit: 'sum' as const, quantity: '1400000',  sourceRef: 'NRM1 Section 2.1 (Group 2, element 2.7 — Internal walls and partitions)' },
    '3.2':              { unit: 'sum' as const, quantity: '1575000',  sourceRef: 'NRM1 Section 2.1 (Group 3, element 3.2 — Floor finishes)' },
    '5.8':              { unit: 'sum' as const, quantity: '2700000',  sourceRef: 'NRM1 Section 2.1 (Group 5, element 5.8 — Electrical installations)' },
    'WORKS.SUBTOTAL':   { unit: 'sum' as const, quantity: '26375000', sourceRef: 'NRM1 Section 2.1' },
    'PRELIMS':          { unit: 'sum' as const, quantity: '3296875',  sourceRef: 'NRM1 Section 2.2.1' },
    'OHP':              { unit: 'sum' as const, quantity: '1780313',  sourceRef: 'NRM1 Section 2.2.2' },
    'FEES':             { unit: 'sum' as const, quantity: '3931524',  sourceRef: 'NRM1 Section 2.3' },
    'OTHER.DEV':        { unit: 'sum' as const, quantity: '629044',   sourceRef: 'NRM1 Section 2.4' },
    'RISK':             { unit: 'sum' as const, quantity: '2700957',  sourceRef: 'NRM1 Section 2.5' },
    'INFLATION':        { unit: 'sum' as const, quantity: '1161411',  sourceRef: 'NRM1 Section 2.6' },
    'COST.EX.INFLATION':{ unit: 'sum' as const, quantity: '38713713', sourceRef: 'NRM1 Section 2.6' },
    'COST.TOTAL':       { unit: 'sum' as const, quantity: '39875124', sourceRef: 'NRM1 Section 2.7' },
    'COST.PER.M2':      { unit: 'sum' as const, quantity: '88611',    sourceRef: 'NRM1 Section 1.3' },
  },
};

export const meta = {
  measuredBy: 'hand calculation — dimension sheet in this file',
  checkedBy: null as string | null,
  provisional: true,
};
