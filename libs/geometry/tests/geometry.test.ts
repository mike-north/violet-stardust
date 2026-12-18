import { distance, experimentalBounds, pick } from '@sample/geometry';
import { describe, expect, it } from 'vitest';

describe('geometry', () => {
  it('measures distance', () => {
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it('picks by path', () => {
    expect(pick({ a: { b: 2 } }, 'a.b')).toBe(2);
    expect(pick({ a: 1 }, 'a')).toBe(1);
  });

  it('bounds points', () => {
    expect(
      experimentalBounds([
        { x: 1, y: 5 },
        { x: 3, y: 2 },
      ]),
    ).toEqual([
      { x: 1, y: 2 },
      { x: 3, y: 5 },
    ]);
  });
});
