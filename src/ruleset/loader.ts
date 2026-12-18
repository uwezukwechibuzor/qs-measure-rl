import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as YAML from 'yaml';
import { RulesetSchema, type Ruleset } from './schema.js';
import { MeasureError } from '../errors.js';

function baseId(id: string): string {
  const idx = id.indexOf('@');
  return idx === -1 ? id : id.slice(0, idx);
}

function deepMerge(parent: Ruleset, child: Ruleset): Ruleset {
  const rulesMap = new Map(parent.rules.map(r => [r.id, r]));
  for (const rule of child.rules) {
    rulesMap.set(rule.id, rule);
  }
  const itemsMap = new Map(parent.items.map(i => [i.code, i]));
  for (const item of child.items) {
    itemsMap.set(item.code, item);
  }
  return {
    ...parent,
    ...child,
    rules: Array.from(rulesMap.values()),
    items: Array.from(itemsMap.values()),
  };
}

export function loadRuleset(
  id: string,
  rulesetsDir: string,
  _seen: ReadonlySet<string> = new Set<string>(),
): Ruleset {
  const seen = new Set<string>(_seen);
  const bid = baseId(id);

  if (seen.has(bid)) {
    throw new MeasureError(
      'UNKNOWN_RULESET',
      `Circular extends chain detected involving '${bid}'`,
    );
  }
  seen.add(bid);

  const filePath = join(rulesetsDir, `${bid}.yaml`);
  let raw: unknown;
  try {
    raw = YAML.parse(readFileSync(filePath, 'utf-8')) as unknown;
  } catch {
    throw new MeasureError('UNKNOWN_RULESET', `Ruleset '${bid}' not found at ${filePath}`);
  }

  const parsed = RulesetSchema.safeParse(raw);
  if (!parsed.success) {
    throw new MeasureError(
      'INVALID_MODEL',
      `Ruleset '${bid}' schema invalid: ${parsed.error.message}`,
    );
  }

  let ruleset = parsed.data;

  if (ruleset.extends !== undefined) {
    const parent = loadRuleset(ruleset.extends, rulesetsDir, seen);
    ruleset = deepMerge(parent, ruleset);
  }

  const ruleIds = new Set(ruleset.rules.map(r => r.id));
  for (const item of ruleset.items) {
    for (const ruleRef of item.rules) {
      if (!ruleIds.has(ruleRef)) {
        throw new MeasureError(
          'INVALID_MODEL',
          `Item '${item.code}' in ruleset '${bid}' references undefined rule '${ruleRef}'`,
        );
      }
    }
  }

  return ruleset;
}

export function computeEffectiveStatus(ruleset: Ruleset): 'draft' | 'validated' {
  if (ruleset.rules.length === 0) return 'draft';
  return ruleset.rules.every(r => r.status === 'validated') ? 'validated' : 'draft';
}
