// Elemental cost-plan engine. Behaviour driven entirely by ruleset oncost definitions.
// No ruleset id may appear in this file; all branching comes from params.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuleset } from '../../ruleset/loader.js';
import { MeasureError } from '../../errors.js';
import type { MeasureRequest, MeasureResult, CostPlanInput } from '../../types.js';
import type { Oncost } from '../../ruleset/schema.js';

const DEFAULT_RULESETS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../rulesets',
);

export function measureCostPlan(
  req: MeasureRequest,
  rulesetsDir = DEFAULT_RULESETS_DIR,
): MeasureResult {
  if (req.model.kind !== 'costplan') {
    throw new MeasureError(
      'INVALID_MODEL',
      'Cost-plan family requires a CostPlanInput (kind: "costplan")',
    );
  }
  const model = req.model as CostPlanInput;

  const ruleset = loadRuleset(req.ruleset, rulesetsDir);
  if (ruleset.family !== 'costplan') {
    throw new MeasureError(
      'RULESET_FAMILY_MISMATCH',
      `Ruleset '${req.ruleset}' has family '${ruleset.family}', expected 'costplan'`,
    );
  }

  const itemsByCode = new Map(ruleset.items.map(it => [it.code, it]));
  const oncosts = [...(ruleset.oncosts ?? [])].sort((a, b) => a.order - b.order);

  // ── 1. Compute element totals ───────────────────────────────────────────────
  const items: MeasureResult['items'] = {};
  let worksSubtotal = 0n;

  for (const el of model.elements) {
    const catalogItem = itemsByCode.get(el.code);
    if (catalogItem === undefined) {
      throw new MeasureError(
        'INVALID_MODEL',
        `Element code '${el.code}' is not defined in ruleset '${req.ruleset}'`,
      );
    }
    const total = elementTotalPence(el.quantity, el.ratePence);
    items[el.code] = {
      unit: 'sum',
      quantity: String(total),
      sourceRef: catalogItem.sourceRef,
    };
    worksSubtotal += total;
  }

  // ── 2. Record WORKS.SUBTOTAL ────────────────────────────────────────────────
  items['WORKS.SUBTOTAL'] = {
    unit: 'sum',
    quantity: String(worksSubtotal),
    sourceRef: 'NRM1 Section 2.1',
  };

  // ── 3. Apply oncosts in declared order ─────────────────────────────────────
  // cumulative: maps code → pence amount for use in appliesTo lookups.
  const cumulative = new Map<string, bigint>([['WORKS.SUBTOTAL', worksSubtotal]]);

  for (const oncost of oncosts) {
    const base = computeBase(oncost, cumulative);
    const amount = halfUpDivide(base * BigInt(oncost.basisPoints), 10000n);
    cumulative.set(oncost.id, amount);
    items[oncost.id] = {
      unit: 'sum',
      quantity: String(amount),
      sourceRef: oncost.sourceRef,
    };
  }

  // ── 4. Aggregate summary lines ──────────────────────────────────────────────
  const oncostSum = oncosts.reduce((s, o) => s + (cumulative.get(o.id) ?? 0n), 0n);
  const costTotalFinal = worksSubtotal + oncostSum;

  // COST.EX.INFLATION = everything except the last oncost (INFLATION)
  const lastOncost = oncosts.at(-1);
  const inflationAmount = lastOncost !== undefined ? (cumulative.get(lastOncost.id) ?? 0n) : 0n;
  const costExInflation = costTotalFinal - inflationAmount;

  items['COST.EX.INFLATION'] = {
    unit: 'sum',
    quantity: String(costExInflation),
    sourceRef: 'NRM1 Section 2.6',
  };
  items['COST.TOTAL'] = {
    unit: 'sum',
    quantity: String(costTotalFinal),
    sourceRef: 'NRM1 Section 2.7',
  };

  // ── 5. Cost per m² of GIFA ─────────────────────────────────────────────────
  if (model.gifaMm2 > 0n) {
    const costPerM2 = halfUpDivide(costTotalFinal * 1_000_000n, model.gifaMm2);
    items['COST.PER.M2'] = {
      unit: 'sum',
      quantity: String(costPerM2),
      sourceRef: 'NRM1 Section 1.3',
    };
  }

  return { ruleset: `${ruleset.id}@${ruleset.version}`, items };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function computeBase(oncost: Oncost, cumulative: Map<string, bigint>): bigint {
  return oncost.appliesTo.reduce((sum, code) => sum + (cumulative.get(code) ?? 0n), 0n);
}

function halfUpDivide(n: bigint, d: bigint): bigint {
  const q = n / d;
  const r = n % d;
  return r * 2n >= d ? q + 1n : q;
}

// Parse a decimal string quantity and multiply by ratePence (BigInt), rounding half-up.
// No floats or parseFloat used.
function elementTotalPence(quantity: string, ratePence: bigint): bigint {
  const dotIdx = quantity.indexOf('.');
  if (dotIdx === -1) {
    return BigInt(quantity) * ratePence;
  }
  const intPart = quantity.slice(0, dotIdx);
  const fracPart = quantity.slice(dotIdx + 1);
  const denom = 10n ** BigInt(fracPart.length);
  const numer = BigInt(intPart) * denom + BigInt(fracPart || '0');
  return halfUpDivide(numer * ratePence, denom);
}
