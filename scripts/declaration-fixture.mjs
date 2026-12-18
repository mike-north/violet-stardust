// Declaration fixture: compile each lib's packed d.ts in a tiny consumer (skipLibCheck off)
// with every TypeScript version we test in the supported range. Versions are installed once
// into a shared XDG cache folder, so every repo on the machine reuses them.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

const versions = (process.env['TS_VERSIONS'] ?? '5.5,5.9,6.0,7.1').split(',');
const cache = join(process.env['XDG_CACHE_HOME'] ?? join(homedir(), '.cache'), 'ts-versions');
const fixture = resolve('temp/declaration-fixture');
rmSync(fixture, { recursive: true, force: true });
mkdirSync(join(fixture, 'node_modules/@sample'), { recursive: true });

const libs = readdirSync('libs').filter((d) => existsSync(join('libs', d, 'temp/package.tgz')));
for (const lib of libs) {
  const dest = join(fixture, 'node_modules/@sample', lib);
  mkdirSync(dest, { recursive: true });
  execFileSync('tar', [
    '-xzf',
    resolve('libs', lib, 'temp/package.tgz'),
    '-C',
    dest,
    '--strip-components=1',
  ]);
}
const imports = libs
  .map((l, i) => `import * as m${i} from '@sample/${l}';\nexport type T${i} = typeof m${i};`)
  .join('\n');
writeFileSync(
  join(fixture, 'esm.mts'),
  `${imports}\nimport type { PathKeys } from '@sample/geometry';\nexport type P = PathKeys<{ a: { b: 1 } }>;\n`,
);
writeFileSync(
  join(fixture, 'cjs.cts'),
  `import type { PathKeys } from '@sample/geometry';\nexport type P = PathKeys<{ a: { b: 1 } }>;\n`,
);
writeFileSync(
  join(fixture, 'tsconfig.json'),
  JSON.stringify({
    compilerOptions: {
      module: 'nodenext',
      moduleResolution: 'nodenext',
      target: 'es2022',
      strict: true,
      skipLibCheck: false,
      noEmit: true,
      types: [],
    },
    files: ['esm.mts', 'cjs.cts'],
  }),
);

let failed = 0;
for (const v of versions) {
  const dir = join(cache, v);
  if (!existsSync(join(dir, 'node_modules/typescript/package.json'))) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, 'package.json'), '{"private":true}');
    execFileSync('pnpm', ['add', `typescript@~${v}.0`, '--dir', dir, '--silent'], {
      stdio: 'inherit',
    });
  }
  const tsc = join(dir, 'node_modules/typescript/bin/tsc');
  const t0 = performance.now();
  const r = spawnSync('node', [tsc, '-p', join(fixture, 'tsconfig.json')], { encoding: 'utf8' });
  const ms = Math.round(performance.now() - t0);
  const ver = execFileSync('node', [tsc, '--version'], { encoding: 'utf8' }).trim();
  if (r.status === 0) console.log(`✔ ${ver}: declarations compile (${ms} ms)`);
  else {
    failed++;
    console.log(`✖ ${ver}:\n${r.stdout}${r.stderr}`);
  }
}
process.exit(failed ? 1 : 0);
