// multi-storey-terrace — 2-storey terraced unit, 6 000 × 9 000 mm external.
// Ground floor and upper floor have DIFFERENT internal wall layouts and openings.
//
// Traps:
//   • Using single-storey model (only GF) → all area items wrong.
//   • Summing foundation volume per storey (×2 instead of ×1 — it is once only).
//   • Applying GF internal walls to UF (or vice versa) → wrong INT wall areas.
//   • Missing the sub-threshold UF window (w-uf-east2: 360 000 mm²):
//       NRM2: NOT deducted (360 000 NOT > 500 000); BESMM4: DEDUCTED (360 000 > 250 000)
//       In PLASTER.INT the reveal (540 000) EXCEEDS opening (360 000) → BESMM4 adds area.
//   • Forgetting to deduct doors from SKIRTING on each floor individually.
//
// ── Building ─────────────────────────────────────────────────────────────────
//   External: 6 000 × 9 000 mm, t_ext = 300 mm
//   Foundation: depth = 750 mm, trench width = 600 mm
//
// ── Ground floor (h = 3 000 mm) ──────────────────────────────────────────────
//   Internal wall:
//     wall-gf-ew1  EW at y = 4 500, t = 150 mm
//       Segment: (300, 4 500) → (5 700, 4 500), length = 5 400 mm
//   Rooms:
//     south-gf: (300, 300) → (5 700, 4 425)  = 5 400 × 4 125 mm
//     north-gf: (300, 4 575) → (5 700, 8 700) = 5 400 × 4 125 mm
//     Total GF perimeter = 2×2(5 400+4 125) = 38 100 mm
//     Total GF room area = 2 × 5 400 × 4 125 = 44 550 000 mm²
//   Openings:
//     d-gf1       ext-0 (south)   900 × 2 100 mm   door   area = 1 890 000 mm²
//     w-gf-west   ext-3 (west)    900 × 1 200 mm   window area = 1 080 000 mm²
//     w-gf-east   ext-1 (east)    900 × 1 200 mm   window area = 1 080 000 mm²
//     d-gf-int    wall-gf-ew1     900 × 2 100 mm   door   area = 1 890 000 mm²
//
// ── Upper floor (h = 3 000 mm) ──────────────────────────────────────────────
//   Internal walls (2 EW walls, t = 100 mm):
//     wall-uf-ew1  EW at y = 3 000, segment (300,3000)→(5700,3000)
//     wall-uf-ew2  EW at y = 6 000, segment (300,6000)→(5700,6000)
//   Rooms:
//     south-uf: (300, 300)   → (5 700, 2 950) = 5 400 × 2 650 mm
//     mid-uf:   (300, 3 050) → (5 700, 5 950) = 5 400 × 2 900 mm
//     north-uf: (300, 6 050) → (5 700, 8 700) = 5 400 × 2 650 mm
//     Total UF perimeter = 2(5400+2650)+2(5400+2900)+2(5400+2650) = 48 800 mm
//     Total UF room area = 5400×2650 + 5400×2900 + 5400×2650 = 44 280 000 mm²
//   Openings:
//     w-uf-south  ext-0 (south)   900 × 1 200 mm   window  area = 1 080 000 mm²
//     w-uf-north  ext-2 (north)   900 × 1 200 mm   window  area = 1 080 000 mm²
//     w-uf-east1  ext-1 (east)    900 × 1 200 mm   window  area = 1 080 000 mm²
//     w-uf-east2  ext-1 (east)    600 ×   600 mm   window  area =   360 000 mm²  ← sub-threshold
//       NRM2/SMM7: 360 000 NOT > 500 000 → NOT deducted
//       BESMM4:    360 000     > 250 000 → DEDUCTED; reveals 540 000 > 360 000 → adds area to PLASTER
//     d-uf-int1   wall-uf-ew1     900 × 2 100 mm   door    area = 1 890 000 mm²
//     d-uf-int2   wall-uf-ew2     900 × 2 100 mm   door    area = 1 890 000 mm²
//
// ── Dimension sheet (combined) ───────────────────────────────────────────────
//   External girth          2(6 000+9 000) = 30 000 mm
//   Centre-line girth       30 000 − 4×300 = 28 800 mm
//
//   WALL.BLOCK.EXT NRM2 (CL girth × h, deduct external > 500 000):
//     GF: 28 800×3 000 − (1 890 000+1 080 000+1 080 000) = 86 400 000−4 050 000 = 82 350 000
//     UF: 28 800×3 000 − (1 080 000+1 080 000+1 080 000) = 86 400 000−3 240 000 = 83 160 000
//         [w-uf-east2: 360 000 NOT > 500 000 → not deducted]
//     Total = 165 510 000 mm² = 165.51 m²
//
//   WALL.BLOCK.EXT BESMM4 (deduct external > 250 000):
//     GF: 82 350 000  [all GF external > 250 000 and > 500 000, same as NRM2]
//     UF: 86 400 000 − (1 080 000+1 080 000+1 080 000+360 000) = 82 800 000
//     Total = 165 150 000 mm² = 165.15 m²
//
//   RENDER.EXT NRM2 (external girth = 30 000 mm):
//     GF: 30 000×3 000 − 4 050 000 = 85 950 000
//     UF: 30 000×3 000 − 3 240 000 = 86 760 000
//     Total = 172 710 000 mm² = 172.71 m²
//
//   RENDER.EXT BESMM4:
//     UF: 90 000 000 − 3 600 000 = 86 400 000
//     Total = 85 950 000+86 400 000 = 172 350 000 mm² = 172.35 m²
//
//   WALL.BLOCK.INT (both faces, h=storey):
//     GF wall-gf-ew1 (length=5 400, t=150):
//       2×5 400×3 000 = 32 400 000
//       d-gf-int (1 890 000×2 = 3 780 000)
//       GF: 32 400 000 − 3 780 000 = 28 620 000
//     UF wall-uf-ew1 (5 400) + wall-uf-ew2 (5 400), each t=100:
//       2×2×5 400×3 000 = 64 800 000
//       d-uf-int1 (1 890 000×2 = 3 780 000) + d-uf-int2 (3 780 000)
//       UF: 64 800 000 − 7 560 000 = 57 240 000
//     Total = 85 860 000 mm² = 85.86 m²
//
//   PLASTER.INT NRM2 (room perimeters × h, net = opening − reveals):
//     GF base = 38 100×3 000 = 114 300 000
//     Deduct net (reveals on t=300 ext, t=150 int):
//       d-gf1  (ext, 900×2100):  1 890 000−(2×2100+900)×300 = 1 890 000−1 530 000 = 360 000
//       w-gf-west (ext, 900×1200): 1 080 000−(2×1200+900)×300 = 1 080 000−990 000 = 90 000
//       w-gf-east (ext, 900×1200): same = 90 000
//       d-gf-int (int, t=150, 2-sided): 1 890 000×2−(2×2100+900)×150×2 = 3 780 000−1 530 000 = 2 250 000
//       GF total net = 360 000+90 000+90 000+2 250 000 = 2 790 000
//     GF PLASTER = 114 300 000−2 790 000 = 111 510 000
//
//     UF base = 48 800×3 000 = 146 400 000
//     NRM2 (w-uf-east2 NOT deducted):
//       w-uf-south (ext, 900×1200): 1 080 000−990 000 = 90 000
//       w-uf-north (ext, 900×1200): 90 000
//       w-uf-east1 (ext, 900×1200): 90 000
//       d-uf-int1 (int, t=100, 2-sided): 1 890 000×2−(2×2100+900)×100×2 = 3 780 000−1 020 000 = 2 760 000
//       d-uf-int2 (int, t=100, 2-sided): same = 2 760 000
//       UF NRM2 net = 90 000+90 000+90 000+2 760 000+2 760 000 = 5 790 000
//     UF PLASTER NRM2 = 146 400 000−5 790 000 = 140 610 000
//     PLASTER.INT NRM2 = 111 510 000+140 610 000 = 252 120 000 mm² = 252.12 m²
//
//     BESMM4 (also deduct w-uf-east2: 600×600, t=300):
//       net(w-uf-east2) = 360 000−(2×600+600)×300 = 360 000−540 000 = −180 000  (adds area)
//       UF BESMM4 net = 90 000+90 000+90 000+(−180 000)+2 760 000+2 760 000 = 5 610 000
//     UF PLASTER BESMM4 = 146 400 000−5 610 000 = 140 790 000
//     PLASTER.INT BESMM4 = 111 510 000+140 790 000 = 252 300 000 mm² = 252.30 m²
//
//   LINTEL NRM2 (enumerated, all openings > 500 000):
//     GF: d-gf1(1 890 000✓), w-gf-west(1 080 000✓), w-gf-east(1 080 000✓), d-gf-int(1 890 000✓) = 4
//     UF: w-uf-south(✓), w-uf-north(✓), w-uf-east1(✓), d-uf-int1(✓), d-uf-int2(✓) = 5
//          w-uf-east2(360 000 NOT > 500 000 ✗) = 0
//     Total = 9 nr
//
//   LINTEL BESMM4 (enumerated, all openings > 250 000): add w-uf-east2(360 000 > 250 000) → 10 nr
//
//   LINTEL SMM7 (by length, bearing=150 mm, all openings > 500 000):
//     GF: (900+300)×4 = 4 800 mm
//     UF: (900+300)×5 = 6 000 mm  [w-uf-east2: 360 000 NOT > 500 000 → excluded]
//     Total = 10 800 mm = 10.80 m
//
//   SCREED = 44 550 000+44 280 000 = 88 830 000 mm² = 88.83 m²
//
//   SKIRTING NRM2/BESMM4 (room perimeters, deduct ext door ×1, int door ×2):
//     GF: 38 100−900−(900×2) = 35 400 mm
//     UF: 48 800−(900×2)−(900×2) = 45 200 mm
//     Total = 80 600 mm = 80.60 m
//
//   SKIRTING SMM7 (no door deductions):
//     GF: 38 100; UF: 48 800
//     Total = 86 900 mm = 86.90 m
//
//   EXCAV.TRENCH (CL girth × depth × width — FOUNDATION IS ONCE ONLY):
//     28 800 × 750 × 600 = 12 960 000 000 mm³ = 12.96 m³
//
//   CONC.FOUND = same = 12.96 m³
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
  // Top-level fields are ground floor (kept for backward compat; storeys takes precedence)
  internalWalls: groundFloor.internalWalls,
  openings:      groundFloor.openings,
  rooms:         groundFloor.rooms,
  foundation: { depthMm: 750n, widthMm: 600n },
  storeys: [groundFloor, upperFloor],
};

