// BigInt rounding utilities. No floats, Math.*, or parseFloat anywhere in this file.
import type { Rounding } from '../ruleset/schema.js';
import type { Unit } from '../types.js';

// Divisors to convert raw integer values to named units.
// All source values are integers: mm for linear, mm² for area, mm³ for volume.
function getDivisor(unit: Unit): bigint | undefined {
  if (unit === 'm') return 1_000n;
  if (unit === 'm2') return 1_000_000n;
  if (unit === 'm3') return 1_000_000_000n;
  return undefined;
}

// Round a/b half-up, returning the integer quotient.
// Precondition: a >= 0, b > 0.
export function halfUpWhole(a: bigint, b: bigint): bigint {
  const q = a / b;
  const r = a % b;
  return r * 2n >= b ? q + 1n : q;
}

// Round a/b half-up to 2 decimal places; returns result in hundredths.
// e.g. halfUp2dp(1235n, 1000n) → 124n (meaning "1.24").
// Precondition: a >= 0, b > 0.
export function halfUp2dp(a: bigint, b: bigint): bigint {
  const scaled = a * 100n;
  const q = scaled / b;
  const r = scaled % b;
  return r * 2n >= b ? q + 1n : q;
}

function formatHundredths(hundredths: bigint): string {
  const whole = hundredths / 100n;
  const frac = hundredths % 100n;
  return `${String(whole)}.${String(frac).padStart(2, '0')}`;
}

// Round a raw BigInt quantity to a formatted string per the ruleset rounding config.
// raw must be >= 0.
export function roundQuantity(raw: bigint, unit: Unit, rounding: Rounding): string {
  if (unit === 'nr' || unit === 'sum') {
    return String(raw);
  }

  const divisor = getDivisor(unit);
  if (divisor === undefined) {
    return String(raw);
  }

  if (rounding.mode === 'whole-half-up') {
    const result = halfUpWhole(raw, divisor);
    if (result === 0n && raw > 0n && rounding.minimumOneUnit) return '1';
    return String(result);
  }

  // 2dp-half-up
  const hundredths = halfUp2dp(raw, divisor);
  if (hundredths === 0n && raw > 0n && rounding.minimumOneUnit) return '1.00';
  return formatHundredths(hundredths);
}
