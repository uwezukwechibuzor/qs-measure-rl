import type { Rule } from '../../ruleset/schema.js';

export interface AreaParams {
  baseArea: 'external' | 'internal';
  addTags: string[];          // element tags whose areas are ADDED to the base
  subtractTags: string[];     // element tags whose areas are SUBTRACTED from the base
  headroomThresholdMm?: number;  // elements with headroomMm < threshold are subtracted
}

export function mergeAreaParams(
  ruleIds: string[],
  rulesById: Map<string, Rule>,
): AreaParams {
  const params: AreaParams = {
    baseArea: 'external',
    addTags: [],
    subtractTags: [],
  };

  for (const id of ruleIds) {
    const rule = rulesById.get(id);
    if (rule === undefined) continue;
    const p = rule.params as Record<string, unknown>;

    if (typeof p['baseArea'] === 'string') {
      params.baseArea = p['baseArea'] as AreaParams['baseArea'];
    }
    if (Array.isArray(p['addTags'])) {
      for (const t of p['addTags'] as string[]) {
        if (!params.addTags.includes(t)) params.addTags.push(t);
      }
    }
    if (Array.isArray(p['subtractTags'])) {
      for (const t of p['subtractTags'] as string[]) {
        if (!params.subtractTags.includes(t)) params.subtractTags.push(t);
      }
    }
    if (typeof p['headroomThresholdMm'] === 'number') {
      params.headroomThresholdMm = p['headroomThresholdMm'] as number;
    }
  }

  return params;
}
