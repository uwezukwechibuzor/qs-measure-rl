// Bug: ignores the requested BOQ ruleset; always applies qsrl-nrm2.
// Cross-standard cases will fail because SMM7/BESMM4 use different thresholds.
import { measure as ref } from '../../../src/measure.js';
import type { MeasureRequest, MeasureResult } from '../../../src/types.js';

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family === 'boq') {
    return ref({ ...req, ruleset: 'qsrl-nrm2' });
  }
  return ref(req);
}
