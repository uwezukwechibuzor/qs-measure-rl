// Floor-area family tests under qsrl-cmp and qsrl-ipms. [area] [area-cross]
import { describe, it, expect } from 'vitest';
import { measure } from '../../src/measure.js';
import type { MeasureRequest } from '../../src/types.js';
import * as office    from '../../data/specs/area/simple-office.case.js';
import * as multifloor from '../../data/specs/area/multifloor-core.case.js';

function req(ruleset: string, model: MeasureRequest['model']): MeasureRequest {
  return { family: 'area', ruleset, model };
}

function result(ruleset: string, model: MeasureRequest['model']) {
  return measure(req(ruleset, model));
}

// ── single-floor office under qsrl-cmp [area] ──────────────────────────────

describe('area: simple-office under qsrl-cmp [area]', () => {
  it('GEA = external area (no element adjustment)', () => {
    expect(result('qsrl-cmp', office.model).items['GEA']?.quantity).toBe('80.00');
  });

  it('GIA = internal area (wall deducted; no external adds; headroom 1600≥1500 not excluded)', () => {
    expect(result('qsrl-cmp', office.model).items['GIA']?.quantity).toBe('72.96');
  });

  it('NIA subtracts stair-core, lift-shaft, toilet-block, column, corridor', () => {
    expect(result('qsrl-cmp', office.model).items['NIA']?.quantity).toBe('43.15');
  });

  it('GEA ≥ GIA ≥ NIA under qsrl-cmp', () => {
    const r = result('qsrl-cmp', office.model);
    expect(Number(r.items['GEA']?.quantity)).toBeGreaterThanOrEqual(Number(r.items['GIA']?.quantity));
    expect(Number(r.items['GIA']?.quantity)).toBeGreaterThanOrEqual(Number(r.items['NIA']?.quantity));
  });

  it('full item map equals expected', () => {
    expect(result('qsrl-cmp', office.model).items).toEqual(office.expectedCmp);
  });

  it('records qsrl-cmp@1.0 in result', () => {
    expect(result('qsrl-cmp', office.model).ruleset).toBe('qsrl-cmp@1.0');
  });
});

// ── single-floor office under qsrl-ipms [area] ────────────────────────────

describe('area: simple-office under qsrl-ipms [area]', () => {
  it('IPMS 1 = external area (same as GEA)', () => {
    expect(result('qsrl-ipms', office.model).items['IPMS1']?.quantity).toBe('80.00');
  });

  it('IPMS 2 adds covered-terrace and subtracts 1600mm-headroom area (1600 < 1800)', () => {
    expect(result('qsrl-ipms', office.model).items['IPMS2']?.quantity).toBe('75.96');
  });

  it('IPMS 3 subtracts service areas but NOT columns', () => {
    expect(result('qsrl-ipms', office.model).items['IPMS3']?.quantity).toBe('46.51');
  });

  it('full item map equals expected', () => {
    expect(result('qsrl-ipms', office.model).items).toEqual(office.expectedIpms);
  });
});

// ── multifloor under qsrl-cmp [area] ──────────────────────────────────────

describe('area: multifloor-core under qsrl-cmp [area]', () => {
  it('GEA sums all 3 floors', () => {
    expect(result('qsrl-cmp', multifloor.model).items['GEA']?.quantity).toBe('144.00');
  });

  it('GIA sums internal areas of all 3 floors', () => {
    expect(result('qsrl-cmp', multifloor.model).items['GIA']?.quantity).toBe('123.75');
  });

  it('NIA subtracts stair-cores+lifts+cores+columns across all floors', () => {
    expect(result('qsrl-cmp', multifloor.model).items['NIA']?.quantity).toBe('90.89');
  });

  it('GEA ≥ GIA ≥ NIA under qsrl-cmp for 3 floors', () => {
    const r = result('qsrl-cmp', multifloor.model);
    expect(Number(r.items['GEA']?.quantity)).toBeGreaterThanOrEqual(Number(r.items['GIA']?.quantity));
    expect(Number(r.items['GIA']?.quantity)).toBeGreaterThanOrEqual(Number(r.items['NIA']?.quantity));
  });

  it('full item map equals expected', () => {
    expect(result('qsrl-cmp', multifloor.model).items).toEqual(multifloor.expectedCmp);
  });
});

