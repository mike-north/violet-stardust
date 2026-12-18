import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm'],
  fixedExtension: true,
  dts: true,
  tsconfig: 'tsconfig.lib.json',
  clean: true,
  sourcemap: true,
});
