import { assertNever, brand } from '@sample/core';
import { describe, expect, it } from 'vitest';

describe('brand', () => {
  it('returns the same value', () => {
    expect(brand<'UserId', string>('u1')).toBe('u1');
  });

  it('assertNever throws', () => {
    expect(() => assertNever('x' as never)).toThrow('Unexpected value - x');
  });
});