// ── multifloor under qsrl-ipms [area] ────────────────────────────────────

describe('area: multifloor-core under qsrl-ipms [area]', () => {
  it('IPMS 2 adds covered-terrace from floor 3 only', () => {
    expect(result('qsrl-ipms', multifloor.model).items['IPMS2']?.quantity).toBe('129.75');
  });

  it('IPMS 3 adds covered-terrace; excludes service areas; retains columns', () => {
    expect(result('qsrl-ipms', multifloor.model).items['IPMS3']?.quantity).toBe('97.43');
  });

  it('full item map equals expected', () => {
    expect(result('qsrl-ipms', multifloor.model).items).toEqual(multifloor.expectedIpms);
  });
});

// ── cross-standard divergence: same building, both rulesets [area-cross] ───

describe('area-cross: qsrl-cmp vs qsrl-ipms divergences [area-cross]', () => {
  it('GEA = IPMS 1 (external measurement line identical)', () => {
    const gea   = result('qsrl-cmp',  office.model).items['GEA']?.quantity;
    const ipms1 = result('qsrl-ipms', office.model).items['IPMS1']?.quantity;
    expect(gea).toBe(ipms1);
  });

  it('GIA ≠ IPMS 2 (covered-terrace not in GIA, headroom threshold differs)', () => {
    const gia   = result('qsrl-cmp',  office.model).items['GIA']?.quantity;
    const ipms2 = result('qsrl-ipms', office.model).items['IPMS2']?.quantity;
    expect(gia).not.toBe(ipms2);
    expect(gia).toBe('72.96');
    expect(ipms2).toBe('75.96');
  });

  it('NIA ≠ IPMS 3 (column excluded in NIA but not IPMS 3; covered-terrace; headroom)', () => {
    const nia   = result('qsrl-cmp',  office.model).items['NIA']?.quantity;
    const ipms3 = result('qsrl-ipms', office.model).items['IPMS3']?.quantity;
    expect(nia).not.toBe(ipms3);
    expect(nia).toBe('43.15');
    expect(ipms3).toBe('46.51');
  });

  it('covered-terrace alone explains GIA vs IPMS 2 on multifloor (single floor 3 addition)', () => {
    const gia   = result('qsrl-cmp',  multifloor.model).items['GIA']?.quantity;
    const ipms2 = result('qsrl-ipms', multifloor.model).items['IPMS2']?.quantity;
    // IPMS 2 = GIA + 6.00 m² covered-terrace
    expect(Number(ipms2) - Number(gia)).toBeCloseTo(6.00, 2);
  });

  it('IPMS 3 > NIA (retains columns; adds covered-terrace; uses 1800mm headroom)', () => {
    const nia   = result('qsrl-cmp',  office.model).items['NIA']?.quantity;
    const ipms3 = result('qsrl-ipms', office.model).items['IPMS3']?.quantity;
    expect(Number(ipms3)).toBeGreaterThan(Number(nia));
  });

  it('wrong ruleset applied: qsrl-cmp NIA rules on office would miss covered-terrace', () => {
    // This confirms the RL trap: an agent using CMP rules for IPMS 3 would
    // produce 43.15 not 46.51.
    const cmpNia  = result('qsrl-cmp',  office.model).items['NIA']?.quantity;
    const ipms3   = result('qsrl-ipms', office.model).items['IPMS3']?.quantity;
    expect(cmpNia).not.toBe(ipms3);
  });

  it('qsrl-cmp multifloor full map [area-cross]', () => {
    expect(result('qsrl-cmp', multifloor.model).items).toEqual(multifloor.expectedCmp);
  });

  it('qsrl-ipms multifloor full map [area-cross]', () => {
    expect(result('qsrl-ipms', multifloor.model).items).toEqual(multifloor.expectedIpms);
  });
});
