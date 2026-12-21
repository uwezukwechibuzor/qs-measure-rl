// Generic BOQ engine — all measurement behaviour driven by ruleset params.
// No branching on ruleset id anywhere in this file or its imports.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  perimeterMm,
  areaMm2,
  centreLineGirthMm,
  internalGirthMm,
} from '../../geometry/index.js';
import { roundQuantity } from '../../arith/index.js';
import { loadRuleset } from '../../ruleset/loader.js';
import { MeasureError } from '../../errors.js';
import type {
  MeasureRequest, MeasureResult, BuildingModel, Opening, Storey,
} from '../../types.js';
import type { Item } from '../../ruleset/schema.js';
import { mergeParams, type BoqParams } from './params.js';

const DEFAULT_RULESETS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../rulesets',
);

// ── Multi-storey helper ────────────────────────────────────────────────────────
// When storeys[] is present each floor may have different walls/openings/rooms;
// the external outline and foundation are shared across all storeys.

type StoreyView = Pick<Storey, 'storeyHeightMm' | 'internalWalls' | 'openings' | 'rooms'>;

function getStoreys(model: BuildingModel): StoreyView[] {
  if (model.storeys && model.storeys.length > 0) return model.storeys;
  return [{
    storeyHeightMm: model.storeyHeightMm,
    internalWalls: model.internalWalls,
    openings: model.openings,
    rooms: model.rooms,
  }];
}

export function measureBoq(req: MeasureRequest, rulesetsDir = DEFAULT_RULESETS_DIR): MeasureResult {
  if (req.model.kind !== 'building') {
    throw new MeasureError('INVALID_MODEL', 'BOQ family requires a BuildingModel (kind: "building")');
  }
  const model = req.model as BuildingModel;

  const ruleset = loadRuleset(req.ruleset, rulesetsDir);
  if (ruleset.family !== 'boq') {
    throw new MeasureError(
      'RULESET_FAMILY_MISMATCH',
      `Ruleset '${req.ruleset}' has family '${ruleset.family}', expected 'boq'`,
    );
  }

  const rulesById = new Map(ruleset.rules.map(r => [r.id, r]));
  const items: MeasureResult['items'] = {};

  for (const item of ruleset.items) {
    const params = mergeParams(item.rules, rulesById);
    const rawMm = computeItemRaw(item, params, model);
    const quantity = roundQuantity(rawMm, item.unit, ruleset.rounding);
    items[item.code] = { unit: item.unit, quantity, sourceRef: item.sourceRef };
  }

  return { ruleset: `${ruleset.id}@${ruleset.version}`, items };
}

// ── Dispatch ──────────────────────────────────────────────────────────────────

function computeItemRaw(item: Item, params: BoqParams, model: BuildingModel): bigint {
  const storeys = getStoreys(model);

  // Foundation items are single-storey (ground floor only)
  if (params.measurementBasis === 'volume') {
    return computeFoundationVolume(params, model);
  }

  // All other items accumulate across storeys
  let total = 0n;
  for (const storey of storeys) {
    if (params.enumerated === true) {
      total += countEnumerated(params, storey, model);
    } else if (params.measurementBasis === 'net-floor-area') {
      total += computeNetFloorArea(storey);
    } else if (item.unit === 'm') {
      if (params.lintelBearingMm !== undefined) {
        total += computeLintelsM(params, storey, model);
      } else {
        total += computeLinear(params, storey, model);
      }
    } else if (item.unit === 'm2') {
      total += computeArea(params, storey, model);
    } else {
      throw new MeasureError(
        'UNSUPPORTED_FEATURE',
        `Cannot compute item '${item.code}': unsupported params combination`,
      );
    }
  }
  return total;
}

// ── Area items (m2) ───────────────────────────────────────────────────────────

function computeArea(params: BoqParams, storey: StoreyView, model: BuildingModel): bigint {
  if (params.girthMethod === 'internal-wall-both-faces') {
    return computeInternalWallArea(params, storey, model);
  }
  const girth = computeGirth(params, storey, model);
  const area = girth * storey.storeyHeightMm - computeOpeningDeductions(params, storey, model);
  return area < 0n ? 0n : area;
}

function computeGirth(params: BoqParams, storey: StoreyView, model: BuildingModel): bigint {
  switch (params.girthMethod) {
    case 'centre-line':
      return centreLineGirthMm(model.externalOutline, model.externalWallThicknessMm);
    case 'external':
      return perimeterMm(model.externalOutline);
    case 'room-perimeters':
      return computeRoomPerimeters(storey, model);
    default:
      throw new MeasureError(
        'UNSUPPORTED_FEATURE',
        `Unknown girthMethod: '${String(params.girthMethod)}'`,
      );
  }
}

function computeInternalWallArea(
  params: BoqParams, storey: StoreyView, _model: BuildingModel,
): bigint {
  let area = 0n;
  const threshold = thresholdBigInt(params);

  for (const wall of storey.internalWalls) {
    if (wall.segment === undefined) continue;
    const { startMm: s, endMm: e } = wall.segment;
    const dx = s.x - e.x;
    const dy = s.y - e.y;
    const length = (dx < 0n ? -dx : dx) + (dy < 0n ? -dy : dy);
    area += 2n * length * storey.storeyHeightMm;

    for (const opening of storey.openings) {
      if (opening.hostWallId !== wall.id) continue;
      const openingArea = opening.widthMm * opening.heightMm;
      if (shouldDeduct(openingArea, params.deductMethod, threshold)) {
        area -= openingArea * 2n;
      }
    }
  }
  return area < 0n ? 0n : area;
}

