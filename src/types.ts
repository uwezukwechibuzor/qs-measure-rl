export type Family = 'boq' | 'area' | 'costplan' | 'boq-extract' | 'boq-extract-dxf';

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
// Floor-plate model for area measurement.
// All areas in integer mm²; all lengths in integer mm.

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
  areaMm2: bigint;         // measured area of this element
  headroomMm?: bigint;     // actual headroom above this element; triggers exclusion if below ruleset threshold
}

export interface FloorPlate {
  id: string;
  externalOutline: Point[];        // CCW, external face of perimeter walls
  externalWallThicknessMm: bigint;
  elements: AreaElement[];         // tagged internal and external elements
}

export interface AreaModel {
  kind: 'area';
  floors: FloorPlate[];
}

// ── CostPlanInput ─────────────────────────────────────────────────────────────
// Elemental cost plan input for NRM1-style cost planning.
// All monetary values are integer minor currency units (pence).

export interface CostPlanElement {
  code: string;        // NRM1 element code, e.g. "2.5"
  quantity: string;    // decimal string (from dimension-sheet), e.g. "123.45"
  unit: Unit;
  ratePence: bigint;   // rate in integer minor currency units per unit
  notes?: string;
}

export interface CostPlanInput {
  kind: 'costplan';
  gifaMm2: bigint;              // Gross Internal Floor Area in integer mm²
  elements: CostPlanElement[];
}

// ── DrawingDescription ────────────────────────────────────────────────────────
// Free-text description of a building from a measurement schedule.
// Used by the boq-extract family; parsed into a BuildingModel before measurement.

export interface DrawingDescription {
  kind: 'drawing-description';
  text: string;
}

// ── DxfDrawing ────────────────────────────────────────────────────────────────
// ASCII DXF file content (R12-compatible).  Used by the boq-extract-dxf family.
// Coordinates must be in millimetres (DXF INSUNITS = 4).
// See canonical layer naming convention in src/families/boq-extract-dxf/dxf-parser.ts.

export interface DxfDrawing {
  kind: 'dxf';
  content: string;  // full DXF ASCII text
}

// ── Public API ────────────────────────────────────────────────────────────────

export interface MeasureRequest {
  family: Family;
  ruleset: string;  // e.g. "qsrl-nrm2@1.0"
  model: BuildingModel | AreaModel | CostPlanInput | DrawingDescription | DxfDrawing;
}

export interface MeasureResult {
  ruleset: string;
  items: Record<string, { unit: Unit; quantity: string; sourceRef: string }>;
}
