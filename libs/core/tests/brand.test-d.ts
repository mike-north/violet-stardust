import { type Brand, brand } from '@sample/core';
import { expectTypeOf, test } from 'vitest';

test('brand keeps the base type', () => {
  expectTypeOf(brand<'UserId', string>('u1')).toEqualTypeOf<Brand<string, 'UserId'>>();
  expectTypeOf<Brand<string, 'A'>>().not.toEqualTypeOf<Brand<string, 'B'>>();
});
