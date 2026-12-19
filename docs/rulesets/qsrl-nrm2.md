# QSRL rules derived from NRM2 (2nd edition 2012, RICS)

**ID:** `qsrl-nrm2@1.0`  
**Family:** boq  
**Derived from:** NRM2 — RICS (2nd edition 2012)  

## Rounding

Mode: `2dp-half-up`  
Minimum one unit: false  
Scope: per-item  

## Rules

### GIRTH.CENTRELINE

**Source:** NRM2 Section 11 (superstructure — masonry)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"centre-line"` |

### GIRTH.EXTERNAL

**Source:** NRM2 Section 11 (superstructure — masonry)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"external"` |

### HEIGHT.STOREY

**Source:** NRM2 Section 11 (superstructure — masonry)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `heightMethod` | `"storey"` |

### OPENINGS.WALLING

**Source:** NRM2 Section 11 (deductions for openings in external walling)  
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

**Source:** NRM2 Section 11 (deductions for openings in internal walling)  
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

**Source:** NRM2 Section 11 (internal blockwork, measured over both faces)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"internal-wall-both-faces"` |

### LINTEL.ENUMERATED

**Source:** NRM2 Section 11 (lintels — enumerated, not measured by length)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `enumerated` | `true` |
| `openingScope` | `"all"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `500000` |

### ROOMS.PERIMETER

**Source:** NRM2 Section 29 (internal finishes — measured in rooms)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"room-perimeters"` |

### OPENINGS.PLASTER

**Source:** NRM2 Section 29 (deductions for openings in plaster)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"all"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `500000` |
| `twoSided` | `true` |
| `reveals` | `true` |
| `frameAllowanceMm` | `0` |

### SCREED.NET

**Source:** NRM2 Section 29 (floor screeds — net area)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `measurementBasis` | `"net-floor-area"` |

### SKIRTING.DEDUCT_DOORS

**Source:** NRM2 Section 29 (skirting — deduct at doorways)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `deductDoors` | `true` |

### FOUNDATION.CENTRELINE.VOL

**Source:** NRM2 Section 1 (groundwork — trench excavation and strip foundations)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `measurementBasis` | `"volume"` |
| `girthMethod` | `"centre-line"` |

## Items

| Code | Unit | Source | Rules |
|------|------|--------|-------|
| `WALL.BLOCK.EXT` | m2 | NRM2 Section 11.1 | GIRTH.CENTRELINE, HEIGHT.STOREY, OPENINGS.WALLING |
| `WALL.BLOCK.INT` | m2 | NRM2 Section 11.1 | WALL.INT.BOTHFACES, HEIGHT.STOREY, OPENINGS.WALLING.INT |
| `RENDER.EXT` | m2 | NRM2 Section 11.2 | GIRTH.EXTERNAL, HEIGHT.STOREY, OPENINGS.WALLING |
| `PLASTER.INT` | m2 | NRM2 Section 29 | ROOMS.PERIMETER, HEIGHT.STOREY, OPENINGS.PLASTER |
| `LINTEL` | nr | NRM2 Section 11.1 | LINTEL.ENUMERATED |
| `SCREED` | m2 | NRM2 Section 29 | SCREED.NET |
| `SKIRTING` | m | NRM2 Section 29 | ROOMS.PERIMETER, SKIRTING.DEDUCT_DOORS |
| `EXCAV.TRENCH` | m3 | NRM2 Section 1 | FOUNDATION.CENTRELINE.VOL |
| `CONC.FOUND` | m3 | NRM2 Section 1 | FOUNDATION.CENTRELINE.VOL |
