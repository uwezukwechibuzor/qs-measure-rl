import type { MeasureRequest, MeasureResult } from './types.js';
import { MeasureError } from './errors.js';

export function measure(_req: MeasureRequest): MeasureResult {
  throw new MeasureError('UNSUPPORTED_FEATURE', 'measure() is not yet implemented');
}
