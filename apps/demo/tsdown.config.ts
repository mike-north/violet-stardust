import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/main.ts'],
  format: ['esm'],
  fixedExtension: true,
  dts: false,
  tsconfig: 'tsconfig.lib.json',
  clean: true,
});
