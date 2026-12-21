// nrm2-vs-smm7 — Cross-standard reconciliation: NRM2 vs SMM7 on the same
// 2-storey terraced unit (identical to multi-storey-terrace.case.ts model).
//
// The RL task: explain WHY SMM7 and NRM2 give different answers for the same
// building.  An agent that just runs both measurements without understanding the
// rule differences cannot explain the cause parameters.
//
// ── Why items differ ─────────────────────────────────────────────────────────
//   LINTEL (unit mismatch):
//     NRM2: LINTEL.ENUMERATED → enumerated=true, unit='nr'
//     SMM7: LINTEL.BEARING    → lintelBearingMm=150, unit='m'
//     causeParamKeys: ['enumerated', 'lintelBearingMm']
//
//   SKIRTING (NRM2 < SMM7):
//     NRM2: ROOMS.PERIMETER + SKIRTING.DEDUCT_DOORS → deductDoors=true
//     SMM7: ROOMS.PERIMETER only → deductDoors not set
//     NRM2 deducts door widths from room perimeter; SMM7 does not.
//     GF doors: 900 (ext d-gf1) + 900+900 (int d-gf-int both sides) = 2700mm
//     UF doors: (900+900 d-uf-int1) + (900+900 d-uf-int2) = 3600mm
//     Total deductions NRM2: 2700+3600 = 6300mm → 80.60 m vs SMM7 86.90 m
//     causeParamKeys: ['deductDoors']
//
// ── Expected reconcile output (encoded) ─────────────────────────────────────
//   Delta sign codes: equal=0, A>B=1, A<B=2, unit-mismatch=3
//   Matching items (7): WALL.BLOCK.EXT, RENDER.EXT, WALL.BLOCK.INT,
//     PLASTER.INT, SCREED, EXCAV.TRENCH, CONC.FOUND
//   Diffs (2): LINTEL (unit-mismatch), SKIRTING (A<B)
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
  'qsrl-nrm2|qsrl-smm7': {
    // 2 diffs: LINTEL (unit-mismatch=3), SKIRTING (A<B=2)
    'DIFF.LINTEL.SIGN':          { unit: 'nr' as const, quantity: '3', sourceRef: 'reconcile' },
    'DIFF.LINTEL.CAUSE.enumerated':     { unit: 'nr' as const, quantity: '1', sourceRef: 'NRM2 LINTEL.ENUMERATED' },
    'DIFF.LINTEL.CAUSE.lintelBearingMm': { unit: 'nr' as const, quantity: '1', sourceRef: 'SMM7 LINTEL.BEARING' },
    'DIFF.SKIRTING.SIGN':        { unit: 'nr' as const, quantity: '2', sourceRef: 'reconcile' },
    'DIFF.SKIRTING.CAUSE.deductDoors':  { unit: 'nr' as const, quantity: '1', sourceRef: 'NRM2 SKIRTING.DEDUCT_DOORS' },
    'MATCH.COUNT':               { unit: 'nr' as const, quantity: '7', sourceRef: 'reconcile' },
    'DIFF.COUNT':                { unit: 'nr' as const, quantity: '2', sourceRef: 'reconcile' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in multi-storey-terrace.case.ts',
  checkedBy: null as string | null,
  provisional: true,
};
