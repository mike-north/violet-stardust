/**
 * Fails at compile time when a switch misses a case, and at runtime if one slips through.
 *
 * @param value - The value that should be impossible.
 * @returns Never returns.
 * @public
 */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value - ${String(value)}`);
}
