# QSRL rules derived from NRM2 (2nd edition October 2021, RICS)

**ID:** `qsrl-nrm2@1.0`  
**Family:** boq  
**Derived from:** NRM2 — RICS (2nd edition October 2021)  

## Rounding

Mode: `2dp-half-up`  
Minimum one unit: false  
Scope: per-item  

## Rules

### GIRTH.CENTRELINE

**Source:** NRM2 Section 14 (masonry — all walling measured on centre line)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"centre-line"` |

### GIRTH.EXTERNAL

**Source:** NRM2 Section 14 (masonry — render/external face girth)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"external"` |

### HEIGHT.STOREY

**Source:** NRM2 Section 14 (masonry — wall height floor to ceiling)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `heightMethod` | `"storey"` |

### OPENINGS.WALLING

**Source:** NRM2 Section 14 item 1 Note 6 (no deduction for voids ≤ 0.50m²)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"external"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `500000` |
| `twoSided` | `false` |
| `reveals` | `false` |

### OPENINGS.WALLING.INT

**Source:** NRM2 Section 14 item 1 Note 6 (internal walling, same threshold)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"internal"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `500000` |
| `twoSided` | `true` |
| `reveals` | `false` |

### WALL.INT.BOTHFACES

**Source:** NRM2 Section 14 (internal blockwork, measured over both faces)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"internal-wall-both-faces"` |

### LINTEL.ENUMERATED

**Source:** NRM2 Section 14 item 12 / item 25 (lintels at opening perimeters)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `enumerated` | `true` |
| `openingScope` | `"all"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `500000` |

### ROOMS.PERIMETER

**Source:** NRM2 Section 28 (floor, wall, ceiling finishings — internal)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"room-perimeters"` |

### OPENINGS.PLASTER

**Source:** NRM2 Section 28 Note 3 p.257 (no deduction for voids ≤ 1m² in finishes)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"all"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `1000000` |
| `twoSided` | `true` |
| `reveals` | `true` |
| `frameAllowanceMm` | `0` |

### SCREED.NET

**Source:** NRM2 Section 28 Note 1 (area measured net in contact with base)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `measurementBasis` | `"net-floor-area"` |

### SKIRTING.DEDUCT_DOORS

**Source:** NRM2 Section 28 item 14 (skirtings — deduction at doorways)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `deductDoors` | `true` |

### FOUNDATION.CENTRELINE.VOL

**Source:** NRM2 Section 5 (excavating and filling — trench excavation)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `measurementBasis` | `"volume"` |
| `girthMethod` | `"centre-line"` |

## Items

| Code | Unit | Source | Rules |
|------|------|--------|-------|
| `WALL.BLOCK.EXT` | m2 | NRM2 Section 14.1 | GIRTH.CENTRELINE, HEIGHT.STOREY, OPENINGS.WALLING |
| `WALL.BLOCK.INT` | m2 | NRM2 Section 14.1 | WALL.INT.BOTHFACES, HEIGHT.STOREY, OPENINGS.WALLING.INT |
| `RENDER.EXT` | m2 | NRM2 Section 14.2 | GIRTH.EXTERNAL, HEIGHT.STOREY, OPENINGS.WALLING |
| `PLASTER.INT` | m2 | NRM2 Section 28 | ROOMS.PERIMETER, HEIGHT.STOREY, OPENINGS.PLASTER |
| `LINTEL` | nr | NRM2 Section 14.1 | LINTEL.ENUMERATED |
| `SCREED` | m2 | NRM2 Section 28 | SCREED.NET |
| `SKIRTING` | m | NRM2 Section 28 | ROOMS.PERIMETER, SKIRTING.DEDUCT_DOORS |
| `EXCAV.TRENCH` | m3 | NRM2 Section 5 | FOUNDATION.CENTRELINE.VOL |
| `CONC.FOUND` | m3 | NRM2 Section 5 | FOUNDATION.CENTRELINE.VOL |
