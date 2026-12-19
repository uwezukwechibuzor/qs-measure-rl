// Merged rule params driving the BOQ engine.
// Numeric params are JS numbers as parsed from YAML; engine converts to BigInt.
export interface BoqParams {
  girthMethod?: 'centre-line' | 'external' | 'room-perimeters' | 'internal-wall-both-faces';
  heightMethod?: 'storey';
  openingScope?: 'external' | 'internal' | 'all';
  deductMethod?: 'none' | 'all' | 'gt-threshold' | 'ge-threshold';
  thresholdMm2?: number;
  twoSided?: boolean;
  reveals?: boolean;
  frameAllowanceMm?: number;
  enumerated?: boolean;
  measurementBasis?: 'net-floor-area' | 'volume';
  deductDoors?: boolean;
  // SMM7-style lintels: measured in m (clear span + 2 × bearing), not enumerated
  lintelBearingMm?: number;
}

export function mergeParams(
  ruleIds: readonly string[],
  rulesById: ReadonlyMap<string, { params: Readonly<Record<string, unknown>> }>,
): BoqParams {
  const merged: Record<string, unknown> = {};
  for (const id of ruleIds) {
    const rule = rulesById.get(id);
    if (rule !== undefined) Object.assign(merged, rule.params);
  }
  return merged as BoqParams;
}
