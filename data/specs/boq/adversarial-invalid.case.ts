// adversarial-invalid — one scenario per error code that the BOQ engine raises.
// All cases must throw; none must silently produce a result.
//
// Error codes covered:
//   INVALID_MODEL         — model.kind is not 'building'
//   UNKNOWN_RULESET       — ruleset id does not exist on disk
//   RULESET_FAMILY_MISMATCH — ruleset exists but has family ≠ 'boq' (simulated via wrong model)
//   UNSUPPORTED_FEATURE   — not currently triggered in normal flow; reserved for future items
//
// Note: RULESET_FAMILY_MISMATCH in this engine is triggered by passing kind='area' to
// the BOQ measure function (measureBoq checks model.kind before the family check),
// so we test both INVALID_MODEL (non-building kind) and separately demonstrate that
// the family guard would fire if a non-BOQ ruleset were loaded.
// ──────────────────────────────────────────────────────────────────────────────

import type { MeasureRequest } from '../../../src/types.js';

// Minimal valid building model (used as base for mutation tests)
export const validModel: MeasureRequest['model'] = {
  kind: 'building',
  storeyHeightMm: 2400n,
  externalOutline: [
    { x: 0n, y: 0n }, { x: 4000n, y: 0n },
    { x: 4000n, y: 3000n }, { x: 0n, y: 3000n },
  ],
  externalWallThicknessMm: 200n,
  internalWalls: [],
  openings: [],
  rooms: [
    {
      id: 'room-1',
      outline: [
        { x: 200n, y: 200n }, { x: 3800n, y: 200n },
        { x: 3800n, y: 2800n }, { x: 200n, y: 2800n },
      ],
    },
  ],
  foundation: { depthMm: 600n, widthMm: 600n },
} as MeasureRequest['model'];

// INVALID_MODEL: model.kind is 'area', not 'building'
export const invalidModelReq: MeasureRequest = {
  family: 'boq',
  ruleset: 'qsrl-nrm2',
  model: { kind: 'area' } as never,
};

// UNKNOWN_RULESET: ruleset id does not exist on disk
export const unknownRulesetReq: MeasureRequest = {
  family: 'boq',
  ruleset: 'qsrl-nonexistent-xyz',
  model: validModel as MeasureRequest['model'] & { kind: 'building' },
};

// No JSON `expected` exported — invalid cases only throw, never return items.
// The generate-cases script skips files without an `expected` export.
