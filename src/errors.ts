export type ErrorCode =
  | 'UNKNOWN_RULESET'
  | 'RULESET_FAMILY_MISMATCH'
  | 'INVALID_MODEL'
  | 'NON_RECTILINEAR'
  | 'OPENING_OUT_OF_HOST'
  | 'OPENINGS_OVERLAP'
  | 'ROOM_OUTSIDE_BUILDING'
  | 'UNSUPPORTED_FEATURE';

export class MeasureError extends Error {
  readonly code: ErrorCode;

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.name = 'MeasureError';
    this.code = code;
  }
}
