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
      // Coverage only in the runtime run: a --typecheck.only run would overwrite coverage/ with 0%.
      enabled: process.env['CI'] === 'true' && !process.argv.includes('--typecheck.only'),
      include: ['src/**'],
      reporter: ['text-summary', 'cobertura'],
    },
  },
});
