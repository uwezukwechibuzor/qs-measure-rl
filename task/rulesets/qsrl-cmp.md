# QSRL rules derived from RICS Code of Measuring Practice (6th edition 2007)

**ID:** `qsrl-cmp@1.0`  
**Family:** area  
**Derived from:** Code of Measuring Practice — RICS (6th edition 2007)  

## Rounding

Mode: `2dp-half-up`  
Minimum one unit: false  
Scope: per-item  

## Rules

### MEASURE.EXTERNAL

**Source:** CMP Section 1 (GEA — measured to external face of perimeter walls)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `baseArea` | `"external"` |

### MEASURE.INTERNAL

**Source:** CMP Section 2 (GIA — measured to internal face of perimeter walls)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `baseArea` | `"internal"` |

### HEADROOM.1500

**Source:** CMP Section 2.1 (areas with headroom below 1.5 m excluded)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `headroomThresholdMm` | `1500` |

### GIA.EXCL.EXTERNAL

**Source:** CMP Section 2.2 (external terraces, balconies and recessed areas not measured)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `addTags` | `[]` |

### NIA.EXCL.STRUCTURAL

**Source:** CMP Section 3.1 (structural walls, columns and stair/lift cores excluded from NIA)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `subtractTags` | `["structural-wall","column","stair-core","lift-shaft"]` |

### NIA.EXCL.SERVICE

**Source:** CMP Section 3.2 (plant rooms, toilet blocks excluded from NIA)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `subtractTags` | `["plant-room","toilet-block"]` |

### NIA.EXCL.COMMON

**Source:** CMP Section 3.3 (common corridors and entrance halls excluded from NIA)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `subtractTags` | `["corridor","entrance-hall"]` |

## Items

| Code | Unit | Source | Rules |
|------|------|--------|-------|
| `GEA` | m2 | CMP Section 1 | MEASURE.EXTERNAL |
| `GIA` | m2 | CMP Section 2 | MEASURE.INTERNAL, HEADROOM.1500, GIA.EXCL.EXTERNAL |
| `NIA` | m2 | CMP Section 3 | MEASURE.INTERNAL, HEADROOM.1500, GIA.EXCL.EXTERNAL, NIA.EXCL.STRUCTURAL, NIA.EXCL.SERVICE, NIA.EXCL.COMMON |
