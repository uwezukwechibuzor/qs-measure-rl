import type { MeasureRequest, MeasureResult } from './types.js';
import { MeasureError } from './errors.js';
import { measureBoq } from './families/boq/index.js';

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family === 'boq') {
    return measureBoq(req);
  }
  throw new MeasureError('UNSUPPORTED_FEATURE', `Family '${req.family}' is not yet implemented`);
}
