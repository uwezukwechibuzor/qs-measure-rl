import type { BuildingModel, Opening, InternalWall, Room, Point } from '../../types.js';

function parseMm(s: string): bigint {
  return BigInt(s.replace(/[\s,]/g, ''));
}

interface ParsedWall {
  label: string;
  orientation: 'NS' | 'EW';
  centreMm: bigint;
  thicknessMm: bigint;
}

export function parseDrawingDescription(text: string): BuildingModel {
  // ── Envelope ────────────────────────────────────────────────────────────────

  const planM = text.match(/External plan:\s*([\d\s,]+)\s*×\s*([\d\s,]+)\s*mm/);
  if (!planM) throw new Error('Cannot parse External plan');
  const widthMm = parseMm(planM[1] as string);
  const depthMm = parseMm(planM[2] as string);

  const heightM = text.match(/Storey height:\s*([\d\s,]+)\s*mm/);
  if (!heightM) throw new Error('Cannot parse Storey height');
  const storeyHeightMm = parseMm(heightM[1] as string);

  const extTM = text.match(/External wall thickness:\s*([\d\s,]+)\s*mm/);
  if (!extTM) throw new Error('Cannot parse External wall thickness');
  const extWallT = parseMm(extTM[1] as string);

  // ── Foundation ───────────────────────────────────────────────────────────────

  const foundM = text.match(/depth\s+([\d\s,]+)\s*mm.*?trench width\s+([\d\s,]+)\s*mm/s);
  if (!foundM) throw new Error('Cannot parse Foundation');
  const foundDepth = parseMm(foundM[1] as string);
  const foundWidth = parseMm(foundM[2] as string);

  // ── Internal walls ───────────────────────────────────────────────────────────

  const wallRegex =
    /Wall (\w+):\s+(N-S|E-W),\s+centreline\s+[xy]\s*=\s*([\d\s,]+)\s*mm\s+from\s+\w+\s+face,\s+thickness\s+([\d\s,]+)\s*mm/g;
  const parsedWalls: ParsedWall[] = [];
  let wm: RegExpExecArray | null;
  while ((wm = wallRegex.exec(text)) !== null) {
    parsedWalls.push({
      label: (wm[1] as string).toUpperCase(),
      orientation: wm[2] === 'N-S' ? 'NS' : 'EW',
      centreMm: parseMm(wm[3] as string),
      thicknessMm: parseMm(wm[4] as string),
    });
  }

  // ── Build InternalWall objects ───────────────────────────────────────────────

  const internalWalls: InternalWall[] = parsedWalls.map(w => {
    let startMm: Point;
    let endMm: Point;
    if (w.orientation === 'NS') {
      startMm = { x: w.centreMm, y: extWallT };
      endMm   = { x: w.centreMm, y: depthMm - extWallT };
    } else {
      startMm = { x: extWallT,            y: w.centreMm };
      endMm   = { x: widthMm - extWallT,  y: w.centreMm };
    }
    return {
      id: `wall-${w.label.toLowerCase()}`,
      thicknessMm: w.thicknessMm,
      rooms: ['room-a0', 'room-b0'] as [string, string],
      segment: { startMm, endMm },
    };
  });

  // ── Build room outlines ──────────────────────────────────────────────────────

  // NS wall zones (x ranges to skip)
  const nsWallRanges = parsedWalls
    .filter(p => p.orientation === 'NS')
    .map(p => ({ lo: p.centreMm - p.thicknessMm / 2n, hi: p.centreMm + p.thicknessMm / 2n }));

  // EW wall zones (y ranges to skip)
  const ewWallRanges = parsedWalls
    .filter(p => p.orientation === 'EW')
    .map(p => ({ lo: p.centreMm - p.thicknessMm / 2n, hi: p.centreMm + p.thicknessMm / 2n }));

  // X boundaries: west interior, NS wall faces, east interior
  const xBounds: bigint[] = [extWallT];
  for (const r of nsWallRanges) { xBounds.push(r.lo, r.hi); }
  xBounds.push(widthMm - extWallT);
  xBounds.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  // Y boundaries: south interior, EW wall faces, north interior
  const yBounds: bigint[] = [extWallT];
  for (const r of ewWallRanges) { yBounds.push(r.lo, r.hi); }
  yBounds.push(depthMm - extWallT);
  yBounds.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));

  const rooms: Room[] = [];
  const colLabels = 'abcdefghijklmnopqrstuvwxyz';
  let colIdx = 0;
  let rowIdx = 0;

  const xCols: Array<{ x1: bigint; x2: bigint; col: string }> = [];
  for (let i = 0; i + 1 < xBounds.length; i++) {
    const x1 = xBounds[i] as bigint;
    const x2 = xBounds[i + 1] as bigint;
    if (nsWallRanges.some(r => r.lo === x1 && r.hi === x2)) continue;
    xCols.push({ x1, x2, col: colLabels[colIdx++] ?? 'a' });
  }

  for (let j = 0; j + 1 < yBounds.length; j++) {
    const y1 = yBounds[j] as bigint;
    const y2 = yBounds[j + 1] as bigint;
    if (ewWallRanges.some(r => r.lo === y1 && r.hi === y2)) continue;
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

  // ── Parse openings ───────────────────────────────────────────────────────────

  const elevMap: Record<string, string> = {
    south: 'ext-0', east: 'ext-1', north: 'ext-2', west: 'ext-3',
  };

  const openings: Opening[] = [];
  const wallNextPos: Record<string, bigint> = {};

  const lines = text.split('\n');
  let currentHostId = '';
  const openingLineRe = /^(\d+)\s+no\.\s+([\d\s,]+)\s*×\s*([\d\s,]+)\s*mm\s+(window|door)/i;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const cardinalM = line.match(/^(south|east|north|west)\s+elevation$/i);
    if (cardinalM) {
      currentHostId = elevMap[(cardinalM[1] as string).toLowerCase()] ?? '';
      continue;
    }

    const wallHeaderM = line.match(/^Wall\s+(\w+)$/i);
    if (wallHeaderM) {
      currentHostId = `wall-${(wallHeaderM[1] as string).toLowerCase()}`;
      continue;
    }

    if (!currentHostId) continue;
    const oMatch = line.match(openingLineRe);
    if (!oMatch) continue;

    const count = Number(oMatch[1] as string);
    const oWidthMm  = parseMm(oMatch[2] as string);
    const oHeightMm = parseMm(oMatch[3] as string);
    const oType = (oMatch[4] as string).toLowerCase() === 'door' ? 'door' : 'window';

    for (let k = 0; k < count; k++) {
      const nextPos = wallNextPos[currentHostId] ?? 500n;
      const idx = openings.filter(o => o.hostWallId === currentHostId).length;
      openings.push({
        id: `op-${currentHostId.replace(/-/g, '')}-${idx}`,
        hostWallId: currentHostId,
        widthMm:  oWidthMm,
        heightMm: oHeightMm,
        type: oType as 'door' | 'window',
        distanceFromStartMm: nextPos,
      });
      wallNextPos[currentHostId] = nextPos + oWidthMm + 500n;
    }
  }

  // ── External outline ─────────────────────────────────────────────────────────

  const externalOutline: Point[] = [
    { x: 0n,      y: 0n      },
    { x: widthMm, y: 0n      },
    { x: widthMm, y: depthMm },
    { x: 0n,      y: depthMm },
  ];

  return {
    kind: 'building',
    storeyHeightMm,
    externalOutline,
    externalWallThicknessMm: extWallT,
    internalWalls,
    openings,
    rooms,
    foundation: { depthMm: foundDepth, widthMm: foundWidth },
  };
}
