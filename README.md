# Sample standards monorepo

A toy pnpm + Nx monorepo that wires together every decision in the "TypeScript project standards" doc, to see whether they fit. Built Dec 18, 2026.

- `libs/core`: foundation layer, private, ESM only (brand type, assertNever).
- `libs/geometry`: foundation layer, published-style dual build (ESM + CJS), exports the `PathKeys` utility type and an `@alpha` function.
- `libs/units`: domain layer, imports core and geometry's `@alpha` export through a `paths` entry to geometry's alpha rollup.
- `apps/demo`: app layer, a tiny CLI.

Run `pnpm install`, then `pnpm check` (everything, all failures) or `pnpm check --fail-fast`. `scripts/` holds stubs for the doctor, the API Extractor tools check, the API Extractor wrapper (build, check and update modes), pack, verify:package, the declaration fixture and the hook script.

Measured on a 4-core cloud machine: cold `pnpm check` 25 to 27 s, fully cached 7 s (4.7 s of it is the declaration fixture, which isn't an Nx target yet), pre-commit 2.3 s, pre-push after a one-file change 11 to 13 s, CI-style run with no Nx cache 25 s plus a 1.6 s install from a warm pnpm store.
