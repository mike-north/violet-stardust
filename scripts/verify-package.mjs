// publint (strict) and Are the Types Wrong against the packed tarball, the way npm would ship it.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const esmOnly = !JSON.stringify(pkg.exports ?? {}).includes('"require"');
const run = (cmd, args) => spawnSync(cmd, args, { stdio: 'inherit' }).status ?? 1;
let status = run('publint', ['run', 'temp/package.tgz', '--strict']);
// ESM-only packages: tell attw to skip the node10 and CommonJS-require rows they don't support by design.
const attwArgs = ['temp/package.tgz', '--format', 'table-flipped'];
if (esmOnly) attwArgs.push('--profile', 'esm-only');
status = run('attw', attwArgs) || status;
process.exit(status);
