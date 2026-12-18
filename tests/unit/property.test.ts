import { describe, it } from 'vitest';
import * as fc from 'fast-check';
import {
  perimeterMm,
  areaMm2,
  centreLineGirthMm,
  translate,
  rotate90ccw,
} from '../../src/geometry/index.js';
import { halfUpWhole, halfUp2dp } from '../../src/arith/index.js';
import type { Point } from '../../src/types.js';

// ── Polygon constructors ──────────────────────────────────────────────────────

function rectangle(w: bigint, h: bigint): Point[] {
  return [{ x: 0n, y: 0n }, { x: w, y: 0n }, { x: w, y: h }, { x: 0n, y: h }];
}

// L-plan: rectangle w×h with a rectangular notch nw×nh removed from top-right corner.
// CCW winding. Precondition: 0 < nw < w and 0 < nh < h.
function lPlan(w: bigint, h: bigint, nw: bigint, nh: bigint): Point[] {
  return [
    { x: 0n, y: 0n },
    { x: w, y: 0n },
    { x: w, y: h - nh },
    { x: w - nw, y: h - nh },
    { x: w - nw, y: h },
    { x: 0n, y: h },
  ];
}

// U-plan: rectangle w×h with a rectangular notch nw×nh removed from top-centre.
// CCW winding. Precondition: 0 < nw < w, 0 < nh < h, margin = (w - nw) / 2 > 0.
function uPlan(w: bigint, h: bigint, nw: bigint, nh: bigint): Point[] | null {
  const margin = (w - nw) / 2n;
  if (margin <= 0n) return null;
  return [
    { x: 0n, y: 0n },
    { x: w, y: 0n },
    { x: w, y: h },
    { x: margin + nw, y: h },
    { x: margin + nw, y: h - nh },
    { x: margin, y: h - nh },
    { x: margin, y: h },
    { x: 0n, y: h },
  ];
}

const posBigInt = fc.bigInt({ min: 1000n, max: 50_000n });
const wallT = fc.bigInt({ min: 100n, max: 450n });

// ── Seed ─────────────────────────────────────────────────────────────────────

const SEED = 42;

// ── Property: centre-line girth = perimeter − 4t ─────────────────────────────

describe('property: centreLineGirthMm = perimeterMm − 4t', () => {
  it('holds for rectangles', () => {
    fc.assert(
      fc.property(posBigInt, posBigInt, wallT, (w, h, t) => {
        const poly = rectangle(w, h);
        return centreLineGirthMm(poly, t) === perimeterMm(poly) - 4n * t;
      }),
      { seed: SEED },
    );
  });

  it('holds for L-plans', () => {
    fc.assert(
      fc.property(posBigInt, posBigInt, posBigInt, posBigInt, wallT, (w, h, nw, nh, t) => {
        fc.pre(nw > 0n && nw < w && nh > 0n && nh < h);
        const poly = lPlan(w, h, nw, nh);
        return centreLineGirthMm(poly, t) === perimeterMm(poly) - 4n * t;
      }),
      { seed: SEED },
    );
  });

  it('holds for U-plans', () => {
    fc.assert(
      fc.property(posBigInt, posBigInt, posBigInt, posBigInt, wallT, (w, h, nw, nh, t) => {
        fc.pre(nw > 0n && nw < w - 2n && nh > 0n && nh < h);
        const poly = uPlan(w, h, nw, nh);
        fc.pre(poly !== null);
        return centreLineGirthMm(poly!, t) === perimeterMm(poly!) - 4n * t;
      }),
      { seed: SEED },
    );
  });
});

// ── Property: area invariant to translation ───────────────────────────────────

describe('property: areaMm2 invariant to translation', () => {
  const offset = fc.bigInt({ min: -100_000n, max: 100_000n });

  it('rectangle area unchanged by translation', () => {
    fc.assert(
      fc.property(posBigInt, posBigInt, offset, offset, (w, h, dx, dy) => {
        const poly = rectangle(w, h);
        return areaMm2(translate(poly, dx, dy)) === areaMm2(poly);
      }),
      { seed: SEED },
    );
  });

  it('L-plan area unchanged by translation', () => {
    fc.assert(
      fc.property(posBigInt, posBigInt, posBigInt, posBigInt, offset, offset,
        (w, h, nw, nh, dx, dy) => {
          fc.pre(nw > 0n && nw < w && nh > 0n && nh < h);
          const poly = lPlan(w, h, nw, nh);
          return areaMm2(translate(poly, dx, dy)) === areaMm2(poly);
        }),
      { seed: SEED },
    );
  });
});

// ── Property: area invariant to 90° rotation ──────────────────────────────────

describe('property: areaMm2 invariant to 90° rotation', () => {
  it('rectangle area unchanged by 90° rotation', () => {
    fc.assert(
      fc.property(posBigInt, posBigInt, (w, h) => {
        const poly = rectangle(w, h);
        return areaMm2(rotate90ccw(poly)) === areaMm2(poly);
      }),
      { seed: SEED },
    );
  });

  it('L-plan area unchanged by 90° rotation', () => {
    fc.assert(
      fc.property(posBigInt, posBigInt, posBigInt, posBigInt, (w, h, nw, nh) => {
        fc.pre(nw > 0n && nw < w && nh > 0n && nh < h);
        const poly = lPlan(w, h, nw, nh);
        return areaMm2(rotate90ccw(poly)) === areaMm2(poly);
      }),
      { seed: SEED },
    );
  });
});

// ── Property: rounding is monotonic ───────────────────────────────────────────

describe('property: halfUpWhole is monotonic', () => {
  const nonNeg = fc.bigInt({ min: 0n, max: 10_000_000n });
  const divisor = fc.oneof(
    fc.constant(1_000n),
    fc.constant(1_000_000n),
    fc.constant(1_000_000_000n),
  );

  it('halfUpWhole(a, d) ≤ halfUpWhole(b, d) when a ≤ b', () => {
    fc.assert(
      fc.property(nonNeg, nonNeg, divisor, (a, b, d) => {
        const lo = a <= b ? a : b;
        const hi = a <= b ? b : a;
        return halfUpWhole(lo, d) <= halfUpWhole(hi, d);
      }),
      { seed: SEED },
    );
  });
});

describe('property: halfUp2dp is monotonic', () => {
  const nonNeg = fc.bigInt({ min: 0n, max: 10_000_000n });
  const divisor = fc.oneof(
    fc.constant(1_000n),
    fc.constant(1_000_000n),
    fc.constant(1_000_000_000n),
  );

  it('halfUp2dp(a, d) ≤ halfUp2dp(b, d) when a ≤ b', () => {
    fc.assert(
      fc.property(nonNeg, nonNeg, divisor, (a, b, d) => {
        const lo = a <= b ? a : b;
        const hi = a <= b ? b : a;
        return halfUp2dp(lo, d) <= halfUp2dp(hi, d);
      }),
      { seed: SEED },
    );
  });
});
