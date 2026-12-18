/**
 * A point on a flat plane.
 *
 * @public
 */
export interface Point {
  /** Horizontal position. */
  readonly x: number;
  /** Vertical position. */
  readonly y: number;
}

/**
 * Straight-line distance between two points.
 *
 * @param a - The first point.
 * @param b - The second point.
 * @returns The distance.
 * @public
 */
export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
