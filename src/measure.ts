import type { MeasureRequest, MeasureResult } from './types.js';
import { MeasureError } from './errors.js';
import { measureBoq } from './families/boq/index.js';
import { measureArea } from './families/area/index.js';

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family === 'boq') {
    return measureBoq(req);
  }
  if (req.family === 'area') {
    return measureArea(req);
  }
  throw new MeasureError('UNSUPPORTED_FEATURE', `Family '${req.family}' is not yet implemented`);
}
