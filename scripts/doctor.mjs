import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
// doctor (stub): check mode's face. Each finding names the drift and its fix. --sarif <file> writes SARIF.
// The real one lives in the standards repo and calls the API Extractor tools check command.
import { createRequire } from 'node:module';
import { join } from 'node:path';

const argv = process.argv.slice(2);
const sarifPath = argv.includes('--sarif') ? argv[argv.indexOf('--sarif') + 1] : undefined;
const findings = [];
const add = (ruleId, message, file = 'package.json') => findings.push({ ruleId, message, file });
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));

const root = readJson('package.json');
const require = createRequire(import.meta.url);

// 1. typescript alias: tools must see the TS 6 API.
const tsVersion = require('typescript/package.json').version;
if (!tsVersion.startsWith('6.0'))
  add(
    'ts-alias',
    `require('typescript') is ${tsVersion}; alias typescript to @typescript/typescript6.`,
  );

// 2. drift: lerna, tsup.
if (existsSync('lerna.json'))
  add('no-lerna', 'lerna.json found, remove it (Nx plus Changesets cover it).', 'lerna.json');
const pkgDirs = ['libs', 'apps'].flatMap((d) =>
  existsSync(d) ? readdirSync(d).map((p) => join(d, p)) : [],
);
for (const dir of pkgDirs) {
  const pkg = readJson(join(dir, 'package.json'));
  const deps = { ...pkg.dependencies, ...pkg.devDependencies };
  if ('tsup' in deps || existsSync(join(dir, 'tsup.config.ts')))
    add('no-tsup', `${pkg.name}: tsup found, move to tsdown.`, join(dir, 'package.json'));
  // 3. fixed layout.
  for (const sub of ['src', 'tests'])
    if (!existsSync(join(dir, sub)))
      add('layout', `${pkg.name}: missing ${sub}/.`, join(dir, 'package.json'));
  // 4. type-test wiring: type tests exist but don't run.
  const hasTypeTests =
    existsSync(join(dir, 'tests')) &&
    readdirSync(join(dir, 'tests'), { recursive: true }).some((f) =>
      String(f).endsWith('.test-d.ts'),
    );
  if (hasTypeTests && !pkg.scripts?.['test:types'])
    add(
      'type-tests-wired',
      `${pkg.name}: type tests exist but no test:types script runs them.`,
      join(dir, 'package.json'),
    );
  // 5. only the "." export (plus ./package.json).
  const keys = Object.keys(pkg.exports ?? {}).filter((k) => k !== './package.json');
  if (keys.some((k) => k !== '.'))
    add(
      'subpath-exports',
      `${pkg.name}: subpath exports need a deliberate opt-out.`,
      join(dir, 'package.json'),
    );
}

// 6. standards config: every opt-out carries a reason.
for (const o of root.standards?.optOuts ?? [])
  if (!o.reason) add('opt-out-reason', `opt-out ${o.rule} has no reason.`);

// 7. Hand off to the API Extractor tools check command (cross-package release tags, split nominal identity).
const ae = spawnSync('node', ['scripts/ae-tools-check.mjs'], { encoding: 'utf8' });
for (const r of JSON.parse(ae.stdout || '[]'))
  add(r.ruleId, r.message.text, r.locations?.[0]?.physicalLocation?.artifactLocation?.uri);

for (const f of findings) console.log(`✖ [${f.ruleId}] ${f.message}`);
if (sarifPath) {
  const sarif = {
    version: '2.1.0',
    runs: [
      {
        tool: { driver: { name: 'standards-doctor' } },
        results: findings.map((f) => ({
          ruleId: f.ruleId,
          level: 'error',
          message: { text: f.message },
          locations: [{ physicalLocation: { artifactLocation: { uri: f.file } } }],
        })),
      },
    ],
  };
  writeFileSync(sarifPath, JSON.stringify(sarif, null, 2));
}
console.log(findings.length ? `doctor: ${findings.length} finding(s)` : 'doctor: no drift');
process.exit(findings.length ? 1 : 0);
