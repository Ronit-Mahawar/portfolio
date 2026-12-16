/**
 * Where the mascot is right now, shared with the snow so it can plough
 * through drifts and kick up a puff when it lands. Page coordinates.
 */
export const mascotBus = {
  x: -1e4,
  y: -1e4,
  w: 44,
  h: 32,
  /** standing on a horizontal line (not held, falling or climbing) */
  grounded: false,
  walking: false,
  /** bumps every time it lands after a drop or throw */
  landings: 0,
};
