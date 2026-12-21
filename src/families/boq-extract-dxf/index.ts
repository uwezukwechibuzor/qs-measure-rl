import type { MeasureRequest, MeasureResult, DxfDrawing } from '../../types.js';
import { MeasureError } from '../../errors.js';
import { measureBoq } from '../boq/engine.js';
import { parseDxfToModel } from './dxf-parser.js';

export function measureBoqExtractDxf(req: MeasureRequest): MeasureResult {
  const dxf = req.model as DxfDrawing;
  if (dxf.kind !== 'dxf') {
    throw new MeasureError('INVALID_MODEL', 'boq-extract-dxf family requires a dxf model');
  }
  const building = parseDxfToModel(dxf.content, dxf.tolerant === true);
  return measureBoq({ family: 'boq', ruleset: req.ruleset, model: building });
}
