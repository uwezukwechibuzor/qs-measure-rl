import type { Point } from '../types.js';
import { MeasureError } from '../errors.js';

// Twice the signed area of a polygon; positive means CCW winding.
function signedArea2x(polygon: Point[]): bigint {
  let s = 0n;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const a = polygon[i]!;
    const b = polygon[(i + 1) % n]!;
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}

// Throw MeasureError('NON_RECTILINEAR', …) if the polygon is not:
//   - at least 4 vertices, even count
//   - all edges axis-aligned (horizontal or vertical)
//   - no zero-length edges
//   - CCW winding (positive signed area)
export function validateRectilinear(polygon: Point[], label = 'polygon'): void {
  const n = polygon.length;
  if (n < 4) {
    throw new MeasureError('NON_RECTILINEAR', `${label} must have ≥ 4 vertices; got ${n}`);
  }
  if (n % 2 !== 0) {
    throw new MeasureError('NON_RECTILINEAR', `${label} must have an even vertex count; got ${n}`);
  }

  for (let i = 0; i < n; i++) {
    const a = polygon[i]!;
    const b = polygon[(i + 1) % n]!;
    if (a.x === b.x && a.y === b.y) {
      throw new MeasureError('NON_RECTILINEAR', `${label} edge ${i} has zero length`);
    }
    if (a.x !== b.x && a.y !== b.y) {
      throw new MeasureError('NON_RECTILINEAR', `${label} edge ${i} is diagonal (not axis-aligned)`);
    }
  }

  if (signedArea2x(polygon) <= 0n) {
    throw new MeasureError('NON_RECTILINEAR', `${label} must be CCW (signed area ≤ 0)`);
  }
}

export function isRectilinear(polygon: Point[]): boolean {
  try {
    validateRectilinear(polygon);
    return true;
  } catch {
    return false;
  }
}
