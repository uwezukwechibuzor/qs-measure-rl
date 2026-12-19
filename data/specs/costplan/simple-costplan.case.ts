// simple-costplan — 3-element plan; exercises all 6 oncosts in correct NRM1 order.
//
// ── Building ─────────────────────────────────────────────────────────────────
//   GIFA = 180.00 m²  (gifaMm2 = 180 000 000 mm²)
//
// ── Elements ─────────────────────────────────────────────────────────────────
//   1.1 Substructure    200.00 m²  @ £150.00/m²  (15 000 p/m²)
//       total = 200 × 15 000 = 3 000 000 p
//
//   2.5 External walls  350.00 m²  @  £80.00/m²  ( 8 000 p/m²)
//       total = 350 × 8 000 = 2 800 000 p
//
//   3.2 Floor finishes  180.00 m²  @  £50.00/m²  ( 5 000 p/m²)
//       total = 180 × 5 000 = 900 000 p
//
//   WORKS.SUBTOTAL = 3 000 000 + 2 800 000 + 900 000 = 6 700 000 p
//
// ── Oncosts (qsrl-nrm1 basisPoints — all draft) ──────────────────────────────
//
//   PRELIMS (1250 bp, appliesTo: [WORKS.SUBTOTAL])
//     base   = 6 700 000
//     amount = halfUp(6 700 000 × 1250 / 10 000)
//            = halfUp(8 375 000 000 / 10 000)
//            = halfUp(837 500) = 837 500 p
//
//   OHP (600 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS])
//     base   = 6 700 000 + 837 500 = 7 537 500
//     amount = halfUp(7 537 500 × 600 / 10 000)
//            = halfUp(4 522 500 000 / 10 000)
//            = halfUp(452 250) = 452 250 p
//
//   FEES (1250 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS, OHP])
//     base   = 6 700 000 + 837 500 + 452 250 = 7 989 750
//     amount = halfUp(7 989 750 × 1250 / 10 000)
//            = halfUp(9 987 187 500 / 10 000)
//            = halfUp(998 718.75) = 998 719 p
//
//   OTHER.DEV (200 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS, OHP])
//     base   = 7 989 750  (same as FEES base)
//     amount = halfUp(7 989 750 × 200 / 10 000)
//            = halfUp(1 597 950 000 / 10 000)
//            = halfUp(159 795) = 159 795 p
//
//   RISK (750 bp, appliesTo: [WORKS.SUBTOTAL, PRELIMS, OHP, FEES, OTHER.DEV])
//     base   = 6 700 000 + 837 500 + 452 250 + 998 719 + 159 795 = 9 148 264
//     amount = halfUp(9 148 264 × 750 / 10 000)
//            = halfUp(6 861 198 000 / 10 000)
//            = halfUp(686 119.8) = 686 120 p
//
//   INFLATION (300 bp, appliesTo: [..., RISK])
//     base   = 9 148 264 + 686 120 = 9 834 384
//     amount = halfUp(9 834 384 × 300 / 10 000)
//            = halfUp(2 950 315 200 / 10 000)
//            = halfUp(295 031.52) = 295 032 p
//
// ── Totals ───────────────────────────────────────────────────────────────────
//   COST.EX.INFLATION = 9 834 384
//   COST.TOTAL = 9 834 384 + 295 032 = 10 129 416 p
//
//   COST.PER.M2 = halfUp(10 129 416 × 1 000 000 / 180 000 000)
//               = halfUp(10 129 416 / 180)
//               = halfUp(56 274.533...) = 56 275 p/m²  (= £562.75/m²)
// ──────────────────────────────────────────────────────────────────────────────

import type { CostPlanInput } from '../../../src/types.js';

export const model: CostPlanInput = {
  kind: 'costplan',
  gifaMm2: 180_000_000n,
  elements: [
    { code: '1.1', quantity: '200.00', unit: 'm2', ratePence: 15000n },
    { code: '2.5', quantity: '350.00', unit: 'm2', ratePence:  8000n },
    { code: '3.2', quantity: '180.00', unit: 'm2', ratePence:  5000n },
  ],
};

export const expected = {
  'qsrl-nrm1': {
    '1.1':              { unit: 'sum' as const, quantity: '3000000',  sourceRef: 'NRM1 Section 2.1 (Group 1, element 1.1)' },
    '2.5':              { unit: 'sum' as const, quantity: '2800000',  sourceRef: 'NRM1 Section 2.1 (Group 2, element 2.5 — External walls)' },
    '3.2':              { unit: 'sum' as const, quantity: '900000',   sourceRef: 'NRM1 Section 2.1 (Group 3, element 3.2 — Floor finishes)' },
    'WORKS.SUBTOTAL':   { unit: 'sum' as const, quantity: '6700000',  sourceRef: 'NRM1 Section 2.1' },
    'PRELIMS':          { unit: 'sum' as const, quantity: '837500',   sourceRef: 'NRM1 Section 2.2.1' },
    'OHP':              { unit: 'sum' as const, quantity: '452250',   sourceRef: 'NRM1 Section 2.2.2' },
    'FEES':             { unit: 'sum' as const, quantity: '998719',   sourceRef: 'NRM1 Section 2.3' },
    'OTHER.DEV':        { unit: 'sum' as const, quantity: '159795',   sourceRef: 'NRM1 Section 2.4' },
    'RISK':             { unit: 'sum' as const, quantity: '686120',   sourceRef: 'NRM1 Section 2.5' },
    'INFLATION':        { unit: 'sum' as const, quantity: '295032',   sourceRef: 'NRM1 Section 2.6' },
    'COST.EX.INFLATION':{ unit: 'sum' as const, quantity: '9834384',  sourceRef: 'NRM1 Section 2.6' },
    'COST.TOTAL':       { unit: 'sum' as const, quantity: '10129416', sourceRef: 'NRM1 Section 2.7' },
    'COST.PER.M2':      { unit: 'sum' as const, quantity: '56275',    sourceRef: 'NRM1 Section 1.3' },
  },
};

export const meta = {
  measuredBy: 'hand calculation — dimension sheet in this file',
  checkedBy: null as string | null,
  provisional: true,
};
