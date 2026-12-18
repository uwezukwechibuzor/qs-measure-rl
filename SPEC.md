# SPEC.md — qs-measure-rl Environment Contract

## 1. Request / Response API

```ts
measure(req: MeasureRequest): MeasureResult
```

### MeasureRequest

| Field    | Type                                        | Description                             |
|----------|---------------------------------------------|-----------------------------------------|
| family   | `'boq' \| 'area' \| 'costplan'`            | Which measurement family to apply       |
| ruleset  | `string`                                    | Ruleset id + version, e.g. `qsrl-nrm2@1.0` |
| model    | `BuildingModel \| AreaModel \| CostPlanInput` | Input discriminated by `family`       |

### MeasureResult

| Field   | Type                                                                       | Description                        |
|---------|----------------------------------------------------------------------------|------------------------------------|
| ruleset | `string`                                                                   | Echo of the requested ruleset id   |
| items   | `Record<string, { unit: Unit; quantity: string; sourceRef: string }>`      | Keyed by item code; quantity is a decimal string |

Quantities are decimal strings (never floats). An item with quantity `"0.00"` is included only
when the ruleset's `minimumOneUnit` is false; otherwise it is omitted.

---

## 2. The Three Families

### 2.1 Detailed Measurement — `boq`

Accepts a `BuildingModel`. Produces a Bill of Quantities: one entry per item code defined in the
ruleset (e.g. `WALL.BLOCK.EXT`, `LINTEL`, `PLASTER.INT`). Quantities are measured in the unit
declared in the ruleset item (m, m2, m3, nr, etc.).

The model is defined in integer mm throughout:
- `externalOutline` — rectilinear polygon (CCW) of external wall faces
- `externalWallThicknessMm` — uniform external wall thickness
- `internalWalls` — list of walls by their centre line, each with thickness and two room ids
- `openings` — doors/windows by host wall id, dimensions and type
- `rooms` — rectilinear polygons of internal spaces
- `foundation` — trench depth and width for substructure items
- `storeyHeightMm` — floor-to-ceiling height

### 2.2 Floor-Area Measurement — `area`

Accepts an `AreaModel`. Produces floor-area totals (GEA, GIA, NIA under `qsrl-cmp`; IPMS 1/2/3
under `qsrl-ipms`). Each floor is a separate plate. Areas are reported in m² as 2dp decimal strings.

### 2.3 Elemental Cost Planning — `costplan`

Accepts a `CostPlanInput`. Produces element totals, oncost lines and a grand total in minor
currency units (integer strings). Also reports cost per m² of GIFA.

---

## 3. The Ruleset Mechanism

Rulesets live in `rulesets/<id>.yaml`. They are **data, not code**: the engine interprets them;
no engine source file may branch on a ruleset id.

A ruleset may `extends` another. The loader deep-merges parent into child (child wins), resolves
the full chain, and validates that every item's `rules` list references rule ids that exist in the
merged ruleset. Circular extends chains are detected and thrown as `UNKNOWN_RULESET`.

### Status semantics

Every rule carries `status: draft | validated`. A rule becomes `validated` only when a qualified
QS records their sign-off in `VALIDATION.md`. An item's effective status is `validated` if and only
if all rules it references are validated. The grader exposes validation status per ruleset in its
output; `--mode release` skips cases tagged `provisional` (which are cases whose expected answers
depend on any draft rule).

---

## 4. Exact Arithmetic

- All linear dimensions are integers in mm (`bigint`).
- All areas are computed as `bigint` mm².
- All volumes are computed as `bigint` mm³.
- All cost figures are integers in minor currency units (e.g. pence).
- **No floating-point arithmetic** anywhere in `src/`. `Math.*`, `parseFloat`, and float literals
  are banned by ESLint.
- Rounding is applied exactly **once per item**, according to the ruleset's `rounding` block:
  - `2dp-half-up`: divide mm² by 1 000 000 (or mm by 1000), round to 2 decimal places half-up,
    return a string like `"12.35"`.
  - `whole-half-up`: divide and round to nearest whole unit half-up, return e.g. `"13"`.
  - `minimumOneUnit`: if the rounded result would be `"0"` or `"0.00"` but the raw quantity is
    non-zero, the item is reported as `"1"` or `"1.00"`.

---

## 5. Error Codes

All errors are thrown as `MeasureError` with a `code` field.

| Code                     | Thrown when                                                                 |
|--------------------------|-----------------------------------------------------------------------------|
| `UNKNOWN_RULESET`        | The ruleset id/version is not found, or a circular extends chain is detected |
| `RULESET_FAMILY_MISMATCH`| The `family` in the request does not match the ruleset's declared `family`  |
| `INVALID_MODEL`          | The model fails schema validation, or a ruleset rule reference is unresolved |
| `NON_RECTILINEAR`        | An outline polygon is not axis-aligned and rectilinear                      |
| `OPENING_OUT_OF_HOST`    | An opening's position/size extends beyond its host wall                     |
| `OPENINGS_OVERLAP`       | Two openings on the same wall overlap                                       |
| `ROOM_OUTSIDE_BUILDING`  | A room polygon extends beyond the building's internal envelope              |
| `UNSUPPORTED_FEATURE`    | The model uses a feature not yet implemented for the requested ruleset       |

---

## 6. Reward (implemented in Prompt 8)

```json
{
  "binary":   0 | 1,
  "granular": 0.0–1.0,
  "byFamily": { "boq": ..., "area": ..., "costplan": ... },
  "byRuleset": { "qsrl-nrm2": ..., ... },
  "byCategory": { "happy-path": ..., "cross-standard": ..., ... },
  "failed": [{ "case": "...", "ruleset": "...", "item": "...", "expected": "...", "actual": "...", "sourceRef": "..." }]
}
```

**Family weights:** `boq 0.50 · area 0.25 · costplan 0.25`.
Within `boq`, the `cross-standard` category carries **at least 30%** of the boq score.

`binary` = 1 iff every case in the selected mode is fully correct.
`granular` = Σ family_weight × mean_case_score, where case_score = fraction of items exactly right.

---

## 7. Release vs. Dev Grading

| Mode      | Cases included                        |
|-----------|---------------------------------------|
| `release` | Cases without `provisional: true`     |
| `dev`     | All cases                             |

A case is `provisional` if any rule that determines its expected answer has `status: draft`.
The case author sets the flag; the grader verifies it is consistent with the referenced rules.
