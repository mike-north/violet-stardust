import { Extractor, ExtractorConfig } from '@microsoft/api-extractor';
// API Extractor wrapper with three modes (mirrors api-extractor-tools' run-api-extractor.mjs).
//   build:  writes d.ts rollups and api.json only. Never touches the tracked api.md. Part of `build`.
//   check:  build + fails if api.md would change (CI, verify:api-report).
//   update: build + rewrites api.md (generate:api-report, pre-push).
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const mode = process.argv[2];
if (!['build', 'check', 'update'].includes(mode)) {
  console.error('usage: run-api-extractor.mjs build|check|update');
  process.exit(2);
}
const cwd = process.cwd();
const configPath = join(cwd, 'api-extractor.json');
const raw = ExtractorConfig.loadFile(configPath);
if (mode === 'build') raw.apiReport = { ...raw.apiReport, enabled: false };
mkdirSync(join(cwd, 'api-report'), { recursive: true });
const config = ExtractorConfig.prepare({
  configObject: raw,
  configObjectFullPath: configPath,
  packageJsonFullPath: join(cwd, 'package.json'),
});
const result = Extractor.invoke(config, {
  localBuild: mode === 'update',
  showVerboseMessages: false,
});

// Dual-build libs: API Extractor writes one public rollup (.d.ts); ship it as .d.mts and .d.cts.
const pub = config.publicTrimmedFilePath;
if (pub && existsSync(pub)) {
  for (const ext of ['.d.mts', '.d.cts']) copyFileSync(pub, pub.replace(/\.d\.ts$/, ext));
}

if (!result.succeeded) {
  if (mode === 'check' && result.apiReportChanged) {
    console.error(
      'The public API changed: run `pnpm generate:api-report` and commit the api.md diff.',
    );
  }
  process.exit(1);
}
if (mode === 'update' && result.apiReportChanged) {
  console.error(
    'The public API changed and the report was updated. Commit api-report/ and push again to confirm.',
  );
  process.exit(1);
}
