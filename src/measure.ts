import type {
  MeasureRequest, MeasureResult, ReconcileRequest, ReconcileResult, BuildingModel, Unit,
} from './types.js';
import { MeasureError } from './errors.js';
import { measureBoq } from './families/boq/index.js';
import { measureArea } from './families/area/index.js';
import { measureCostPlan } from './families/costplan/index.js';
import { measureBoqExtract } from './families/boq-extract/index.js';
import { measureBoqExtractDxf } from './families/boq-extract-dxf/index.js';
import { reconcile as _reconcile } from './families/reconcile/index.js';

// Encode a ReconcileResult as a flat MeasureResult for grading.
// Delta sign codes: equal=0, A>B=1, A<B=2, unit-mismatch=3
function encodeReconcileResult(result: ReconcileResult, ruleset: string): MeasureResult {
  const items: MeasureResult['items'] = {};
  for (const d of result.diffs) {
    const signCode =
      d.deltaSign === 'equal'        ? '0' :
      d.deltaSign === 'A>B'          ? '1' :
      d.deltaSign === 'A<B'          ? '2' : '3';
    items[`DIFF.${d.itemCode}.SIGN`] = { unit: 'nr' as Unit, quantity: signCode, sourceRef: 'reconcile' };
    for (const pk of d.causeParamKeys) {
      items[`DIFF.${d.itemCode}.CAUSE.${pk}`] = { unit: 'nr' as Unit, quantity: '1', sourceRef: 'reconcile' };
    }
  }
  items['MATCH.COUNT'] = { unit: 'nr' as Unit, quantity: String(result.matching.length), sourceRef: 'reconcile' };
  items['DIFF.COUNT']  = { unit: 'nr' as Unit, quantity: String(result.diffs.length),    sourceRef: 'reconcile' };
  return { ruleset, items };
}

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family === 'boq') return measureBoq(req);
  if (req.family === 'area') return measureArea(req);
  if (req.family === 'costplan') return measureCostPlan(req);
  if (req.family === 'boq-extract') return measureBoqExtract(req);
  if (req.family === 'boq-extract-dxf') return measureBoqExtractDxf(req);
  if (req.family === 'reconcile') {
    // ruleset field encodes 'rulesetA|rulesetB'
    const sep = req.ruleset.indexOf('|');
    if (sep === -1) throw new MeasureError('INVALID_MODEL', `reconcile ruleset must be 'A|B', got '${req.ruleset}'`);
    const rulesetA = req.ruleset.slice(0, sep);
    const rulesetB = req.ruleset.slice(sep + 1);
    const result = _reconcile({ rulesetA, rulesetB, model: req.model as BuildingModel });
    return encodeReconcileResult(result, req.ruleset);
  }
  throw new MeasureError('UNSUPPORTED_FEATURE', `Family '${req.family}' is not yet implemented`);
}

export function reconcile(req: ReconcileRequest): ReconcileResult {
  return _reconcile(req);
}
