export type Family = 'boq' | 'area' | 'costplan';

export type Unit = 'm' | 'm2' | 'm3' | 'nr' | 't' | 'kg' | 'l' | 'h' | 'sum';

export interface Point {
  x: bigint;
  y: bigint;
}

// ── BuildingModel ─────────────────────────────────────────────────────────────
// Integer-mm rectilinear single-storey building model.
// Completed progressively across Prompts 2–5.

export type OpeningType = 'door' | 'window' | 'borrowed-light';

export interface Opening {
  id: string;
  hostWallId: string;
  widthMm: bigint;
  heightMm: bigint;
  type: OpeningType;
  frameAllowanceMm?: bigint;
  distanceFromStartMm: bigint;  // near edge of opening measured from wall start along the wall
}

export interface InternalWall {
  id: string;
  thicknessMm: bigint;
  rooms: [string, string];  // [room-a id, room-b id]
  segment?: { startMm: Point; endMm: Point };  // centreline; required for BOQ measurement
}

export interface Room {
  id: string;
  outline: Point[];  // CCW, integer mm, axis-aligned rectilinear
}

export interface BuildingModel {
  kind: 'building';
  storeyHeightMm: bigint;
  externalOutline: Point[];        // CCW polygon of external wall faces
  externalWallThicknessMm: bigint;
  internalWalls: InternalWall[];
  openings: Opening[];
  rooms: Room[];
  foundation: {
    depthMm: bigint;
    widthMm: bigint;  // trench width
  };
}

// ── AreaModel ─────────────────────────────────────────────────────────────────
// Floor-plate model for area measurement (Prompt 6).
export interface AreaModel {
  kind: 'area';
}

// ── CostPlanInput ─────────────────────────────────────────────────────────────
// Elemental cost plan input (Prompt 7).
export interface CostPlanInput {
  kind: 'costplan';
}

// ── Public API ────────────────────────────────────────────────────────────────

export interface MeasureRequest {
  family: Family;
  ruleset: string;  // e.g. "qsrl-nrm2@1.0"
  model: BuildingModel | AreaModel | CostPlanInput;
}

export interface MeasureResult {
  ruleset: string;
  items: Record<string, { unit: Unit; quantity: string; sourceRef: string }>;
}