function computeOpeningDeductions(
  params: BoqParams, storey: StoreyView, model: BuildingModel,
): bigint {
  if (params.deductMethod === undefined || params.deductMethod === 'none') return 0n;
  const threshold = thresholdBigInt(params);
  let net = 0n;

  for (const opening of storey.openings) {
    if (!openingMatchesScope(opening, params.openingScope, storey)) continue;
    const area = opening.widthMm * opening.heightMm;
    if (!shouldDeduct(area, params.deductMethod, threshold)) continue;
    const mult = params.twoSided === true && isInternalOpening(opening, storey) ? 2n : 1n;
    net += area * mult;

    if (params.reveals === true) {
      const wallT = wallThicknessForOpening(opening, storey, model);
      const revealPerFace = (2n * opening.heightMm + opening.widthMm) * wallT;
      net -= revealPerFace * mult;
    }
  }
  return net;
}

function wallThicknessForOpening(
  opening: Opening, storey: StoreyView, model: BuildingModel,
): bigint {
  for (const wall of storey.internalWalls) {
    if (wall.id === opening.hostWallId) return wall.thicknessMm;
  }
  return model.externalWallThicknessMm;
}

// ── Lintel by length (m) ─────────────────────────────────────────────────────

function computeLintelsM(
  params: BoqParams, storey: StoreyView, _model: BuildingModel,
): bigint {
  const threshold = thresholdBigInt(params);
  const bearing = typeof params.lintelBearingMm === 'number' ? BigInt(params.lintelBearingMm) : 0n;
  let totalMm = 0n;
  for (const opening of storey.openings) {
    if (!openingMatchesScope(opening, params.openingScope, storey)) continue;
    const area = opening.widthMm * opening.heightMm;
    if (!shouldDeduct(area, params.deductMethod, threshold)) continue;
    totalMm += opening.widthMm + 2n * bearing;
  }
  return totalMm;
}

// ── Linear items (m) ──────────────────────────────────────────────────────────

function computeLinear(params: BoqParams, storey: StoreyView, model: BuildingModel): bigint {
  let girth = computeRoomPerimeters(storey, model);

  if (params.deductDoors === true) {
    for (const opening of storey.openings) {
      if (opening.type !== 'door') continue;
      const mult = isInternalOpening(opening, storey) ? 2n : 1n;
      girth -= opening.widthMm * mult;
    }
  }
  return girth < 0n ? 0n : girth;
}

// ── Floor area items (m2) ─────────────────────────────────────────────────────

function computeNetFloorArea(storey: StoreyView): bigint {
  if (storey.rooms.length === 0) {
    throw new MeasureError(
      'UNSUPPORTED_FEATURE',
      'SCREED.NET requires rooms to be defined in the model',
    );
  }
  let total = 0n;
  for (const room of storey.rooms) {
    total += areaMm2(room.outline);
  }
  return total;
}

// ── Volume items (m3) ────────────────────────────────────────────────────────

function computeFoundationVolume(params: BoqParams, model: BuildingModel): bigint {
  if (params.girthMethod !== 'centre-line') {
    throw new MeasureError(
      'UNSUPPORTED_FEATURE',
      `Foundation volume only supports girthMethod: 'centre-line'`,
    );
  }
  const girth = centreLineGirthMm(model.externalOutline, model.externalWallThicknessMm);
  return girth * model.foundation.depthMm * model.foundation.widthMm;
}

// ── Enumerated items (nr) ─────────────────────────────────────────────────────

function countEnumerated(
  params: BoqParams, storey: StoreyView, _model: BuildingModel,
): bigint {
  const threshold = thresholdBigInt(params);
  let count = 0n;
  for (const opening of storey.openings) {
    if (!openingMatchesScope(opening, params.openingScope, storey)) continue;
    const area = opening.widthMm * opening.heightMm;
    if (shouldDeduct(area, params.deductMethod, threshold)) count++;
  }
  return count;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function computeRoomPerimeters(storey: StoreyView, model: BuildingModel): bigint {
  if (storey.rooms.length === 0) {
    return internalGirthMm(model.externalOutline, model.externalWallThicknessMm);
  }
  let total = 0n;
  for (const room of storey.rooms) {
    total += perimeterMm(room.outline);
  }
  return total;
}

function isInternalOpening(opening: Opening, storey: StoreyView): boolean {
  return storey.internalWalls.some(w => w.id === opening.hostWallId);
}

function openingMatchesScope(
  opening: Opening,
  scope: BoqParams['openingScope'],
  storey: StoreyView,
): boolean {
  if (scope === undefined || scope === 'all') return true;
  const intl = isInternalOpening(opening, storey);
  if (scope === 'internal') return intl;
  if (scope === 'external') return !intl;
  return true;
}

function thresholdBigInt(params: BoqParams): bigint {
  return typeof params.thresholdMm2 === 'number' ? BigInt(params.thresholdMm2) : 0n;
}

function shouldDeduct(
  area: bigint,
  method: BoqParams['deductMethod'],
  threshold: bigint,
): boolean {
  if (method === undefined || method === 'none') return false;
  if (method === 'all') return true;
  if (method === 'gt-threshold') return area > threshold;
  if (method === 'ge-threshold') return area >= threshold;
  return false;
}
