// DXF parser for the boq-extract-dxf family.
//
// Supported canonical layer naming convention:
//
//   EXT-WALLS          — closed LWPOLYLINE: external wall outer face (CCW)
//   INT-WALL-{id}-{t}  — LINE: internal wall centre line; t = thickness in mm
//   EXT-OPEN-{w}-{T}-{W}x{H} — INSERT: external opening on wall index w (0=south…3=west)
//   INT-OPEN-{id}-{T}-{W}x{H} — INSERT: internal wall opening; id matches INT-WALL-{id}
//   BLDG-STOREY        — TEXT (group code 1): storey height in mm as integer string
//   BLDG-EXT-T         — TEXT: external wall thickness in mm
//   BLDG-FOUND         — TEXT: "DEPTH:nnn,WIDTH:nnn" (strip foundation)
//
// INSERT X/Y coordinates are in world-space mm.  For external openings the
// distanceFromStart is derived from the INSERT position relative to each wall:
//   Wall 0 (south, →): dist = X - minX
//   Wall 1 (east,  ↑): dist = Y - minY
//   Wall 2 (north, ←): dist = (maxX - minX) - (X - minX)  =  maxX - X
//   Wall 3 (west,  ↓): dist = (maxY - minY) - (Y - minY)  =  maxY - Y
// For internal openings: dist = INSERT_Y - wall.segment.startMm.y  (NS walls)
//                             = INSERT_X - wall.segment.startMm.x  (EW walls)
//
// All coordinate strings may be floating-point (e.g. "4500.0"). Conversion to
// BigInt mm uses string arithmetic only — no Math.*, no parseFloat.

import type { BuildingModel, Opening, InternalWall, Point } from '../../types.js';
import { MeasureError } from '../../errors.js';
import { buildRoomsFromWalls } from '../boq-extract/rooms.js';

// ── Low-level DXF parsing ─────────────────────────────────────────────────────

interface DxfGroup { code: number; value: string }
interface DxfEntity { type: string; groups: DxfGroup[] }

function dxfMm(raw: string): bigint {
  // Convert a DXF coordinate string (may contain decimal) → integer mm, round half-up.
  // No Math.*, no parseFloat, no float literals.
  const s = raw.trim();
  const neg = s.startsWith('-');
  const abs = neg ? s.slice(1) : s;
  const dot = abs.indexOf('.');
  if (dot === -1) {
    const v = BigInt(abs || '0');
    return neg ? -v : v;
  }
  const intPart = abs.slice(0, dot) || '0';
  const frac0 = abs[dot + 1] ?? '0';
  const roundUp = Number(frac0) >= 5;
  const v = BigInt(intPart) + (roundUp ? 1n : 0n);
  return neg ? -v : v;
}

function parseDxfGroups(content: string): DxfGroup[] {
  const lines = content.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
  const groups: DxfGroup[] = [];
  for (let i = 0; i + 1 < lines.length; i += 2) {
    const codeStr = lines[i];
    const value   = lines[i + 1] ?? '';
    if (!codeStr) continue;
    const code = Number(codeStr);
    if (!Number.isNaN(code)) groups.push({ code, value });
  }
  return groups;
}

function extractEntitiesSection(groups: DxfGroup[]): DxfGroup[] {
  let start = -1;
  for (let i = 0; i < groups.length; i++) {
    if (groups[i]?.code === 2 && groups[i]?.value.trim() === 'ENTITIES') {
      start = i + 1;
      break;
    }
  }
  if (start === -1) return groups;  // no SECTION header — treat everything as entities
  const result: DxfGroup[] = [];
  for (let i = start; i < groups.length; i++) {
    const g = groups[i];
    if (!g) break;
    if (g.code === 0 && g.value.trim() === 'ENDSEC') break;
    result.push(g);
  }
  return result;
}

function parseEntityList(groups: DxfGroup[]): DxfEntity[] {
  const entities: DxfEntity[] = [];
  let current: DxfEntity | null = null;
  for (const g of groups) {
    if (g.code === 0) {
      if (current) entities.push(current);
      current = { type: g.value.trim().toUpperCase(), groups: [] };
    } else if (current) {
      current.groups.push(g);
    }
  }
  if (current) entities.push(current);
  return entities;
}

