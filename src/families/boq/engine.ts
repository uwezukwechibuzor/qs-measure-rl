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
import type { MeasureRequest, MeasureResult, BuildingModel, Opening } from '../../types.js';
import type { Item } from '../../ruleset/schema.js';
import { mergeParams, type BoqParams } from './params.js';

const DEFAULT_RULESETS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../rulesets',
);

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
  if (params.enumerated === true) {
    return countEnumerated(params, model);
  }
  if (params.measurementBasis === 'net-floor-area') {
    return computeNetFloorArea(model);
  }
  if (params.measurementBasis === 'volume') {
    return computeFoundationVolume(params, model);
  }
  if (item.unit === 'm') {
    if (params.lintelBearingMm !== undefined) {
      return computeLintelsM(params, model);
    }
    return computeLinear(params, model);
  }
  if (item.unit === 'm2') {
    return computeArea(params, model);
  }
  throw new MeasureError(
    'UNSUPPORTED_FEATURE',
    `Cannot compute item '${item.code}': unsupported params combination`,
  );
}

// ── Area items (m2) ───────────────────────────────────────────────────────────

function computeArea(params: BoqParams, model: BuildingModel): bigint {
  if (params.girthMethod === 'internal-wall-both-faces') {
    return computeInternalWallArea(params, model);
  }
  const girth = computeGirth(params, model);
  const area = girth * model.storeyHeightMm - computeOpeningDeductions(params, model);
  return area < 0n ? 0n : area;
}

function computeGirth(params: BoqParams, model: BuildingModel): bigint {
  switch (params.girthMethod) {
    case 'centre-line':
      return centreLineGirthMm(model.externalOutline, model.externalWallThicknessMm);
    case 'external':
      return perimeterMm(model.externalOutline);
    case 'room-perimeters':
      return computeRoomPerimeters(model);
    default:
      throw new MeasureError(
        'UNSUPPORTED_FEATURE',
        `Unknown girthMethod: '${String(params.girthMethod)}'`,
      );
  }
}

function computeInternalWallArea(params: BoqParams, model: BuildingModel): bigint {
  let area = 0n;
  const threshold = thresholdBigInt(params);

  for (const wall of model.internalWalls) {
    if (wall.segment === undefined) continue;
    const { startMm: s, endMm: e } = wall.segment;
    const dx = s.x - e.x;
    const dy = s.y - e.y;
    const length = (dx < 0n ? -dx : dx) + (dy < 0n ? -dy : dy);
    area += 2n * length * model.storeyHeightMm;

    for (const opening of model.openings) {
      if (opening.hostWallId !== wall.id) continue;
      const openingArea = opening.widthMm * opening.heightMm;
      if (shouldDeduct(openingArea, params.deductMethod, threshold)) {
        area -= openingArea * 2n;
      }
    }
  }
  return area < 0n ? 0n : area;
}

function computeOpeningDeductions(params: BoqParams, model: BuildingModel): bigint {
  if (params.deductMethod === undefined || params.deductMethod === 'none') return 0n;
  const threshold = thresholdBigInt(params);
  let net = 0n;

  for (const opening of model.openings) {
    if (!openingMatchesScope(opening, params.openingScope, model)) continue;
    const area = opening.widthMm * opening.heightMm;
    if (!shouldDeduct(area, params.deductMethod, threshold)) continue;
    const mult = params.twoSided === true && isInternalOpening(opening, model) ? 2n : 1n;
    net += area * mult;

    if (params.reveals === true) {
      // Reveal = 2 jambs (each heightMm × wallThickness) + 1 soffit (widthMm × wallThickness)
      const wallT = wallThicknessForOpening(opening, model);
      const revealPerFace = (2n * opening.heightMm + opening.widthMm) * wallT;
      net -= revealPerFace * mult;
    }
  }
  return net;
}

function wallThicknessForOpening(opening: Opening, model: BuildingModel): bigint {
  for (const wall of model.internalWalls) {
    if (wall.id === opening.hostWallId) return wall.thicknessMm;
  }
  return model.externalWallThicknessMm;
}

// ── Lintel by length (m) ─────────────────────────────────────────────────────

function computeLintelsM(params: BoqParams, model: BuildingModel): bigint {
  const threshold = thresholdBigInt(params);
  const bearing = typeof params.lintelBearingMm === 'number' ? BigInt(params.lintelBearingMm) : 0n;
  let totalMm = 0n;
  for (const opening of model.openings) {
    if (!openingMatchesScope(opening, params.openingScope, model)) continue;
    const area = opening.widthMm * opening.heightMm;
    if (!shouldDeduct(area, params.deductMethod, threshold)) continue;
    totalMm += opening.widthMm + 2n * bearing;
  }
  return totalMm;
}

// ── Linear items (m) ──────────────────────────────────────────────────────────

function computeLinear(params: BoqParams, model: BuildingModel): bigint {
  let girth = computeRoomPerimeters(model);

  if (params.deductDoors === true) {
    for (const opening of model.openings) {
      if (opening.type !== 'door') continue;
      // Internal doors interrupt skirting on both room faces; external doors on one.
      const mult = isInternalOpening(opening, model) ? 2n : 1n;
      girth -= opening.widthMm * mult;
    }
  }
  return girth < 0n ? 0n : girth;
}

// ── Floor area items (m2) ─────────────────────────────────────────────────────

function computeNetFloorArea(model: BuildingModel): bigint {
  if (model.rooms.length === 0) {
    throw new MeasureError(
      'UNSUPPORTED_FEATURE',
      'SCREED.NET requires rooms to be defined in the model',
    );
  }
  let total = 0n;
  for (const room of model.rooms) {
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

function countEnumerated(params: BoqParams, model: BuildingModel): bigint {
  const threshold = thresholdBigInt(params);
  let count = 0n;
  for (const opening of model.openings) {
    if (!openingMatchesScope(opening, params.openingScope, model)) continue;
    const area = opening.widthMm * opening.heightMm;
    if (shouldDeduct(area, params.deductMethod, threshold)) count++;
  }
  return count;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function computeRoomPerimeters(model: BuildingModel): bigint {
  if (model.rooms.length === 0) {
    return internalGirthMm(model.externalOutline, model.externalWallThicknessMm);
  }
  let total = 0n;
  for (const room of model.rooms) {
    total += perimeterMm(room.outline);
  }
  return total;
}

function isInternalOpening(opening: Opening, model: BuildingModel): boolean {
  return model.internalWalls.some(w => w.id === opening.hostWallId);
}

function openingMatchesScope(
  opening: Opening,
  scope: BoqParams['openingScope'],
  model: BuildingModel,
): boolean {
  if (scope === undefined || scope === 'all') return true;
  const intl = isInternalOpening(opening, model);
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
