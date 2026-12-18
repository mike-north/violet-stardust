// Utility type test check: exported type aliases with type parameters whose body computes something
// (conditional, infer, mapped, template literal) must be used in at least one type-test file.
// Reads temp/<name>.api.json from API Extractor. Run per lib after verify:api-report.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const apiJson = join('temp', `${pkg.name.split('/').pop()}.api.json`);
if (!existsSync(apiJson)) {
  console.error(`missing ${apiJson}; run verify:api-report first`);
  process.exit(1);
}
const model = JSON.parse(readFileSync(apiJson, 'utf8'));
const computes = /\bextends\b[^?]*\?|\binfer\b|\bin keyof\b|\[\s*\w+\s+in\b|`[^`]*\$\{/;
const flagged = [];
const walk = (n) => {
  if (n.kind === 'TypeAlias' && n.typeParameters?.length) {
    const body = n.excerptTokens.map((t) => t.text).join('');
    if (computes.test(body)) flagged.push(n.name);
  }
  for (const m of n.members ?? []) walk(m);
};
walk(model);
const testFiles = existsSync('tests')
  ? readdirSync('tests', { recursive: true })
      .map(String)
      .filter((f) => f.endsWith('.test-d.ts'))
  : [];
const text = testFiles.map((f) => readFileSync(join('tests', f), 'utf8')).join('\n');
const missing = flagged.filter((name) => {
  const uses = text.match(new RegExp(`\\b${name}\\b`, 'g')) ?? [];
  return uses.length < 2; // the import plus at least one use
});
for (const name of missing) console.error(`✖ ${pkg.name}: utility type ${name} has no type test.`);
console.log(`utility types: ${flagged.join(', ') || 'none'}; untested: ${missing.length}`);
process.exit(missing.length ? 1 : 0);
