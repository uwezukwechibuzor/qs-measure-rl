// Bug: all oncosts computed on WORKS.SUBTOTAL only — compounding is ignored.
// OHP misses prelims in its base; RISK misses fees; INFLATION misses risk.
import { measureBoq } from '../../../src/families/boq/index.js';
import { measureArea } from '../../../src/families/area/index.js';
import { measureCostPlan } from '../../../src/families/costplan/index.js';
import { MeasureError } from '../../../src/errors.js';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MeasureRequest, MeasureResult } from '../../../src/types.js';

const BUGGY_DIR = join(dirname(fileURLToPath(import.meta.url)), 'rulesets');

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family === 'boq') return measureBoq(req);
  if (req.family === 'area') return measureArea(req);
  if (req.family === 'costplan') return measureCostPlan(req, BUGGY_DIR);
  throw new MeasureError('UNSUPPORTED_FEATURE', `Family '${req.family}' not supported`);
}
