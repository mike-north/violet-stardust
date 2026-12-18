import type { PathKeys } from '@sample/geometry';

import { expectTypeOf, test } from 'vitest';

test('PathKeys lists nested paths', () => {
  expectTypeOf<PathKeys<{ a: { b: number }; c: string }>>().toEqualTypeOf<'a' | 'a.b' | 'c'>();
  expectTypeOf<PathKeys<string>>().toBeNever();
});
