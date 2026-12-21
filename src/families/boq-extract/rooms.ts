import type { InternalWall, Room } from '../../types.js';

// Shared room-cell generator used by both the text parser and DXF parser.
// All coordinates are normalised (origin at 0,0) before calling.
export function buildRoomsFromWalls(
  widthMm: bigint,
  depthMm: bigint,
  extWallT: bigint,
  walls: InternalWall[],
): Room[] {
  const nsRanges: Array<{ lo: bigint; hi: bigint }> = [];
  const ewRanges: Array<{ lo: bigint; hi: bigint }> = [];

  for (const w of walls) {
    if (!w.segment) continue;
    const { startMm, endMm } = w.segment;
    if (startMm.x === endMm.x) {
      const half = w.thicknessMm / 2n;
      nsRanges.push({ lo: startMm.x - half, hi: startMm.x + half });
    } else if (startMm.y === endMm.y) {
      const half = w.thicknessMm / 2n;
      ewRanges.push({ lo: startMm.y - half, hi: startMm.y + half });
    }
  }

  const xBounds: bigint[] = [extWallT];
  for (const r of nsRanges) { xBounds.push(r.lo, r.hi); }
  xBounds.push(widthMm - extWallT);
  xBounds.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const yBounds: bigint[] = [extWallT];
  for (const r of ewRanges) { yBounds.push(r.lo, r.hi); }
  yBounds.push(depthMm - extWallT);
  yBounds.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const colLabels = 'abcdefghijklmnopqrstuvwxyz';
  let colIdx = 0;
  let rowIdx = 0;
  const rooms: Room[] = [];

  const xCols: Array<{ x1: bigint; x2: bigint; col: string }> = [];
  for (let i = 0; i + 1 < xBounds.length; i++) {
    const x1 = xBounds[i] as bigint;
    const x2 = xBounds[i + 1] as bigint;
    if (nsRanges.some(r => r.lo === x1 && r.hi === x2)) continue;
    xCols.push({ x1, x2, col: colLabels[colIdx++] ?? 'a' });
  }

  for (let j = 0; j + 1 < yBounds.length; j++) {
    const y1 = yBounds[j] as bigint;
    const y2 = yBounds[j + 1] as bigint;
    if (ewRanges.some(r => r.lo === y1 && r.hi === y2)) continue;
    for (const { x1, x2, col } of xCols) {
      rooms.push({
        id: `room-${col}${rowIdx}`,
        outline: [
          { x: x1, y: y1 }, { x: x2, y: y1 },
          { x: x2, y: y2 }, { x: x1, y: y2 },
        ],
      });
    }
    rowIdx++;
  }

  return rooms;
}
