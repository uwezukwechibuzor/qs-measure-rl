# QSRL rules derived from SMM7 (7th edition 1988, rev. 1998, RICS)

**ID:** `qsrl-smm7@1.0`  
**Family:** boq  
**Derived from:** SMM7 — RICS (7th edition 1988 (amended 1998))  

## Rounding

Mode: `2dp-half-up`  
Minimum one unit: false  
Scope: per-item  

## Rules

### GIRTH.CENTRELINE

**Source:** SMM7 F20 (masonry — measurement of walling)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"centre-line"` |

### GIRTH.EXTERNAL

**Source:** SMM7 F20 (masonry — render at external face)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"external"` |

### HEIGHT.STOREY

**Source:** SMM7 F20 (masonry — height of walling)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `heightMethod` | `"storey"` |

### OPENINGS.WALLING

**Source:** SMM7 F20.M5 (voids not exceeding 0.5m² not deducted)  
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

**Source:** SMM7 F20.M5 (openings in internal walling)  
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

**Source:** SMM7 F20 (internal blockwork, both faces)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"internal-wall-both-faces"` |

### LINTEL.BEARING

**Source:** SMM7 F31.1 (lintels — measured by length including end bearings)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"all"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `500000` |
| `lintelBearingMm` | `150` |

### ROOMS.PERIMETER

**Source:** SMM7 M60 (internal finishes — measured in rooms)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `girthMethod` | `"room-perimeters"` |

### OPENINGS.PLASTER

**Source:** SMM7 M60 (deductions for openings in plaster)  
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

**Source:** SMM7 M13 (floor screeds — net area)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `measurementBasis` | `"net-floor-area"` |

### FOUNDATION.CENTRELINE.VOL

**Source:** SMM7 D20 (groundwork — trench excavation and strip foundations)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `measurementBasis` | `"volume"` |
| `girthMethod` | `"centre-line"` |

## Items

| Code | Unit | Source | Rules |
|------|------|--------|-------|
| `WALL.BLOCK.EXT` | m2 | SMM7 F20.1 | GIRTH.CENTRELINE, HEIGHT.STOREY, OPENINGS.WALLING |
| `WALL.BLOCK.INT` | m2 | SMM7 F20.1 | WALL.INT.BOTHFACES, HEIGHT.STOREY, OPENINGS.WALLING.INT |
| `RENDER.EXT` | m2 | SMM7 M20.1 | GIRTH.EXTERNAL, HEIGHT.STOREY, OPENINGS.WALLING |
| `PLASTER.INT` | m2 | SMM7 M60.1 | ROOMS.PERIMETER, HEIGHT.STOREY, OPENINGS.PLASTER |
| `LINTEL` | m | SMM7 F31.1 | LINTEL.BEARING |
| `SCREED` | m2 | SMM7 M13.1 | SCREED.NET |
| `SKIRTING` | m | SMM7 L40.1 | ROOMS.PERIMETER |
| `EXCAV.TRENCH` | m3 | SMM7 D20.1 | FOUNDATION.CENTRELINE.VOL |
| `CONC.FOUND` | m3 | SMM7 E10.1 | FOUNDATION.CENTRELINE.VOL |
