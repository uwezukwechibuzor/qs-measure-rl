// Public type definitions for the QSRL measurement task.
// All integer fields are BigInt (mm, mm², pence). No floats in src/.

export type Family = 'boq' | 'area' | 'costplan' | 'boq-extract' | 'boq-extract-dxf';

export type Unit = 'm' | 'm2' | 'm3' | 'nr' | 't' | 'kg' | 'l' | 'h' | 'sum';

export interface Point {
  x: bigint;
  y: bigint;
}

// ── BuildingModel ─────────────────────────────────────────────────────────────

export type OpeningType = 'door' | 'window' | 'borrowed-light';

export interface Opening {
  id: string;
  hostWallId: string;
  widthMm: bigint;
  heightMm: bigint;
  type: OpeningType;
  frameAllowanceMm?: bigint;
  distanceFromStartMm: bigint;
}

export interface InternalWall {
  id: string;
  thicknessMm: bigint;
  rooms: [string, string];
  segment?: { startMm: Point; endMm: Point };
}

export interface Room {
  id: string;
  outline: Point[];
}

export interface BuildingModel {
  kind: 'building';
  storeyHeightMm: bigint;
  externalOutline: Point[];
  externalWallThicknessMm: bigint;
  internalWalls: InternalWall[];
  openings: Opening[];
  rooms: Room[];
  foundation: { depthMm: bigint; widthMm: bigint };
}

// ── AreaModel ─────────────────────────────────────────────────────────────────

export type ElementTag =
  | 'column'
  | 'structural-wall'
  | 'stair-core'
  | 'lift-shaft'
  | 'plant-room'
  | 'toilet-block'
  | 'corridor'
  | 'entrance-hall'
  | 'balcony'
  | 'covered-terrace'
  | 'internal-partition'
  | 'recessed-entrance';

export interface AreaElement {
  id: string;
  tag: ElementTag;
  areaMm2: bigint;
  headroomMm?: bigint;
}

export interface FloorPlate {
  id: string;
  externalOutline: Point[];
  externalWallThicknessMm: bigint;
  elements: AreaElement[];
}

export interface AreaModel {
  kind: 'area';
  floors: FloorPlate[];
}

// ── CostPlanInput ─────────────────────────────────────────────────────────────

export interface CostPlanElement {
  code: string;
  quantity: string;
  unit: Unit;
  ratePence: bigint;
  notes?: string;
}

export interface CostPlanInput {
  kind: 'costplan';
  gifaMm2: bigint;
  elements: CostPlanElement[];
}

// ── DrawingDescription ────────────────────────────────────────────────────────

export interface DrawingDescription {
  kind: 'drawing-description';
  text: string;
}

// ── DxfDrawing ────────────────────────────────────────────────────────────────
// ASCII DXF file content (R12-compatible). Coordinates in mm (INSUNITS=4).
// See TASK.md §"DXF Drawing extraction" for the canonical layer naming convention.

export interface DxfDrawing {
  kind: 'dxf';
  content: string;
}

// ── Public API ────────────────────────────────────────────────────────────────

export interface MeasureRequest {
  family: Family;
  ruleset: string;
  model: BuildingModel | AreaModel | CostPlanInput | DrawingDescription | DxfDrawing;
}

export interface MeasureResult {
  ruleset: string;
  items: Record<string, { unit: Unit; quantity: string; sourceRef: string }>;
}
