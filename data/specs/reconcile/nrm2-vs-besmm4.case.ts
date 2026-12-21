// nrm2-vs-besmm4 — Cross-standard reconciliation: NRM2 vs BESMM4 on the same
// 2-storey terraced unit (identical to multi-storey-terrace.case.ts model).
//
// The RL task: explain WHY BESMM4 and NRM2 give different answers.
// All diffs trace to a single cause: BESMM4 uses thresholdMm2=250 000 mm²
// for opening deductions vs NRM2's 500 000 mm².
//
// ── Why items differ ─────────────────────────────────────────────────────────
//   The sub-threshold UF window (w-uf-east2: 600×600 = 360 000 mm²) is:
//     NRM2: NOT deducted (360 000 NOT > 500 000)
//     BESMM4: DEDUCTED (360 000 > 250 000)
//
//   WALL.BLOCK.EXT (A>B: 165.51 > 165.15):
//     BESMM4 deducts w-uf-east2 from EXT wall → smaller area
//     causeParamKeys: ['thresholdMm2']
//
//   RENDER.EXT (A>B: 172.71 > 172.35): same reasoning
//     causeParamKeys: ['thresholdMm2']
//
//   PLASTER.INT (A<B: 252.12 < 252.30):
//     BESMM4 deducts w-uf-east2 from PLASTER base, BUT the reveal area
//     (2×600+600)×300 = 540 000 mm² EXCEEDS the opening area 360 000 mm²,
//     so net deduction is NEGATIVE → PLASTER.INT BESMM4 is LARGER than NRM2.
//     causeParamKeys: ['thresholdMm2']
//
//   LINTEL (A<B: 9 < 10):
//     BESMM4 enumerates w-uf-east2 as a lintel (360 000 > 250 000)
//     causeParamKeys: ['thresholdMm2']
//
// ── Expected reconcile output (encoded) ─────────────────────────────────────
//   Delta sign codes: equal=0, A>B=1, A<B=2, unit-mismatch=3
//   Matching items (5): WALL.BLOCK.INT, SCREED, SKIRTING, EXCAV.TRENCH, CONC.FOUND
//   Diffs (4): WALL.BLOCK.EXT(A>B), RENDER.EXT(A>B), PLASTER.INT(A<B), LINTEL(A<B)
// ─────────────────────────────────────────────────────────────────────────────

import type { BuildingModel, Storey } from '../../../src/types.js';

const groundFloor: Storey = {
  id: 'GF',
  storeyHeightMm: 3000n,
  internalWalls: [
    {
      id: 'wall-gf-ew1',
      thicknessMm: 150n,
      rooms: ['south-gf', 'north-gf'],
      segment: { startMm: { x: 300n, y: 4500n }, endMm: { x: 5700n, y: 4500n } },
    },
  ],
  openings: [
    { id: 'd-gf1',      hostWallId: 'ext-0',       widthMm: 900n, heightMm: 2100n, type: 'door',   distanceFromStartMm: 1500n },
    { id: 'w-gf-west',  hostWallId: 'ext-3',       widthMm: 900n, heightMm: 1200n, type: 'window', distanceFromStartMm: 2000n },
    { id: 'w-gf-east',  hostWallId: 'ext-1',       widthMm: 900n, heightMm: 1200n, type: 'window', distanceFromStartMm: 2000n },
    { id: 'd-gf-int',   hostWallId: 'wall-gf-ew1', widthMm: 900n, heightMm: 2100n, type: 'door',   distanceFromStartMm: 2000n },
  ],
  rooms: [
    { id: 'south-gf', outline: [{ x: 300n,  y: 300n  }, { x: 5700n, y: 300n  }, { x: 5700n, y: 4425n }, { x: 300n,  y: 4425n }] },
    { id: 'north-gf', outline: [{ x: 300n,  y: 4575n }, { x: 5700n, y: 4575n }, { x: 5700n, y: 8700n }, { x: 300n,  y: 8700n }] },
  ],
};

