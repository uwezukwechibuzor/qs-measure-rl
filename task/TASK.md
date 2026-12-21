# QSRL Measurement Task

Implement `measure(req)` in `measure.ts`. Given a building model and a named
ruleset, return the correct bill-of-quantities, floor-area, or cost-plan items.

## Measure function signature

```typescript
import type { MeasureRequest, MeasureResult } from './types.js';

export function measure(req: MeasureRequest): MeasureResult { ... }
```

`MeasureRequest` has three fields:

| field | type | description |
|---|---|---|
| `family` | `'boq' \| 'area' \| 'costplan' \| 'boq-extract' \| 'boq-extract-dxf'` | measurement family |
| `ruleset` | `string` | ruleset id, e.g. `'qsrl-nrm2'` |
| `model` | `BuildingModel \| AreaModel \| CostPlanInput \| DrawingDescription \| DxfDrawing` | input model |

`MeasureResult` has two fields:

| field | type | description |
|---|---|---|
| `ruleset` | `string` | echo `"<id>@<version>"` |
| `items` | `Record<string, ItemResult>` | computed items keyed by item code |

Each `ItemResult`:

| field | type |
|---|---|
| `unit` | `Unit` — `'m' \| 'm2' \| 'm3' \| 'nr' \| 'sum'` |
| `quantity` | `string` — formatted per ruleset rounding mode |
| `sourceRef` | `string` — copied from the ruleset item unchanged |

## Rulesets

Each ruleset is a YAML file (see `rulesets/*.yaml`) that declares:
- `family` — the measurement family it belongs to
- `rules` — named rules with `params`
- `items` — item codes, units, and which rules apply
- `oncosts` — (costplan only) ordered percentage additions

Generated markdown documentation is in `rulesets/*.md`.

## Quantity formatting

Rounding is `2dp-half-up` and `scope: per-item` for all current rulesets.
- `m`, `m2`, `m3` → format with 2 decimal places, e.g. `"42.96"`
- `nr` → format as whole number string, e.g. `"3"`
- `sum` → format as whole integer string (pence), e.g. `"837500"`

## Families

### BOQ (`boq`)

Model: `BuildingModel` with `externalOutline` (mm), `externalWallThicknessMm`,
`internalWalls`, `openings`, `rooms`, `foundation`.

Key rules:
- `girthMethod: 'centre-line'` → girth = perimeterMm − 4 × wallThicknessMm
- `girthMethod: 'external'` → girth = perimeterMm (no deduction)
- `deductMethod: 'gt-threshold'` → deduct openings whose area > thresholdMm2
- `twoSided: true` → internal openings deducted from both faces
- `reveals: true` → reveal area (jambs + soffit) restored after deduction

### Area (`area`)

Model: `AreaModel` with `floors` (each `FloorPlate` has `externalOutline`,
`externalWallThicknessMm`, `elements`).

Key rules:
- `baseArea: 'external'` → start from external area (GEA / IPMS 1)
- `baseArea: 'internal'` → subtract wall area = (perimeter − 4t) × t
- `addTags` → element tags whose areas are added to the base
- `subtractTags` → element tags whose areas are subtracted
- `headroomThresholdMm` → elements with `headroomMm < threshold` are excluded

### Cost plan (`costplan`)

Model: `CostPlanInput` with `gifaMm2` and `elements` (code, quantity string, unit, ratePence bigint).

Oncosts are applied in the declared `order`. Each oncost's `appliesTo` lists the
prior line codes whose amounts form its base. Round each oncost half-up to the
nearest whole pence before computing the next line.

Summary lines always present: `WORKS.SUBTOTAL`, `COST.EX.INFLATION`, `COST.TOTAL`, `COST.PER.M2`.

## Arithmetic rules

- Use `BigInt` for all integer mm, mm², and pence values.
- No `Math.*`, no `parseFloat`, no floating-point rounding.
- All division is half-up: `q = n/d; r = n%d; if (r*2n >= d) q++`.
- Round **once per item**, never re-round an already-rounded value.

