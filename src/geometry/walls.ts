// Wall segment geometry: orientation, length, junction detection, clear lengths.
// No floats, Math.*, or parseFloat.
import type { Point } from '../types.js';
import { MeasureError } from '../errors.js';

export type WallOrientation = 'h' | 'v';

// A wall represented by its centre-line segment and thickness.
export interface WallSegment {
  id: string;
  startMm: Point;
  endMm: Point;
  thicknessMm: bigint;
}

export function wallOrientation(w: WallSegment): WallOrientation {
  if (w.startMm.y === w.endMm.y) return 'h';
  if (w.startMm.x === w.endMm.x) return 'v';
  throw new MeasureError('NON_RECTILINEAR', `Wall '${w.id}' is not axis-aligned`);
}

export function wallLengthMm(w: WallSegment): bigint {
  const dx = w.endMm.x - w.startMm.x;
  const dy = w.endMm.y - w.startMm.y;
  return (dx < 0n ? -dx : dx) + (dy < 0n ? -dy : dy);
}

// Position of an intersection point along a wall, as a fraction of its length end.
export type JunctionEnd = 'start' | 'end' | 'mid';

export interface Junction {
  wallId: string;       // the wall whose endpoint is involved
  otherWallId: string;  // the wall it meets
  selfEnd: JunctionEnd; // 'start' | 'end' | 'mid' — which position on wallId
  otherEnd: JunctionEnd; // position on otherWallId where the junction occurs
}

function between(val: bigint, a: bigint, b: bigint): boolean {
  const lo = a <= b ? a : b;
  const hi = a <= b ? b : a;
  return val >= lo && val <= hi;
}

function endOf(val: bigint, start: bigint, end: bigint): JunctionEnd {
  if (val === start) return 'start';
  if (val === end) return 'end';
  return 'mid';
}

// Find all T- and L-junctions between axis-aligned wall segments.
// Two walls can intersect only if one is horizontal and the other is vertical.
// Only junctions where the intersection point is at an endpoint of at least one wall are recorded.
export function findJunctions(walls: WallSegment[]): Junction[] {
  const junctions: Junction[] = [];

  for (let i = 0; i < walls.length; i++) {
    for (let j = i + 1; j < walls.length; j++) {
      const a = walls[i]!;
      const b = walls[j]!;

      let hWall: WallSegment;
      let vWall: WallSegment;
      try {
        const aOri = wallOrientation(a);
        const bOri = wallOrientation(b);
        if (aOri === bOri) continue;
        if (aOri === 'h') { hWall = a; vWall = b; }
        else { hWall = b; vWall = a; }
      } catch { continue; }

      // h-wall at y = hY, x spanning [hX1, hX2]
      // v-wall at x = vX, y spanning [vY1, vY2]
      const hY = hWall.startMm.y;
      const vX = vWall.startMm.x;

      if (!between(vX, hWall.startMm.x, hWall.endMm.x)) continue;
      if (!between(hY, vWall.startMm.y, vWall.endMm.y)) continue;

      const hPos = endOf(vX, hWall.startMm.x, hWall.endMm.x);
      const vPos = endOf(hY, vWall.startMm.y, vWall.endMm.y);

      if (hPos !== 'mid') {
        junctions.push({ wallId: hWall.id, otherWallId: vWall.id, selfEnd: hPos, otherEnd: vPos });
      }
      if (vPos !== 'mid') {
        junctions.push({ wallId: vWall.id, otherWallId: hWall.id, selfEnd: vPos, otherEnd: hPos });
      }
    }
  }

  return junctions;
}

// Return the clear length of a wall: centreline length minus half the thickness
// of each wall it butts into at its start or end.
export function clearLengthMm(wall: WallSegment, walls: WallSegment[], junctions: Junction[]): bigint {
  const wallById = new Map(walls.map(w => [w.id, w]));
  const mine = junctions.filter(j => j.wallId === wall.id && j.selfEnd !== 'mid');
  let deduction = 0n;
  for (const j of mine) {
    const other = wallById.get(j.otherWallId);
    if (other === undefined) continue;
    deduction += other.thicknessMm / 2n;
  }
  return wallLengthMm(wall) - deduction;
}
