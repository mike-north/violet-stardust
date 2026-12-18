import type { Point } from './point.js';

/**
 * Bounding box of a set of points. Monorepo-private for now.
 *
 * @param points - The points to enclose.
 * @returns The lower-left and upper-right corners.
 * @alpha
 */
export function experimentalBounds(points: readonly Point[]): readonly [Point, Point] {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  return [
    { x: Math.min(...xs), y: Math.min(...ys) },
    { x: Math.max(...xs), y: Math.max(...ys) },
  ];
}
