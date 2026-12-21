export type Family = 'boq' | 'area' | 'costplan' | 'boq-extract' | 'boq-extract-dxf' | 'reconcile';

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

// Per-storey data for multi-storey buildings.
// Each storey shares the same externalOutline and externalWallThicknessMm as its BuildingModel.
export interface Storey {
  id: string;
  storeyHeightMm: bigint;
  internalWalls: InternalWall[];
  openings: Opening[];
  rooms: Room[];
}

export interface BuildingModel {
  kind: 'building';
  storeyHeightMm: bigint;          // ground-floor height; used if storeys is absent
  externalOutline: Point[];        // CCW polygon of external wall faces (same for all storeys)
  externalWallThicknessMm: bigint;
  internalWalls: InternalWall[];   // ground-floor walls; used if storeys is absent
  openings: Opening[];             // ground-floor openings; used if storeys is absent
  rooms: Room[];                   // ground-floor rooms; used if storeys is absent
  foundation: {
    depthMm: bigint;
    widthMm: bigint;  // trench width
  };
  storeys?: Storey[];  // if present, overrides top-level internalWalls/openings/rooms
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
  content: string;   // full DXF ASCII text
  tolerant?: boolean; // if true: accept lowercase layers, metre coordinates, missing annotations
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

// ── Reconcile API ─────────────────────────────────────────────────────────────
// Cross-standard reconciliation: explains WHY two rulesets produce different
// quantities for the same building model.

export interface ReconcileRequest {
  rulesetA: string;
  rulesetB: string;
  model: BuildingModel;
}

export interface ReconcileDiff {
  itemCode: string;
  unitA: Unit;
  unitB: Unit;
  quantityA: string;
  quantityB: string;
  causeParamKeys: string[];  // ruleset param keys responsible for the difference
  deltaSign: 'A>B' | 'A<B' | 'equal' | 'unit-mismatch';
}

export interface ReconcileResult {
  rulesetA: string;
  rulesetB: string;
  diffs: ReconcileDiff[];
  matching: string[];  // item codes with identical quantities and units in both rulesets
}
