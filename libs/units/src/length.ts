import { type Brand, brand } from '@sample/core';
import { experimentalBounds, type Point } from '@sample/geometry';

/**
 * A length in meters.
 *
 * @public
 */
export type Meters = Brand<number, 'Meters'>;

/**
 * Area of the box around a set of points, in square meters.
 *
 * @param points - Points in meters.
 * @returns The area.
 * @public
 */
export function boxArea(points: readonly Point[]): number {
  const [low, high] = experimentalBounds(points);
  const width = high.x - low.x;
  const height = high.y - low.y;
  const area = width * height;
  return area;
}

/**
 * Makes a length in meters.
 *
 * @param value - The number of meters.
 * @returns The branded length.
 * @public
 */
export function meters(value: number): Meters {
  return brand<'Meters', number>(value);
}
