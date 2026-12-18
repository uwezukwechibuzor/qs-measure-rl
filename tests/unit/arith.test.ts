import { describe, it, expect } from 'vitest';
import { halfUpWhole, halfUp2dp, roundQuantity } from '../../src/arith/index.js';
import type { Rounding } from '../../src/ruleset/schema.js';

const R_WHOLE: Rounding = { mode: 'whole-half-up', minimumOneUnit: false, scope: 'per-item' };
const R_2DP: Rounding = { mode: '2dp-half-up', minimumOneUnit: false, scope: 'per-item' };
const R_WHOLE_MIN1: Rounding = { mode: 'whole-half-up', minimumOneUnit: true, scope: 'per-item' };
const R_2DP_MIN1: Rounding = { mode: '2dp-half-up', minimumOneUnit: true, scope: 'per-item' };

// ── halfUpWhole ───────────────────────────────────────────────────────────────

describe('halfUpWhole', () => {
  it('rounds down below 0.5', () => expect(halfUpWhole(1499n, 1000n)).toBe(1n));
  it('rounds up at exactly 0.5', () => expect(halfUpWhole(1500n, 1000n)).toBe(2n));
  it('rounds up above 0.5', () => expect(halfUpWhole(1501n, 1000n)).toBe(2n));
  it('zero input returns zero', () => expect(halfUpWhole(0n, 1000n)).toBe(0n));
  it('exact multiple returns exact', () => expect(halfUpWhole(3000n, 1000n)).toBe(3n));
  it('handles huge values', () => expect(halfUpWhole(999_999_999_500n, 1000n)).toBe(999_999_999n + 1n));
  it('tiny non-zero rounds to zero', () => expect(halfUpWhole(499n, 1000n)).toBe(0n));
});

// ── halfUp2dp ─────────────────────────────────────────────────────────────────

describe('halfUp2dp', () => {
  it('rounds down below 0.005 boundary', () => expect(halfUp2dp(1234n, 1000n)).toBe(123n)); // 1.23
  it('rounds up at exactly 0.005', () => expect(halfUp2dp(1235n, 1000n)).toBe(124n));       // 1.24
  it('rounds up above 0.005', () => expect(halfUp2dp(1236n, 1000n)).toBe(124n));            // 1.24
  it('zero returns zero hundredths', () => expect(halfUp2dp(0n, 1000n)).toBe(0n));
  it('tiny non-zero below 0.005 returns 0', () => expect(halfUp2dp(4n, 1000n)).toBe(0n));
  it('exactly 0.005 (5mm → 0.005m) rounds up to 1', () => expect(halfUp2dp(5n, 1000n)).toBe(1n)); // "0.01"
  it('exactly 0.5 boundary for m2', () => {
    // 500_000 mm² = 0.5 m² → rounds up to 1.00 m²? No: 0.50 m² → "0.50"
    expect(halfUp2dp(500_000n, 1_000_000n)).toBe(50n); // "0.50"
  });
  it('1_234_567 mm² rounds to 2dp', () => {
    // 1.234567 m² → "1.23" (rounds down because .4567 < .5 at 2dp)
    expect(halfUp2dp(1_234_567n, 1_000_000n)).toBe(123n); // "1.23"
  });
  it('1_235_000 mm² rounds up at 2dp', () => {
    // 1.235 m² → "1.24"
    expect(halfUp2dp(1_235_000n, 1_000_000n)).toBe(124n); // "1.24"
  });
});

// ── roundQuantity ─────────────────────────────────────────────────────────────

describe('roundQuantity — whole-half-up', () => {
  it('formats 3000mm as "3"', () => expect(roundQuantity(3000n, 'm', R_WHOLE)).toBe('3'));
  it('formats 3500mm as "4" (half-up)', () => expect(roundQuantity(3500n, 'm', R_WHOLE)).toBe('4'));
  it('formats 0 as "0"', () => expect(roundQuantity(0n, 'm', R_WHOLE)).toBe('0'));
  it('tiny non-zero rounds to 0 (no min1)', () => expect(roundQuantity(499n, 'm', R_WHOLE)).toBe('0'));
  it('handles m2', () => expect(roundQuantity(2_500_000n, 'm2', R_WHOLE)).toBe('3'));
  it('handles m3', () => expect(roundQuantity(500_000_000n, 'm3', R_WHOLE)).toBe('1'));
});

describe('roundQuantity — 2dp-half-up', () => {
  it('formats 1234mm as "1.23"', () => expect(roundQuantity(1234n, 'm', R_2DP)).toBe('1.23'));
  it('formats 1235mm as "1.24"', () => expect(roundQuantity(1235n, 'm', R_2DP)).toBe('1.24'));
  it('formats 0 as "0.00"', () => expect(roundQuantity(0n, 'm', R_2DP)).toBe('0.00'));
  it('pads fractional part to 2 digits', () => expect(roundQuantity(1004n, 'm', R_2DP)).toBe('1.00'));
  it('formats large m2 value', () => expect(roundQuantity(1_234_567n, 'm2', R_2DP)).toBe('1.23'));
  it('10000mm → "10.00"', () => expect(roundQuantity(10_000n, 'm', R_2DP)).toBe('10.00'));
});

describe('roundQuantity — nr / sum', () => {
  it('nr returns raw count', () => expect(roundQuantity(7n, 'nr', R_2DP)).toBe('7'));
  it('sum returns raw', () => expect(roundQuantity(1n, 'sum', R_WHOLE)).toBe('1'));
});

describe('roundQuantity — minimumOneUnit', () => {
  it('whole-half-up: tiny non-zero becomes "1"', () =>
    expect(roundQuantity(499n, 'm', R_WHOLE_MIN1)).toBe('1'));
  it('whole-half-up: zero stays "0"', () =>
    expect(roundQuantity(0n, 'm', R_WHOLE_MIN1)).toBe('0'));
  it('2dp-half-up: very tiny non-zero (4mm) becomes "1.00"', () =>
    expect(roundQuantity(4n, 'm', R_2DP_MIN1)).toBe('1.00'));
  it('2dp-half-up: zero stays "0.00"', () =>
    expect(roundQuantity(0n, 'm', R_2DP_MIN1)).toBe('0.00'));
  it('2dp-half-up: 5mm rounds to "0.01" not minimum', () =>
    expect(roundQuantity(5n, 'm', R_2DP_MIN1)).toBe('0.01'));
});
