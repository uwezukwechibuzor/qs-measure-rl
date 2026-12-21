import type { MeasureRequest, MeasureResult } from './types.js';
import { MeasureError } from './errors.js';
import { measureBoq } from './families/boq/index.js';
import { measureArea } from './families/area/index.js';
import { measureCostPlan } from './families/costplan/index.js';
import { measureBoqExtract } from './families/boq-extract/index.js';
import { measureBoqExtractDxf } from './families/boq-extract-dxf/index.js';

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family === 'boq') {
    return measureBoq(req);
  }
  if (req.family === 'area') {
    return measureArea(req);
  }
  if (req.family === 'costplan') {
    return measureCostPlan(req);
  }
  if (req.family === 'boq-extract') {
    return measureBoqExtract(req);
  }
  if (req.family === 'boq-extract-dxf') {
    return measureBoqExtractDxf(req);
  }
  throw new MeasureError('UNSUPPORTED_FEATURE', `Family '${req.family}' is not yet implemented`);
}
