import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: { '@sample/geometry': fileURLToPath(new URL('src/index.ts', import.meta.url)) },
  },
  test: {
    include: ['tests/**/*.test.ts'],
    typecheck: { include: ['tests/**/*.test-d.ts'], tsconfig: 'tsconfig.spec.json' },
    coverage: {
      enabled: process.env['CI'] === 'true',
      include: ['src/**'],
      reporter: ['text-summary', 'cobertura'],
    },
  },
});
