// Bug: formats all items with 2 decimal places, including 'nr' items which
// should be whole numbers. Produces "1.00" where the reference gives "1".
import { measure as ref } from '../../../src/measure.js';
import type { MeasureRequest, MeasureResult } from '../../../src/types.js';

export function measure(req: MeasureRequest): MeasureResult {
  const result = ref(req);
  const items = Object.fromEntries(
    Object.entries(result.items).map(([k, v]) => {
      if (v.unit === 'nr' || v.unit === 'sum') {
        const n = Number(v.quantity);
        return [k, { ...v, quantity: n.toFixed(2) }];
      }
      return [k, v];
    }),
  );
  return { ...result, items };
}
