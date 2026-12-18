// Opening placement in world coordinates and face resolution.
// No floats, Math.*, or parseFloat.
import type { Point } from '../types.js';
import { MeasureError } from '../errors.js';
import { wallOrientation, wallLengthMm } from './walls.js';
import type { WallSegment } from './walls.js';

export interface OpeningGeometry {
  id: string;
  hostWallId: string;
  widthMm: bigint;
  heightMm: bigint;
  distanceFromStartMm: bigint; // near edge, measured from wall start along the centreline
}

// Return the world-coordinate box of the opening along the wall centreline.
export function openingWorldBounds(
  opening: OpeningGeometry,
  wall: WallSegment,
): { nearMm: Point; farMm: Point } {
  const len = wallLengthMm(wall);
  const nearEdge = opening.distanceFromStartMm;
  const farEdge = nearEdge + opening.widthMm;

  if (nearEdge < 0n || farEdge > len) {
    throw new MeasureError(
      'OPENING_OUT_OF_HOST',
      `Opening '${opening.id}' (d=${nearEdge}mm + w=${opening.widthMm}mm) exceeds wall '${wall.id}' length ${len}mm`,
    );
  }

  const ori = wallOrientation(wall);
  const sx = wall.startMm.x;
  const sy = wall.startMm.y;

  if (ori === 'h') {
    const dir = wall.endMm.x >= sx ? 1n : -1n;
    return {
      nearMm: { x: sx + dir * nearEdge, y: sy },
      farMm: { x: sx + dir * farEdge, y: sy },
    };
  } else {
    const dir = wall.endMm.y >= sy ? 1n : -1n;
    return {
      nearMm: { x: sx, y: sy + dir * nearEdge },
      farMm: { x: sx, y: sy + dir * farEdge },
    };
  }
}

// Throw OPENINGS_OVERLAP if any two openings on the same wall overlap.
// openings must all share the same hostWallId.
export function validateOpeningsNoOverlap(openings: OpeningGeometry[], wallId: string): void {
  const wallOpenings = openings
    .filter(o => o.hostWallId === wallId)
    .slice()
    .sort((a, b) =>
      a.distanceFromStartMm < b.distanceFromStartMm ? -1 :
      a.distanceFromStartMm > b.distanceFromStartMm ? 1 : 0,
    );

  for (let i = 0; i < wallOpenings.length - 1; i++) {
    const a = wallOpenings[i]!;
    const b = wallOpenings[i + 1]!;
    if (a.distanceFromStartMm + a.widthMm > b.distanceFromStartMm) {
      throw new MeasureError(
        'OPENINGS_OVERLAP',
        `Openings '${a.id}' and '${b.id}' overlap on wall '${wallId}'`,
      );
    }
  }
}

// Return which room ids are on each face of an opening in a wall.
// wallRooms[0] is the room on the "left" when walking from start→end (interior side for CCW building).
// wallRooms[1] is the room on the "right" ('' for exterior).
export function openingFaces(wallRooms: readonly [string, string]): { face0: string; face1: string } {
  return { face0: wallRooms[0], face1: wallRooms[1] };
}