function getAttr(e: DxfEntity, code: number, def = ''): string {
  return e.groups.find(g => g.code === code)?.value.trim() ?? def;
}

function getAllAttrs(e: DxfEntity, code: number): string[] {
  return e.groups.filter(g => g.code === code).map(g => g.value.trim());
}

// ── Geometric helpers ────────────────────────────────────────────────────────

function computeExtDist(
  wallIdx: number,
  insertX: bigint, insertY: bigint,
  buildingWidth: bigint, buildingDepth: bigint,
): bigint {
  if (wallIdx === 0) return insertX;
  if (wallIdx === 1) return insertY;
  if (wallIdx === 2) return buildingWidth - insertX;
  if (wallIdx === 3) return buildingDepth - insertY;
  throw new MeasureError('INVALID_MODEL', `Invalid external wall index: ${wallIdx}`);
}

function computeIntDist(wall: InternalWall, insertX: bigint, insertY: bigint): bigint {
  if (!wall.segment) {
    throw new MeasureError('INVALID_MODEL', `Wall ${wall.id} is missing segment data`);
  }
  const { startMm, endMm } = wall.segment;
  if (startMm.x === endMm.x) return insertY - startMm.y;  // NS wall
  return insertX - startMm.x;                               // EW wall
}

// ── Main parser ───────────────────────────────────────────────────────────────

