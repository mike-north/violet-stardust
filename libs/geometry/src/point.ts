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
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy);
}

/**
 * The point at the origin.
 *
 * @public
 */
export const origin: Point = { x: 0, y: 0 };
