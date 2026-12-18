/**
 * A nominal type made from a base type and a string brand.
 *
 * @public
 */
export type Brand<T, B extends string> = T & { readonly __brand: B };

/**
 * Marks a value with a brand without changing it at runtime.
 *
 * @param value - The value to brand.
 * @returns The same value, typed with the brand.
 * @public
 */
export function brand<B extends string, T>(value: T): Brand<T, B> {
  return value as Brand<T, B>;
}
