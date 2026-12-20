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
| `family` | `'boq' \| 'area' \| 'costplan' \| 'boq-extract'` | measurement family |
| `ruleset` | `string` | ruleset id, e.g. `'qsrl-nrm2'` |
| `model` | `BuildingModel \| AreaModel \| CostPlanInput \| DrawingDescription` | input model |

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

## Scoring

Your `measure()` is called once per (case, ruleset) pair. Each item is compared
exactly (quantity string + unit code). Your score is the fraction of items
exactly correct. Family weights: BOQ 35%, extract 15%, area 25%, cost-plan 25%.

## Examples

See `examples/` for worked cases showing model → expected items.
Study the dimension-sheet comments in the TypeScript source to understand
how expected values are hand-derived.
