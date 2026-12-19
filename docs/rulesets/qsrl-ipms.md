# QSRL rules derived from IPMS (International Property Measurement Standards, 2016)

**ID:** `qsrl-ipms@1.0`  
**Family:** area  
**Derived from:** IPMS — IPMS Coalition (2016)  

## Rounding

Mode: `2dp-half-up`  
Minimum one unit: false  
Scope: per-item  

## Rules

### MEASURE.EXTERNAL

**Source:** IPMS Section 2 (IPMS 1 — measured from outside of external walls)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `baseArea` | `"external"` |

### MEASURE.INTERNAL

**Source:** IPMS Section 3 (IPMS 2 — measured to internal dominant face)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `baseArea` | `"internal"` |

### HEADROOM.1800

**Source:** IPMS Section 5 (areas with headroom below 1.8 m excluded from IPMS 2 and 3)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `headroomThresholdMm` | `1800` |

### IPMS2.INCL.COVERED

**Source:** IPMS Section 3.1 (covered-terrace included as IPMS Component; open balcony excluded)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `addTags` | `["covered-terrace"]` |

### IPMS3.EXCL.STRUCTURAL

**Source:** IPMS Section 4.1 (structural walls and cores excluded from IPMS 3)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `subtractTags` | `["structural-wall","stair-core","lift-shaft"]` |

### IPMS3.EXCL.SERVICE

**Source:** IPMS Section 4.2 (plant rooms and toilet blocks excluded)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `subtractTags` | `["plant-room","toilet-block"]` |

### IPMS3.EXCL.COMMON

**Source:** IPMS Section 4.3 (common corridors and entrance halls excluded)  
**Status:** draft  

**Parameters:**

| Parameter | Value |
|-----------|-------|
| `subtractTags` | `["corridor","entrance-hall"]` |

## Items

| Code | Unit | Source | Rules |
|------|------|--------|-------|
| `IPMS1` | m2 | IPMS Section 2 | MEASURE.EXTERNAL |
| `IPMS2` | m2 | IPMS Section 3 | MEASURE.INTERNAL, HEADROOM.1800, IPMS2.INCL.COVERED |
| `IPMS3` | m2 | IPMS Section 4 | MEASURE.INTERNAL, HEADROOM.1800, IPMS2.INCL.COVERED, IPMS3.EXCL.STRUCTURAL, IPMS3.EXCL.SERVICE, IPMS3.EXCL.COMMON |
