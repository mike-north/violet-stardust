// The one shared check command. Pre-push, CI and people all run this.
// Default: run every check and report every failure. --fail-fast stops at the first failure.
// --affected limits Nx tasks to what changed against --base (default origin/main or main).
import { spawnSync } from 'node:child_process';
import { delimiter, resolve } from 'node:path';

const args = new Set(process.argv.slice(2));
const failFast = args.has('--fail-fast');
const affected = args.has('--affected');
const ci = args.has('--ci');
const base = process.env['NX_BASE'] ?? 'main';

const nxTargets = [
  'build',
  'typecheck',
  'lint',
  'test:unit',
  'test:types',
  ci ? 'verify:api-report' : 'generate:api-report',
  'verify:package',
  'verify:type-tests',
];
const steps = [
  ['format', 'prettier', ['--check', '.', '--log-level', 'warn']],
  ['doctor', 'node', ['scripts/doctor.mjs']],
  ['syncpack', 'syncpack', ['lint']],
  ['knip', 'knip', ['--no-progress']],
  [
    'nx',
    'nx',
    [
      affected ? 'affected' : 'run-many',
      '-t',
      ...nxTargets,
      ...(affected ? [`--base=${base}`] : []),
      `--nxBail=${failFast}`,
      '--outputStyle=static',
    ],
  ],
  ['declarations', 'node', ['scripts/declaration-fixture.mjs']],
];

const failures = [];
const timings = [];
for (const [name, cmd, cmdArgs] of steps) {
  const t0 = performance.now();
  const { status } = spawnSync(cmd, cmdArgs, {
    stdio: 'inherit',
    env: {
      ...process.env,
      FORCE_COLOR: '1',
      PATH: `${resolve('node_modules/.bin')}${delimiter}${process.env['PATH'] ?? ''}`,
    },
  });
  timings.push([name, ((performance.now() - t0) / 1000).toFixed(1)]);
  if (status !== 0) {
    failures.push(name);
    if (failFast) break;
  }
}
console.log('\ncheck timings (s):', Object.fromEntries(timings));
if (failures.length > 0) {
  console.error(`\n✖ ${failures.length} check(s) failed: ${failures.join(', ')}.`);
  console.error('Fix them, then run `pnpm check` again to confirm nothing is left.');
  process.exit(1);
}
console.log('\n✔ all checks passed');
