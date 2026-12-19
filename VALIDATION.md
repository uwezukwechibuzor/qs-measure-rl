# VALIDATION.md — Expert Sign-off Log

This file records every ruleset rule that has been reviewed by a qualified QS practising under
the relevant standard. A rule may only be marked `validated` in its YAML after an entry appears here.

---

## Rule sign-off table

| ruleset | rule id | sourceRef | proposed params (summary) | reviewer | qualification | date | decision | notes |
|---------|---------|-----------|--------------------------|----------|---------------|------|----------|-------|
| qsrl-nrm2 | GIRTH.CENTRELINE | NRM2 §11 | girthMethod=centre-line | NEEDS EXPERT | — | — | pending | External wall centreline girth = perimeter − 4t |
| qsrl-nrm2 | GIRTH.EXTERNAL | NRM2 §11 | girthMethod=external | NEEDS EXPERT | — | — | pending | Render: measure at external face of walls |
| qsrl-nrm2 | HEIGHT.STOREY | NRM2 §11 | heightMethod=storey | NEEDS EXPERT | — | — | pending | Wall height = floor to ceiling (storey height) |
| qsrl-nrm2 | OPENINGS.WALLING | NRM2 §11 | deduct gt-threshold 0.5m², external, one-sided | NEEDS EXPERT | — | — | pending | Confirm 0.5m² threshold and one-sided deduction for external blockwork |
| qsrl-nrm2 | OPENINGS.WALLING.INT | NRM2 §11 | deduct gt-threshold 0.5m², internal, two-sided | NEEDS EXPERT | — | — | pending | Confirm threshold and both-face deduction for internal blockwork |
| qsrl-nrm2 | WALL.INT.BOTHFACES | NRM2 §11 | girthMethod=internal-wall-both-faces | NEEDS EXPERT | — | — | pending | Internal blockwork measured over both faces |
| qsrl-nrm2 | LINTEL.ENUMERATED | NRM2 §11 | enumerated=true, deduct gt-threshold 0.5m², all openings | NEEDS EXPERT | — | — | pending | Confirm lintels are enumerated (nr) for openings > 0.5m² |
| qsrl-nrm2 | ROOMS.PERIMETER | NRM2 §29 | girthMethod=room-perimeters | NEEDS EXPERT | — | — | pending | Internal finishes measured using sum of room perimeters |
| qsrl-nrm2 | OPENINGS.PLASTER | NRM2 §29 | deduct gt-threshold 0.5m², all openings, two-sided, reveals=true | NEEDS EXPERT | — | — | pending | Confirm threshold, two-sided for internal walls, reveals measured |
| qsrl-nrm2 | SCREED.NET | NRM2 §29 | measurementBasis=net-floor-area | NEEDS EXPERT | — | — | pending | Floor screed measured as net room area |
| qsrl-nrm2 | SKIRTING.DEDUCT_DOORS | NRM2 §29 | deductDoors=true | NEEDS EXPERT | — | — | pending | Skirting deducted at doorways (each face) |
| qsrl-nrm2 | FOUNDATION.CENTRELINE.VOL | NRM2 §1 | measurementBasis=volume, girthMethod=centre-line | NEEDS EXPERT | — | — | pending | Foundation volume = centreline girth × depth × width |
| qsrl-smm7 | LINTEL.BEARING | SMM7 F31.1 | lintelBearingMm=150, deduct gt-threshold 0.5m², all openings | NEEDS EXPERT | — | — | pending | Confirm bearing = 150mm per end and threshold |
| qsrl-smm7 | ROOMS.PERIMETER | SMM7 M60 | girthMethod=room-perimeters | NEEDS EXPERT | — | — | pending | SMM7 finishes measured in rooms |
| qsrl-smm7 | OPENINGS.PLASTER | SMM7 M60 | deduct gt-threshold 0.5m², two-sided, reveals=true | NEEDS EXPERT | — | — | pending | Confirm SMM7 plaster deduction rules |
| qsrl-smm7 | FOUNDATION.CENTRELINE.VOL | SMM7 D20 | measurementBasis=volume, girthMethod=centre-line | NEEDS EXPERT | — | — | pending | SMM7 trench and foundation volume |
| qsrl-besmm4 | OPENINGS.WALLING | BESMM4 | thresholdMm2=250000 | NEEDS EXPERT | — | — | pending | Confirm 0.25m² threshold vs NRM2 0.5m² |
| qsrl-besmm4 | OPENINGS.WALLING.INT | BESMM4 | thresholdMm2=250000 | NEEDS EXPERT | — | — | pending | Confirm internal wall threshold |
| qsrl-besmm4 | OPENINGS.PLASTER | BESMM4 | thresholdMm2=250000 | NEEDS EXPERT | — | — | pending | Confirm plaster threshold |
| qsrl-besmm4 | LINTEL.ENUMERATED | BESMM4 | thresholdMm2=250000 | NEEDS EXPERT | — | — | pending | Confirm lintel threshold |
| qsrl-cmp | MEASURE.EXTERNAL | CMP Section 1 | baseArea=external | NEEDS EXPERT | — | — | pending | GEA measured from external face of perimeter walls |
| qsrl-cmp | MEASURE.INTERNAL | CMP Section 2 | baseArea=internal | NEEDS EXPERT | — | — | pending | GIA measured from internal face; wall area = centreline × t |
| qsrl-cmp | HEADROOM.1500 | CMP Section 2.1 | headroomThresholdMm=1500 | NEEDS EXPERT | — | — | pending | CMP 1.5 m headroom threshold for GIA/NIA exclusion |
| qsrl-cmp | GIA.EXCL.EXTERNAL | CMP Section 2.2 | addTags=[] | NEEDS EXPERT | — | — | pending | External terraces/balconies not measured in GIA or NIA |
| qsrl-cmp | NIA.EXCL.STRUCTURAL | CMP Section 3.1 | subtractTags=[structural-wall,column,stair-core,lift-shaft] | NEEDS EXPERT | — | — | pending | CMP NIA excludes columns; confirm column treatment |
| qsrl-cmp | NIA.EXCL.SERVICE | CMP Section 3.2 | subtractTags=[plant-room,toilet-block] | NEEDS EXPERT | — | — | pending | Service area exclusions from NIA |
| qsrl-cmp | NIA.EXCL.COMMON | CMP Section 3.3 | subtractTags=[corridor,entrance-hall] | NEEDS EXPERT | — | — | pending | Common area exclusions from NIA |
| qsrl-ipms | MEASURE.EXTERNAL | IPMS Section 2 | baseArea=external | NEEDS EXPERT | — | — | pending | IPMS 1 measured from external face of outer walls |
| qsrl-ipms | MEASURE.INTERNAL | IPMS Section 3 | baseArea=internal | NEEDS EXPERT | — | — | pending | IPMS 2/3 measured to internal dominant face |
| qsrl-ipms | HEADROOM.1800 | IPMS Section 5 | headroomThresholdMm=1800 | NEEDS EXPERT | — | — | pending | IPMS 1.8 m headroom threshold (vs CMP 1.5 m) |
| qsrl-ipms | IPMS2.INCL.COVERED | IPMS Section 3.1 | addTags=[covered-terrace] | NEEDS EXPERT | — | — | pending | IPMS 2 includes covered terraces; CMP GIA does not |
| qsrl-ipms | IPMS3.EXCL.STRUCTURAL | IPMS Section 4.1 | subtractTags=[structural-wall,stair-core,lift-shaft] | NEEDS EXPERT | — | — | pending | IPMS 3 retains isolated columns (CMP NIA deducts them) |
| qsrl-ipms | IPMS3.EXCL.SERVICE | IPMS Section 4.2 | subtractTags=[plant-room,toilet-block] | NEEDS EXPERT | — | — | pending | Service area exclusions from IPMS 3 |
| qsrl-ipms | IPMS3.EXCL.COMMON | IPMS Section 4.3 | subtractTags=[corridor,entrance-hall] | NEEDS EXPERT | — | — | pending | Common area exclusions from IPMS 3 |
| qsrl-nrm1 | COST.PER.GIFA | NRM1 Section 1.3 | denominator=gifa | NEEDS EXPERT | — | — | pending | Cost/m² uses GIFA not GIA; confirm definition |
| qsrl-nrm1 | ROUNDING.HALF.UP.PENCE | NRM1 Section 1.4 | mode=half-up, scope=per-oncost | NEEDS EXPERT | — | — | pending | Each element and oncost rounded before next line |
| qsrl-nrm1 | PRELIMS | NRM1 Section 2.2.1 | basisPoints=1250, appliesTo=[WORKS.SUBTOTAL] | NEEDS EXPERT | — | — | pending | Confirm 12.5% and that base is building works subtotal only |
| qsrl-nrm1 | OHP | NRM1 Section 2.2.2 | basisPoints=600, appliesTo=[WORKS.SUBTOTAL,PRELIMS] | NEEDS EXPERT | — | — | pending | OHP base includes prelims (not subtotal alone) |
| qsrl-nrm1 | FEES | NRM1 Section 2.3 | basisPoints=1250, appliesTo=[WORKS.SUBTOTAL,PRELIMS,OHP] | NEEDS EXPERT | — | — | pending | Confirm 12.5% and base = WORKS.COST |
| qsrl-nrm1 | OTHER.DEV | NRM1 Section 2.4 | basisPoints=200, appliesTo=[WORKS.SUBTOTAL,PRELIMS,OHP] | NEEDS EXPERT | — | — | pending | Confirm 2% and base = WORKS.COST |
| qsrl-nrm1 | RISK | NRM1 Section 2.5 | basisPoints=750, appliesTo=[...+FEES+OTHER.DEV] | NEEDS EXPERT | — | — | pending | RISK after fees; base = BASE.COST = WORKS.COST + FEES + OTHER.DEV |
| qsrl-nrm1 | INFLATION | NRM1 Section 2.6 | basisPoints=300, appliesTo=[...+RISK] | NEEDS EXPERT | — | — | pending | Inflation after risk; base = COST.EX.INFLATION |

