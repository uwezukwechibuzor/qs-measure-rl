import type { MeasureRequest, MeasureResult, DrawingDescription } from '../../types.js';
import { MeasureError } from '../../errors.js';
import { measureBoq } from '../boq/engine.js';
import { parseDrawingDescription } from './parser.js';

export function measureBoqExtract(req: MeasureRequest): MeasureResult {
  const desc = req.model as DrawingDescription;
  if (desc.kind !== 'drawing-description') {
    throw new MeasureError('INVALID_MODEL', 'boq-extract family requires a drawing-description model');
  }
  const building = parseDrawingDescription(desc.text);
  return measureBoq({ family: 'boq', ruleset: req.ruleset, model: building });
}
