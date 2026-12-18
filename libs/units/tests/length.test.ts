import { boxArea, meters } from '@sample/units';
import { describe, expect, it } from 'vitest';

describe('units', () => {
  it('brands meters', () => {
    expect(meters(2)).toBe(2);
  });

  it('computes box area', () => {
    expect(
      boxArea([
        { x: 0, y: 0 },
        { x: 2, y: 3 },
      ]),
    ).toBe(6);
  });
});