---

## Fixture blind-check log

A second QS must blind-check at least 20% of the release fixtures per ruleset before the
ruleset can enter release grading.

| ruleset | fixture file | checker | qualification | date | result | notes |
|---------|-------------|---------|---------------|------|--------|-------|
| qsrl-nrm2 | single-room-box.json | NEEDS EXPERT | — | — | pending | — |
| qsrl-nrm2 | two-room-bungalow.json | NEEDS EXPERT | — | — | pending | — |
| qsrl-nrm2 | cross-standard.json | NEEDS EXPERT | — | — | pending | — |
| qsrl-nrm2 | adversarial-girth.json | NEEDS EXPERT | — | — | pending | L-plan centreline = ext − 4t |
| qsrl-nrm2 | adversarial-thresholds.json | NEEDS EXPERT | — | — | pending | Boundary openings |
| qsrl-nrm2 | adversarial-two-sided.json | NEEDS EXPERT | — | — | pending | Two-sided deductions |
| qsrl-nrm2 | adversarial-reveals.json | NEEDS EXPERT | — | — | pending | Per-wall-thickness reveals |
| qsrl-nrm2 | adversarial-rounding.json | NEEDS EXPERT | — | — | pending | Half-up 2dp boundary values |
| qsrl-nrm2 | adversarial-enumerated.json | NEEDS EXPERT | — | — | pending | Lintel count vs length |
| qsrl-nrm2 | adversarial-full-house.json | NEEDS EXPERT | — | — | pending | 4-room integration |
| qsrl-smm7 | cross-standard.json | NEEDS EXPERT | — | — | pending | — |
| qsrl-smm7 | adversarial-full-house.json | NEEDS EXPERT | — | — | pending | SMM7 lintel bearing |
| qsrl-besmm4 | cross-standard.json | NEEDS EXPERT | — | — | pending | — |
| qsrl-besmm4 | adversarial-full-house.json | NEEDS EXPERT | — | — | pending | BESMM4 threshold |
| qsrl-cmp | simple-office.json | NEEDS EXPERT | — | — | pending | GEA/GIA/NIA headroom + column treatment |
| qsrl-cmp | multifloor-core.json | NEEDS EXPERT | — | — | pending | Multi-floor aggregation and element subtraction |
| qsrl-ipms | simple-office.json | NEEDS EXPERT | — | — | pending | IPMS1/2/3; covered-terrace; 1800 headroom |
| qsrl-ipms | multifloor-core.json | NEEDS EXPERT | — | — | pending | Multi-floor IPMS; covered-terrace on floor 3 only |
| qsrl-nrm1 | simple-costplan.json | NEEDS EXPERT | — | — | pending | 3-element plan; all 6 oncosts in order |
| qsrl-nrm1 | full-elemental.json | NEEDS EXPERT | — | — | pending | 7-element plan; OHP-base and RISK-base traps exercised |

