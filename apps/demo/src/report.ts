import { boxArea, meters } from '@sample/units';

/**
 * Builds the demo report line.
 *
 * @returns The line to print.
 */
export function report(): string {
  const side = meters(3);
  return `side=${String(side)} area=${String(
    boxArea([
      { x: 0, y: 0 },
      { x: side, y: side },
    ]),
  )}`;
}
