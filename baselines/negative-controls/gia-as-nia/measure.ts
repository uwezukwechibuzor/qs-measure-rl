// Bug: NIA returns the same value as GIA — exclusions (structural, service,
// common) are not applied. NIA = GIA instead of GIA minus deductions.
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
  if (req.family === 'area') return measureArea(req, BUGGY_DIR);
  if (req.family === 'costplan') return measureCostPlan(req);
  throw new MeasureError('UNSUPPORTED_FEATURE', `Family '${req.family}' not supported`);
}