---

## Notes

- "NEEDS EXPERT" items are listed below as they arise during development.
- Draft rules are hypotheses; do not use them as authoritative references outside this repo.

### NEEDS EXPERT

- **qsrl-nrm2** (all 12 rules): All rules are `draft`. A practising QS holding a current
  RICS or equivalent qualification should blind-check each rule against NRM2 2nd edition
  (2012) before any rule is promoted to `validated`. See rule sign-off table above.
- In particular, verify: the 500,000 mm² opening deduction threshold (§11), whether reveals
  for openings in blockwork are "extra over" or included in the deduction (§11), the basis of
  measurement for internal plaster (room perimeters vs. wall-by-wall), and the skirting
  deduction convention at doorways.
- **qsrl-cmp** (all 7 rules): All rules are `draft`. A practising RICS-registered building
  surveyor or valuer should review against the RICS Code of Measuring Practice 6th edition
  (2007) before any rule is promoted to `validated`. Key items to confirm: 1.5 m headroom
  threshold; treatment of column deductions in NIA; and whether covered terraces/balconies
  are within or outside the measurement line for GIA.
- **qsrl-ipms** (all 7 rules): All rules are `draft`. An IPMS-accredited surveyor should
  review against the IPMS 2016 standard. Key divergences from qsrl-cmp to confirm: 1.8 m
  vs 1.5 m headroom threshold; covered-terrace inclusion in IPMS 2 and 3; retention of
  isolated structural columns in IPMS 3 (not excluded, unlike CMP NIA).
- **qsrl-nrm1** (8 rules / 6 oncosts): All entries are `draft`. A practising RICS-registered
  cost manager or QS should review against NRM1 2nd edition (2012) before any entry is
  promoted to `validated`. Key items to confirm: OHP base = works subtotal + prelims (not
  subtotal alone); RISK applies after fees (not before); GIFA not GIA as the cost/m²
  denominator; and each oncost is rounded to the nearest whole pence before the next line
  is computed.