const upperFloor: Storey = {
  id: 'UF',
  storeyHeightMm: 3000n,
  internalWalls: [
    {
      id: 'wall-uf-ew1',
      thicknessMm: 100n,
      rooms: ['south-uf', 'mid-uf'],
      segment: { startMm: { x: 300n, y: 3000n }, endMm: { x: 5700n, y: 3000n } },
    },
    {
      id: 'wall-uf-ew2',
      thicknessMm: 100n,
      rooms: ['mid-uf', 'north-uf'],
      segment: { startMm: { x: 300n, y: 6000n }, endMm: { x: 5700n, y: 6000n } },
    },
  ],
  openings: [
    { id: 'w-uf-south',  hostWallId: 'ext-0',       widthMm: 900n, heightMm: 1200n, type: 'window', distanceFromStartMm: 2000n },
    { id: 'w-uf-north',  hostWallId: 'ext-2',       widthMm: 900n, heightMm: 1200n, type: 'window', distanceFromStartMm: 2000n },
    { id: 'w-uf-east1',  hostWallId: 'ext-1',       widthMm: 900n, heightMm: 1200n, type: 'window', distanceFromStartMm: 1500n },
    { id: 'w-uf-east2',  hostWallId: 'ext-1',       widthMm: 600n, heightMm: 600n,  type: 'window', distanceFromStartMm: 5000n },
    { id: 'd-uf-int1',   hostWallId: 'wall-uf-ew1', widthMm: 900n, heightMm: 2100n, type: 'door',   distanceFromStartMm: 2000n },
    { id: 'd-uf-int2',   hostWallId: 'wall-uf-ew2', widthMm: 900n, heightMm: 2100n, type: 'door',   distanceFromStartMm: 2000n },
  ],
  rooms: [
    { id: 'south-uf', outline: [{ x: 300n, y: 300n  }, { x: 5700n, y: 300n  }, { x: 5700n, y: 2950n }, { x: 300n, y: 2950n }] },
    { id: 'mid-uf',   outline: [{ x: 300n, y: 3050n }, { x: 5700n, y: 3050n }, { x: 5700n, y: 5950n }, { x: 300n, y: 5950n }] },
    { id: 'north-uf', outline: [{ x: 300n, y: 6050n }, { x: 5700n, y: 6050n }, { x: 5700n, y: 8700n }, { x: 300n, y: 8700n }] },
  ],
};

export const model: BuildingModel = {
  kind: 'building',
  storeyHeightMm: 3000n,
  externalOutline: [
    { x: 0n,    y: 0n    },
    { x: 6000n, y: 0n    },
    { x: 6000n, y: 9000n },
    { x: 0n,    y: 9000n },
  ],
  externalWallThicknessMm: 300n,
  internalWalls: groundFloor.internalWalls,
  openings:      groundFloor.openings,
  rooms:         groundFloor.rooms,
  foundation: { depthMm: 750n, widthMm: 600n },
  storeys: [groundFloor, upperFloor],
};

// Expected key format for reconcile: 'rulesetA|rulesetB'
export const expected = {
  'qsrl-nrm2|qsrl-besmm4': {
    // 4 diffs — all caused by thresholdMm2 difference (500 000 vs 250 000)
    'DIFF.WALL.BLOCK.EXT.SIGN':              { unit: 'nr' as const, quantity: '1', sourceRef: 'reconcile' },
    'DIFF.WALL.BLOCK.EXT.CAUSE.thresholdMm2': { unit: 'nr' as const, quantity: '1', sourceRef: 'BESMM4 OPENINGS.WALLING' },
    'DIFF.RENDER.EXT.SIGN':                  { unit: 'nr' as const, quantity: '1', sourceRef: 'reconcile' },
    'DIFF.RENDER.EXT.CAUSE.thresholdMm2':    { unit: 'nr' as const, quantity: '1', sourceRef: 'BESMM4 OPENINGS.WALLING' },
    'DIFF.PLASTER.INT.SIGN':                 { unit: 'nr' as const, quantity: '2', sourceRef: 'reconcile' },
    'DIFF.PLASTER.INT.CAUSE.thresholdMm2':   { unit: 'nr' as const, quantity: '1', sourceRef: 'BESMM4 OPENINGS.PLASTER' },
    'DIFF.LINTEL.SIGN':                      { unit: 'nr' as const, quantity: '2', sourceRef: 'reconcile' },
    'DIFF.LINTEL.CAUSE.thresholdMm2':        { unit: 'nr' as const, quantity: '1', sourceRef: 'BESMM4 LINTEL.ENUMERATED' },
    'MATCH.COUNT':                           { unit: 'nr' as const, quantity: '5', sourceRef: 'reconcile' },
    'DIFF.COUNT':                            { unit: 'nr' as const, quantity: '4', sourceRef: 'reconcile' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in multi-storey-terrace.case.ts',
  checkedBy: null as string | null,
  provisional: true,
};
