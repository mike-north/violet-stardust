/**
 * Every dotted key path into a nested object type.
 *
 * @public
 */
export type PathKeys<T> = T extends object
  ? {
      [K in keyof T & string]: T[K] extends object ? `${K}.${PathKeys<T[K]>}` | K : K;
    }[keyof T & string]
  : never;

/**
 * Reads a value by a dotted path.
 *
 * @param value - The object to read.
 * @param path - A dotted key path.
 * @returns The value at that path, or undefined.
 * @public
 */
export function pick<T extends object>(value: T, path: PathKeys<T>): unknown {
  let current: unknown = value;
  for (const part of path.split('.')) {
    if (typeof current !== 'object' || current === null) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return current;
}
