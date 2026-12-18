import { describe, expect, it } from 'vitest';

import { report } from '../src/report.js';

describe('demo', () => {
  it('reports the area', () => {
    expect(report()).toBe('side=3 area=9');
  });
});