export function parseDxfToModel(content: string): BuildingModel {
  const allGroups = parseDxfGroups(content);
  const sectionGroups = extractEntitiesSection(allGroups);
  const entities = parseEntityList(sectionGroups);

  // ── Storey height ─────────────────────────────────────────────────────────
  const storeyE = entities.find(e => e.type === 'TEXT' && getAttr(e, 8) === 'BLDG-STOREY');
  if (!storeyE) throw new MeasureError('INVALID_MODEL', 'DXF missing BLDG-STOREY TEXT annotation');
  const storeyHeightMm = BigInt(getAttr(storeyE, 1));

  // ── External wall thickness ───────────────────────────────────────────────
  const extTE = entities.find(e => e.type === 'TEXT' && getAttr(e, 8) === 'BLDG-EXT-T');
  if (!extTE) throw new MeasureError('INVALID_MODEL', 'DXF missing BLDG-EXT-T TEXT annotation');
  const extWallT = BigInt(getAttr(extTE, 1));

  // ── Foundation ────────────────────────────────────────────────────────────
  const foundE = entities.find(e => e.type === 'TEXT' && getAttr(e, 8) === 'BLDG-FOUND');
  if (!foundE) throw new MeasureError('INVALID_MODEL', 'DXF missing BLDG-FOUND TEXT annotation');
  const foundStr = getAttr(foundE, 1);
  const dMatch = foundStr.match(/DEPTH:(\d+)/i);
  const wMatch = foundStr.match(/WIDTH:(\d+)/i);
  if (!dMatch || !wMatch) {
    throw new MeasureError('INVALID_MODEL', 'BLDG-FOUND TEXT must be "DEPTH:nnn,WIDTH:nnn"');
  }
  const foundDepth = BigInt(dMatch[1] ?? '0');
  const foundWidth = BigInt(wMatch[1] ?? '0');

  // ── External outline from EXT-WALLS LWPOLYLINE ───────────────────────────
  const extWallsE = entities.find(e => e.type === 'LWPOLYLINE' && getAttr(e, 8) === 'EXT-WALLS');
  if (!extWallsE) throw new MeasureError('INVALID_MODEL', 'DXF missing EXT-WALLS LWPOLYLINE entity');
  const rawXs = getAllAttrs(extWallsE, 10).map(dxfMm);
  const rawYs = getAllAttrs(extWallsE, 20).map(dxfMm);
  if (rawXs.length !== rawYs.length || rawXs.length < 3) {
    throw new MeasureError('INVALID_MODEL', 'EXT-WALLS LWPOLYLINE needs ≥3 vertices');
  }

  // Normalise to origin (0, 0)
  const minX = rawXs.reduce((a, b) => (a < b ? a : b));
  const minY = rawYs.reduce((a, b) => (a < b ? a : b));
  const maxX = rawXs.reduce((a, b) => (a > b ? a : b));
  const maxY = rawYs.reduce((a, b) => (a > b ? a : b));
  const buildingWidth = maxX - minX;
  const buildingDepth = maxY - minY;

  const externalOutline: Point[] = rawXs.map((x, i) => ({ x: x - minX, y: (rawYs[i] as bigint) - minY }));

  // ── Internal walls from INT-WALL-{id}-{thickness} LINE entities ──────────
  const internalWalls: InternalWall[] = [];
  for (const e of entities) {
    if (e.type !== 'LINE') continue;
    const layer = getAttr(e, 8);
    const m = layer.match(/^INT-WALL-(\w+)-(\d+)$/i);
    if (!m) continue;
    const wallId = `wall-${(m[1] ?? '').toLowerCase()}`;
    const thickness = BigInt(m[2] ?? '100');
    const sx = dxfMm(getAttr(e, 10, '0')) - minX;
    const sy = dxfMm(getAttr(e, 20, '0')) - minY;
    const ex = dxfMm(getAttr(e, 11, '0')) - minX;
    const ey = dxfMm(getAttr(e, 21, '0')) - minY;
    internalWalls.push({
      id: wallId,
      thicknessMm: thickness,
      rooms: ['room-a0', 'room-b0'],
      segment: { startMm: { x: sx, y: sy }, endMm: { x: ex, y: ey } },
    });
  }

  // ── Rooms ─────────────────────────────────────────────────────────────────
  const rooms = buildRoomsFromWalls(buildingWidth, buildingDepth, extWallT, internalWalls);

  // ── Openings from INSERT entities ────────────────────────────────────────
  const openings: Opening[] = [];
  let opIdx = 0;

  for (const e of entities) {
    if (e.type !== 'INSERT') continue;
    const layer = getAttr(e, 8);
    const rawX = dxfMm(getAttr(e, 10, '0')) - minX;
    const rawY = dxfMm(getAttr(e, 20, '0')) - minY;

    // External opening: EXT-OPEN-{wallIndex}-{type}-{W}x{H}
    const extM = layer.match(/^EXT-OPEN-(\d)-(\w+)-(\d+)x(\d+)$/i);
    if (extM) {
      const wallIdx = Number(extM[1]);
      const oType = (extM[2] ?? '').toLowerCase() === 'door' ? 'door' : 'window';
      const oW = BigInt(extM[3] ?? '0');
      const oH = BigInt(extM[4] ?? '0');
      const dist = computeExtDist(wallIdx, rawX, rawY, buildingWidth, buildingDepth);
      openings.push({
        id: `dxf-${opIdx++}`,
        hostWallId: `ext-${wallIdx}`,
        widthMm: oW,
        heightMm: oH,
        type: oType as 'door' | 'window',
        distanceFromStartMm: dist,
      });
      continue;
    }

    // Internal opening: INT-OPEN-{wallId}-{type}-{W}x{H}
    const intM = layer.match(/^INT-OPEN-(\w+)-(\w+)-(\d+)x(\d+)$/i);
    if (intM) {
      const wallId = `wall-${(intM[1] ?? '').toLowerCase()}`;
      const oType = (intM[2] ?? '').toLowerCase() === 'door' ? 'door' : 'window';
      const oW = BigInt(intM[3] ?? '0');
      const oH = BigInt(intM[4] ?? '0');
      const wall = internalWalls.find(w => w.id === wallId);
      if (!wall) {
        throw new MeasureError('INVALID_MODEL', `Opening references unknown wall: ${wallId}`);
      }
      const dist = computeIntDist(wall, rawX, rawY);
      openings.push({
        id: `dxf-${opIdx++}`,
        hostWallId: wallId,
        widthMm: oW,
        heightMm: oH,
        type: oType as 'door' | 'window',
        distanceFromStartMm: dist,
      });
    }
  }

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
