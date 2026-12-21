// Cross-standard reconcile engine.
// Runs two BOQ measurements on the same building model, diffs them item by item,
// and identifies which ruleset parameters are responsible for each difference.
// No branching on ruleset ids — all param comparison is structural.
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadRuleset } from '../../ruleset/loader.js';
import { measureBoq } from '../boq/index.js';
import type {
  ReconcileRequest, ReconcileResult, ReconcileDiff, Unit, MeasureRequest,
} from '../../types.js';

const DEFAULT_RULESETS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../../rulesets',
);

export function reconcile(
  req: ReconcileRequest,
  rulesetsDir = DEFAULT_RULESETS_DIR,
): ReconcileResult {
  // Run both measurements
  const baseReq: MeasureRequest = { family: 'boq', ruleset: req.rulesetA, model: req.model };
  const resultA = measureBoq(baseReq, rulesetsDir);
  const resultB = measureBoq({ ...baseReq, ruleset: req.rulesetB }, rulesetsDir);

  // Load rulesets to extract per-item param maps
  const rsA = loadRuleset(req.rulesetA, rulesetsDir);
  const rsB = loadRuleset(req.rulesetB, rulesetsDir);

  const paramsA = buildItemParamMap(rsA);
  const paramsB = buildItemParamMap(rsB);

  const itemCodesA = new Set(Object.keys(resultA.items));
  const itemCodesB = new Set(Object.keys(resultB.items));
  const allCodes = new Set([...itemCodesA, ...itemCodesB]);

  const diffs: ReconcileDiff[] = [];
  const matching: string[] = [];

  for (const code of allCodes) {
    const iA = resultA.items[code];
    const iB = resultB.items[code];

    const qA = iA?.quantity ?? '';
    const qB = iB?.quantity ?? '';
    const uA = (iA?.unit ?? 'nr') as Unit;
    const uB = (iB?.unit ?? 'nr') as Unit;

    const unitsDiffer = uA !== uB;
    const quantityDiffer = qA !== qB;

    if (!unitsDiffer && !quantityDiffer) {
      matching.push(code);
      continue;
    }

    const causeParamKeys = diffParamKeys(paramsA.get(code), paramsB.get(code));

    let deltaSign: ReconcileDiff['deltaSign'];
    if (unitsDiffer) {
      deltaSign = 'unit-mismatch';
    } else {
      // Compare as decimal strings by cross-multiplying to avoid floats
      const cmp = compareDecimalStrings(qA, qB);
      deltaSign = cmp > 0 ? 'A>B' : cmp < 0 ? 'A<B' : 'equal';
    }

    diffs.push({ itemCode: code, unitA: uA, unitB: uB, quantityA: qA, quantityB: qB, causeParamKeys, deltaSign });
  }

  return {
    rulesetA: resultA.ruleset,
    rulesetB: resultB.ruleset,
    diffs: diffs.sort((a, b) => a.itemCode < b.itemCode ? -1 : 1),
    matching: matching.sort(),
  };
}

// ── Helpers ───────────────────────────────────────────────────────────────────

type FlatParams = Record<string, unknown>;

function buildItemParamMap(rs: ReturnType<typeof loadRuleset>): Map<string, FlatParams> {
  const rulesById = new Map(rs.rules.map(r => [r.id, r.params as FlatParams]));
  const result = new Map<string, FlatParams>();
  for (const item of rs.items) {
    const merged: FlatParams = {};
    for (const ruleId of item.rules) {
      const p = rulesById.get(ruleId);
      if (p) Object.assign(merged, p);
    }
    result.set(item.code, merged);
  }
  return result;
}

function diffParamKeys(paramsA: FlatParams | undefined, paramsB: FlatParams | undefined): string[] {
  const a = paramsA ?? {};
  const b = paramsB ?? {};
  const allKeys = new Set([...Object.keys(a), ...Object.keys(b)]);
  const diffed: string[] = [];
  for (const key of allKeys) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) {
      diffed.push(key);
    }
  }
  return diffed.sort();
}

// Compare two decimal string quantities without floats.
// Returns >0 if a>b, <0 if a<b, 0 if equal.
function compareDecimalStrings(a: string, b: string): number {
  if (a === b) return 0;
  const [ai, af = ''] = a.split('.');
  const [bi, bf = ''] = b.split('.');
  const maxFrac = af.length > bf.length ? af.length : bf.length;
  const aPad = af.padEnd(maxFrac, '0');
  const bPad = bf.padEnd(maxFrac, '0');
  const aInt = BigInt((ai ?? '0') + aPad);
  const bInt = BigInt((bi ?? '0') + bPad);
  return aInt > bInt ? 1 : aInt < bInt ? -1 : 0;
}
