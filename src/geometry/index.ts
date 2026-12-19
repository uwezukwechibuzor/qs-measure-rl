export { validateRectilinear, isRectilinear } from './validate.js';
export {
  perimeterMm,
  signedArea2x,
  areaMm2,
  cornerCounts,
  centreLineGirthMm,
  internalGirthMm,
  translate,
  rotate90ccw,
} from './polygon.js';
export type { WallOrientation, WallSegment, JunctionEnd, Junction } from './walls.js';
export { wallOrientation, wallLengthMm, findJunctions, clearLengthMm } from './walls.js';
export type { OpeningGeometry } from './openings.js';
export { openingWorldBounds, validateOpeningsNoOverlap, openingFaces } from './openings.js';
