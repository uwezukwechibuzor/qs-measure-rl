// Pure polygon geometry. All inputs in integer mm; outputs in mm or mm².
// No floats, Math.*, or parseFloat.
import type { Point } from '../types.js';

// Perimeter in mm (sum of all edge lengths).
export function perimeterMm(polygon: Point[]): bigint {
  let p = 0n;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const a = polygon[i]!;
    const b = polygon[(i + 1) % n]!;
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    p += dx < 0n ? -dx : dx;
    p += dy < 0n ? -dy : dy;
  }
  return p;
}

// Twice the signed area; positive for CCW winding.
export function signedArea2x(polygon: Point[]): bigint {
  let s = 0n;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const a = polygon[i]!;
    const b = polygon[(i + 1) % n]!;
    s += a.x * b.y - b.x * a.y;
  }
  return s;
}

// Area in mm². Exact for rectilinear polygons (shoelace always returns even 2× area).
export function areaMm2(polygon: Point[]): bigint {
  const s = signedArea2x(polygon);
  return (s < 0n ? -s : s) / 2n;
}

function cross(o: Point, a: Point, b: Point): bigint {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
}

// Count convex (left-turn) and re-entrant (right-turn) corners for a CCW polygon.
// For a simple rectilinear polygon, convex − reentrant is always 4.
export function cornerCounts(polygon: Point[]): { convex: number; reentrant: number } {
  let convex = 0;
  let reentrant = 0;
  const n = polygon.length;
  for (let i = 0; i < n; i++) {
    const prev = polygon[(i - 1 + n) % n]!;
    const curr = polygon[i]!;
    const next = polygon[(i + 1) % n]!;
    const cp = cross(prev, curr, next);
    if (cp > 0n) convex++;
    else if (cp < 0n) reentrant++;
  }
  return { convex, reentrant };
}

// Centre-line girth of external walls: external perimeter − 4 × wall thickness.
// Derivation: for any simple rectilinear polygon, convex − reentrant = 4;
// each convex corner subtracts exactly t from the centre-line path.
export function centreLineGirthMm(polygon: Point[], wallThicknessMm: bigint): bigint {
  return perimeterMm(polygon) - 4n * wallThicknessMm;
}

// Translate all vertices by (dx, dy).
export function translate(polygon: Point[], dx: bigint, dy: bigint): Point[] {
  return polygon.map(p => ({ x: p.x + dx, y: p.y + dy }));
}

// Rotate 90° counter-clockwise about the origin: (x, y) → (−y, x).
// Preserves CCW winding and area.
export function rotate90ccw(polygon: Point[]): Point[] {
  return polygon.map(p => ({ x: -p.y, y: p.x }));
}

// Internal face girth of external walls: external perimeter − 8 × wall thickness.
// At each of the 4 net-convex corners the path shortens by 2t (t on each axis);
// net convex = 4 for all simple rectilinear polygons → total reduction = 8t.
export function internalGirthMm(polygon: Point[], wallThicknessMm: bigint): bigint {
  return perimeterMm(polygon) - 8n * wallThicknessMm;
}