### Extract (`boq-extract`)

Model: `DrawingDescription` with `kind: 'drawing-description'` and `text` — a
free-text measurement schedule in the format shown in `examples/`.

Your implementation must:
1. Parse the description text to extract the building geometry, openings, and
   foundation dimensions.
2. Construct a `BuildingModel` from the parsed data.
3. Call your BOQ measurement logic with the constructed model and the given ruleset.

The description text uses these conventions:
- Dimensions are in integer mm with space as the thousands separator (e.g. `9 000`).
- `External plan: W × D mm` gives the E-W × N-S plan dimensions to outer wall faces.
- `Storey height: H mm` gives the full storey height.
- `External wall thickness: T mm` gives the uniform external wall thickness.
- Internal walls are described as `Wall X: N-S|E-W, centreline [xy] = C mm from [west|south] face, thickness T mm`.
- Foundation: `depth D mm, trench width W mm`.
- Openings are grouped under elevation sections (`South elevation`, `East elevation`, etc.)
  or internal wall sections (`Wall X`), each with `N no. W × H mm window|door` lines.

The standard measurement rules (threshold deductions, reveals, centre-line girth,
internal wall two-sided measurement, etc.) all apply — the same as for the `boq` family.

### DXF Drawing extraction (`boq-extract-dxf`)

Model: `DxfDrawing` with `kind: 'dxf'` and `content` — an ASCII DXF R12-compatible
string.  All coordinates are in millimetres (`$INSUNITS = 4`).

Your implementation must:
1. Parse the DXF entity list to extract the building geometry and annotations.
2. Construct a `BuildingModel` from the parsed data.
3. Call your BOQ measurement logic with the constructed model and the given ruleset.

**Canonical layer naming convention:**

| Layer name pattern | Entity | Meaning |
|---|---|---|
| `EXT-WALLS` | `LWPOLYLINE` (closed, CCW) | External wall outer-face outline |
| `INT-WALL-{id}-{thickness}` | `LINE` | Internal wall centre line; `id` → `wall-{id}` |
| `EXT-OPEN-{w}-{TYPE}-{W}x{H}` | `INSERT` | External opening on wall `w` (0=south … 3=west) |
| `INT-OPEN-{id}-{TYPE}-{W}x{H}` | `INSERT` | Opening on internal wall `wall-{id}` |
| `BLDG-STOREY` | `TEXT` (group code 1) | Storey height in mm |
| `BLDG-EXT-T` | `TEXT` (group code 1) | External wall thickness in mm |
| `BLDG-FOUND` | `TEXT` (group code 1) | `DEPTH:nnn,WIDTH:nnn` strip foundation |

`TYPE` is `WINDOW` or `DOOR` (case-insensitive); `W` and `H` are integer mm widths and heights.

**distanceFromStart** for external openings is derived from the INSERT world position:
- Wall 0 (south, →): `dist = INSERT_X`
- Wall 1 (east,  ↑): `dist = INSERT_Y`
- Wall 2 (north, ←): `dist = buildingWidth − INSERT_X`
- Wall 3 (west,  ↓): `dist = buildingDepth − INSERT_Y`

For internal NS walls: `dist = INSERT_Y − segment.startMm.y`; for EW walls: `dist = INSERT_X − segment.startMm.x`.

**DXF coordinate strings** may be floating-point (e.g. `"4500.0"`). Convert to BigInt mm by rounding half-up using string arithmetic — do not use `parseFloat` or `Math.*`.

The measurement rules are the same as `boq` and `boq-extract` once the model is built.

## Scoring

Your `measure()` is called once per (case, ruleset) pair. Each item is compared
exactly (quantity string + unit code). Your score is the fraction of items
exactly correct. Family weights: BOQ 30%, extract 10%, DXF extract 15%, area 25%, cost-plan 20%.

## Examples

See `examples/` for worked cases showing model → expected items.
Study the dimension-sheet comments in the TypeScript source to understand
how expected values are hand-derived.
