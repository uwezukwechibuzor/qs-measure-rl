// Bug: accumulates oncosts using integer truncation (BigInt division) instead of
// half-up rounding per oncost. Only rounds on the final COST.TOTAL, so
// intermediate PRELIMS, OHP, FEES etc. are off by up to 1 pence.
import { measure as ref } from '../../../src/measure.js';
import { loadRuleset } from '../../../src/ruleset/loader.js';
import { MeasureError } from '../../../src/errors.js';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MeasureRequest, MeasureResult, CostPlanInput } from '../../../src/types.js';
import type { Oncost } from '../../../src/ruleset/schema.js';

const RULESETS_DIR = join(dirname(fileURLToPath(import.meta.url)), '../../../rulesets');

function truncDivide(n: bigint, d: bigint): bigint {
  return n / d;
}

function elementTotalPence(quantity: string, ratePence: bigint): bigint {
  const dotIdx = quantity.indexOf('.');
  if (dotIdx === -1) return BigInt(quantity) * ratePence;
  const intPart = quantity.slice(0, dotIdx);
  const fracPart = quantity.slice(dotIdx + 1);
  const denom = 10n ** BigInt(fracPart.length);
  const numer = BigInt(intPart) * denom + BigInt(fracPart || '0');
  return truncDivide(numer * ratePence, denom);
}

function computeBase(oncost: Oncost, cumulative: Map<string, bigint>): bigint {
  return oncost.appliesTo.reduce((s, code) => s + (cumulative.get(code) ?? 0n), 0n);
}

export function measure(req: MeasureRequest): MeasureResult {
  if (req.family !== 'costplan') return ref(req);

  const model = req.model as CostPlanInput;
  if (model.kind !== 'costplan') {
    throw new MeasureError('INVALID_MODEL', 'kind must be costplan');
  }

  const ruleset = loadRuleset(req.ruleset, RULESETS_DIR);
  if (ruleset.family !== 'costplan') {
    throw new MeasureError('RULESET_FAMILY_MISMATCH', `Ruleset '${req.ruleset}' has family '${ruleset.family}'`);
  }

  const itemsByCode = new Map(ruleset.items.map(it => [it.code, it]));
  const oncosts = [...(ruleset.oncosts ?? [])].sort((a, b) => a.order - b.order);
  const items: MeasureResult['items'] = {};
  let worksSubtotal = 0n;

  for (const el of model.elements) {
    const catalogItem = itemsByCode.get(el.code);
    if (!catalogItem) throw new MeasureError('INVALID_MODEL', `Unknown element '${el.code}'`);
    const total = elementTotalPence(el.quantity, el.ratePence);
    items[el.code] = { unit: 'sum', quantity: String(total), sourceRef: catalogItem.sourceRef };
    worksSubtotal += total;
  }

  items['WORKS.SUBTOTAL'] = { unit: 'sum', quantity: String(worksSubtotal), sourceRef: 'NRM1 Section 2.1' };

  const cumulative = new Map<string, bigint>([['WORKS.SUBTOTAL', worksSubtotal]]);

  for (const oncost of oncosts) {
    const base = computeBase(oncost, cumulative);
    // BUG: truncation instead of half-up rounding
    const amount = truncDivide(base * BigInt(oncost.basisPoints), 10000n);
    cumulative.set(oncost.id, amount);
    items[oncost.id] = { unit: 'sum', quantity: String(amount), sourceRef: oncost.sourceRef };
  }

  const oncostSum = oncosts.reduce((s, o) => s + (cumulative.get(o.id) ?? 0n), 0n);
  const costTotalFinal = worksSubtotal + oncostSum;

  const lastOncost = oncosts.at(-1);
  const inflationAmount = lastOncost !== undefined ? (cumulative.get(lastOncost.id) ?? 0n) : 0n;

  items['COST.EX.INFLATION'] = { unit: 'sum', quantity: String(costTotalFinal - inflationAmount), sourceRef: 'NRM1 Section 2.6' };
  items['COST.TOTAL'] = { unit: 'sum', quantity: String(costTotalFinal), sourceRef: 'NRM1 Section 2.7' };

  if (model.gifaMm2 > 0n) {
    const costPerM2 = truncDivide(costTotalFinal * 1_000_000n, model.gifaMm2);
    items['COST.PER.M2'] = { unit: 'sum', quantity: String(costPerM2), sourceRef: 'NRM1 Section 1.3' };
  }

  return { ruleset: `${ruleset.id}@${ruleset.version}`, items };
}
