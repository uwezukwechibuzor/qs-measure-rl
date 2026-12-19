// Bug: formats all items with 2 decimal places, including 'nr' items which
// should be whole numbers. Produces "1.00" where the reference gives "1".
// (sum items are intentionally left as-is — their values are already integers
// and would not change if re-formatted; the discriminating bug is on nr units.)
import { measure as ref } from '../../../src/measure.js';
import type { MeasureRequest, MeasureResult } from '../../../src/types.js';

export function measure(req: MeasureRequest): MeasureResult {
  const result = ref(req);
  const items = Object.fromEntries(
    Object.entries(result.items).map(([k, v]) => {
      if (v.unit === 'nr') {
        // BUG: nr items should be whole numbers ("1"), not "1.00"
        return [k, { ...v, quantity: `${v.quantity}.00` }];
      }
      return [k, v];
    }),
  );
  return { ...result, items };
}
