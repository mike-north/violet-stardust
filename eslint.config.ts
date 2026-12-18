// Repo-owned config. In a real repo the body below comes from a generated base in the standards
// package (e.g. `import base from '@standards/eslint-config'`) and this file only extends it.
import comments from '@eslint-community/eslint-plugin-eslint-comments/configs';
import js from '@eslint/js';
import nx from '@nx/eslint-plugin';
import prettier from 'eslint-config-prettier';
import perfectionist from 'eslint-plugin-perfectionist';
import tsdoc from 'eslint-plugin-tsdoc';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

// Pre-commit runs AST-only rules; pre-push and CI run everything.
const astOnly = process.env['ESLINT_AST_ONLY'] === '1';

export default defineConfig(
  {
    ignores: [
      '**/dist/**',
      '**/temp/**',
      '**/coverage/**',
      '**/out-tsc/**',
      'fixtures/**/node_modules/**',
    ],
  },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  tseslint.configs.stylisticTypeChecked,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
  perfectionist.configs['recommended-natural'],
  comments.recommended,
  {
    plugins: { '@nx': nx, tsdoc },
    rules: {
      // Order can change behavior, so these two stay off.
      'perfectionist/sort-classes': 'off',
      'perfectionist/sort-objects': 'off',
      '@eslint-community/eslint-comments/require-description': 'error',
      '@typescript-eslint/ban-ts-comment': [
        'error',
        { 'ts-expect-error': 'allow-with-description' },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*/src/*', '../../*/*/src/*'],
              message: 'Import the package by name, not its internals.',
            },
          ],
        },
      ],
      '@nx/enforce-module-boundaries': [
        'error',
        {
          // Tests import their own package by name, which this rule otherwise reports.
          allowCircularSelfDependency: true,
          depConstraints: [
            {
              sourceTag: 'layer:apps',
              onlyDependOnLibsWithTags: ['layer:domain', 'layer:foundation'],
            },
            { sourceTag: 'layer:domain', onlyDependOnLibsWithTags: ['layer:foundation'] },
            { sourceTag: 'layer:foundation', onlyDependOnLibsWithTags: [] },
          ],
        },
      ],
    },
  },
  {
    files: ['libs/*/src/**/*.ts'],
    rules: {
      'tsdoc/syntax': 'error',
      '@typescript-eslint/explicit-module-boundary-types': 'error',
    },
  },
  {
    // Monorepo-level test override.
    files: ['**/tests/**/*.ts'],
    rules: { '@typescript-eslint/no-non-null-assertion': 'off' },
  },
  {
    files: ['**/*.config.ts', 'eslint.config.ts', 'scripts/**/*.mjs'],
    extends: [tseslint.configs.disableTypeChecked],
    languageOptions: {
      globals: { console: 'readonly', performance: 'readonly', process: 'readonly' },
    },
  },
  astOnly ? tseslint.configs.disableTypeChecked : {},
  prettier,
);
