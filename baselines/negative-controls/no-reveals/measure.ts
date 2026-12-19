// Bug: omits reveal areas from opening deductions. The net deduction is larger
// than the reference because reveals are not added back after the opening deduction.
import { measureBoq } from '../../../src/families/boq/index.js';
import { measureArea } from '../../../src/families/area/index.js';
import { measureCostPlan } from '../../../src/families/costplan/index.js';
import { MeasureError } from '../../../src/errors.js';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MeasureRequest, MeasureResult } from '../../../src/types.js';

const BUGGY_DIR = join(dirname(fileURLToPath(import.meta.url)), 'rulesets');

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family === 'boq') return measureBoq(req, BUGGY_DIR);
  if (req.family === 'area') return measureArea(req);
  if (req.family === 'costplan') return measureCostPlan(req);
  throw new MeasureError('UNSUPPORTED_FEATURE', `Family '${req.family}' not supported`);
}
