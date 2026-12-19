// Generic area engine — behaviour driven entirely by ruleset params.
// No ruleset id may appear in this file; all branching comes from params.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { areaMm2, perimeterMm } from '../../geometry/index.js';
import { roundQuantity } from '../../arith/index.js';
import { loadRuleset } from '../../ruleset/loader.js';
import { MeasureError } from '../../errors.js';
import type { MeasureRequest, MeasureResult, AreaModel, FloorPlate, AreaElement } from '../../types.js';
import { mergeAreaParams, type AreaParams } from './params.js';

const DEFAULT_RULESETS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../rulesets',
);

export function measureArea(req: MeasureRequest, rulesetsDir = DEFAULT_RULESETS_DIR): MeasureResult {
  if (req.model.kind !== 'area') {
    throw new MeasureError('INVALID_MODEL', 'Area family requires an AreaModel (kind: "area")');
  }
  const model = req.model as AreaModel;

  const ruleset = loadRuleset(req.ruleset, rulesetsDir);
  if (ruleset.family !== 'area') {
    throw new MeasureError(
      'RULESET_FAMILY_MISMATCH',
      `Ruleset '${req.ruleset}' has family '${ruleset.family}', expected 'area'`,
    );
  }

  const rulesById = new Map(ruleset.rules.map(r => [r.id, r]));
  const items: MeasureResult['items'] = {};

  for (const item of ruleset.items) {
    const params = mergeAreaParams(item.rules, rulesById);
    const rawMm2 = computeItemArea(params, model);
    const quantity = roundQuantity(rawMm2, item.unit, ruleset.rounding);
    items[item.code] = { unit: item.unit, quantity, sourceRef: item.sourceRef };
  }

  return { ruleset: `${ruleset.id}@${ruleset.version}`, items };
}

// ── Item computation ──────────────────────────────────────────────────────────

function computeItemArea(params: AreaParams, model: AreaModel): bigint {
  let total = 0n;
  for (const floor of model.floors) {
    total += computeFloorArea(params, floor);
  }
  return total < 0n ? 0n : total;
}

function computeFloorArea(params: AreaParams, floor: FloorPlate): bigint {
  const extArea = areaMm2(floor.externalOutline);

  let base: bigint;
  if (params.baseArea === 'external') {
    base = extArea;
  } else {
    // internal: subtract wall area = centrelineGirth × t = (perimeter − 4t) × t
    const perim = perimeterMm(floor.externalOutline);
    const t = floor.externalWallThicknessMm;
    const wallArea = (perim - 4n * t) * t;
    base = extArea - wallArea;
  }

  const threshold =
    params.headroomThresholdMm !== undefined
      ? BigInt(params.headroomThresholdMm)
      : undefined;

  for (const el of floor.elements) {
    if (params.addTags.includes(el.tag)) {
      if (!isHeadroomExcluded(el, threshold)) {
        base += el.areaMm2;
      }
    } else if (params.subtractTags.includes(el.tag)) {
      base -= el.areaMm2;
    } else if (threshold !== undefined && isHeadroomExcluded(el, threshold)) {
      base -= el.areaMm2;
    }
  }

  return base;
}

function isHeadroomExcluded(el: AreaElement, threshold: bigint | undefined): boolean {
  if (threshold === undefined || el.headroomMm === undefined) return false;
  return el.headroomMm < threshold;
}
