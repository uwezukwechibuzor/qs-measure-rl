# QSRL rules derived from BESMM4 (4th edition, CIBSE)

**ID:** `qsrl-besmm4@1.0`  
**Family:** boq  
**Derived from:** BESMM4 — CIBSE (4th edition)  
**Extends:** `qsrl-nrm2`  

## Rounding

Mode: `2dp-half-up`  
Minimum one unit: false  
Scope: per-item  

## Rules

### OPENINGS.WALLING

**Source:** BESMM4 (lower deduction threshold for external masonry openings)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"external"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `250000` |
| `twoSided` | `false` |
| `reveals` | `false` |

### OPENINGS.WALLING.INT

**Source:** BESMM4 (lower deduction threshold for internal masonry openings)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"internal"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `250000` |
| `twoSided` | `true` |
| `reveals` | `false` |

### OPENINGS.PLASTER

**Source:** BESMM4 (lower deduction threshold for plaster openings)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `openingScope` | `"all"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `250000` |
| `twoSided` | `true` |
| `reveals` | `true` |
| `frameAllowanceMm` | `0` |

### LINTEL.ENUMERATED

**Source:** BESMM4 (lower threshold for lintel enumeration)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `enumerated` | `true` |
| `openingScope` | `"all"` |
| `deductMethod` | `"gt-threshold"` |
| `thresholdMm2` | `250000` |

## Items

_(none)_
