// pnpm pack into temp/package.tgz, so publint, attw and the declaration fixture all read one tarball.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, renameSync, rmSync } from 'node:fs';

mkdirSync('temp/pack', { recursive: true });
rmSync('temp/pack', { recursive: true, force: true });
mkdirSync('temp/pack', { recursive: true });
execFileSync('pnpm', ['pack', '--pack-destination', 'temp/pack'], {
  stdio: ['ignore', 'ignore', 'inherit'],
});
const [file] = readdirSync('temp/pack').filter((f) => f.endsWith('.tgz'));
renameSync(`temp/pack/${file}`, 'temp/package.tgz');
rmSync('temp/pack', { recursive: true, force: true });
console.log('packed temp/package.tgz');
