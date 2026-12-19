// Bug: applies whole-unit (Math.round) to all continuous quantities, ignoring
// the ruleset's 2dp-half-up mode. "42.96" becomes "43", etc.
import { measure as ref } from '../../../src/measure.js';
import type { MeasureRequest, MeasureResult } from '../../../src/types.js';

export function measure(req: MeasureRequest): MeasureResult {
  const result = ref(req);
  const items = Object.fromEntries(
    Object.entries(result.items).map(([k, v]) => {
      if (v.unit === 'm' || v.unit === 'm2' || v.unit === 'm3') {
        return [k, { ...v, quantity: String(Math.round(Number(v.quantity))) }];
      }
      return [k, v];
    }),
  );
  return { ...result, items };
}