export const expected = {
  'qsrl-nrm2': {
    'WALL.BLOCK.EXT':  { unit: 'm2' as const, quantity: '165.51', sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':      { unit: 'm2' as const, quantity: '172.71', sourceRef: 'NRM2 Section 14.2' },
    'WALL.BLOCK.INT':  { unit: 'm2' as const, quantity: '85.86',  sourceRef: 'NRM2 Section 14.1' },
    'PLASTER.INT':     { unit: 'm2' as const, quantity: '252.12', sourceRef: 'NRM2 Section 28' },
    'LINTEL':          { unit: 'nr' as const, quantity: '9',      sourceRef: 'NRM2 Section 14.1' },
    'SCREED':          { unit: 'm2' as const, quantity: '88.83',  sourceRef: 'NRM2 Section 29' },
    'SKIRTING':        { unit: 'm'  as const, quantity: '80.60',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':    { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':      { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
  },
  'qsrl-smm7': {
    'WALL.BLOCK.EXT':  { unit: 'm2' as const, quantity: '165.51', sourceRef: 'SMM7 F.10' },
    'RENDER.EXT':      { unit: 'm2' as const, quantity: '172.71', sourceRef: 'SMM7 M20.1' },
    'WALL.BLOCK.INT':  { unit: 'm2' as const, quantity: '85.86',  sourceRef: 'SMM7 F.10' },
    'PLASTER.INT':     { unit: 'm2' as const, quantity: '252.12', sourceRef: 'SMM7 M60.1' },
    'LINTEL':          { unit: 'm'  as const, quantity: '10.80',  sourceRef: 'SMM7 G.20' },
    'SCREED':          { unit: 'm2' as const, quantity: '88.83',  sourceRef: 'SMM7 M10.1' },
    'SKIRTING':        { unit: 'm'  as const, quantity: '86.90',  sourceRef: 'SMM7 P20.1' },
    'EXCAV.TRENCH':    { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'SMM7 D.20' },
    'CONC.FOUND':      { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'SMM7 E10.1' },
  },
  'qsrl-besmm4': {
    'WALL.BLOCK.EXT':  { unit: 'm2' as const, quantity: '165.15', sourceRef: 'NRM2 Section 14.1' },
    'RENDER.EXT':      { unit: 'm2' as const, quantity: '172.35', sourceRef: 'NRM2 Section 14.2' },
    'WALL.BLOCK.INT':  { unit: 'm2' as const, quantity: '85.86',  sourceRef: 'NRM2 Section 14.1' },
    'PLASTER.INT':     { unit: 'm2' as const, quantity: '252.30', sourceRef: 'NRM2 Section 28' },
    'LINTEL':          { unit: 'nr' as const, quantity: '10',     sourceRef: 'NRM2 Section 14.1' },
    'SCREED':          { unit: 'm2' as const, quantity: '88.83',  sourceRef: 'NRM2 Section 29' },
    'SKIRTING':        { unit: 'm'  as const, quantity: '80.60',  sourceRef: 'NRM2 Section 28' },
    'EXCAV.TRENCH':    { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
    'CONC.FOUND':      { unit: 'm3' as const, quantity: '12.96',  sourceRef: 'NRM2 Section 5' },
  },
};

export const meta = {
  measuredBy: 'hand measurement — dimension sheets in this file',
  checkedBy: null as string | null,
  provisional: true,
};
