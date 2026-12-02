import { cp, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = new URL('./src/', import.meta.url);
const dist = new URL('./dist', import.meta.url);
const catalog = 'baseline-icons.js';
const assetsPath = fileURLToPath(new URL('assets', source));
const catalogPath = fileURLToPath(new URL(catalog, source));
const rawSvgImport = /^import (\w+) from '(\.\/assets\/[^'\r\n]+\.svg)\?raw';\r?$/gm;

const catalogSource = await readFile(catalogPath, 'utf8');
const imports = [...catalogSource.matchAll(rawSvgImport)];
const svgConstants = new Map(
  await Promise.all(
    imports.map(async ([statement, name, svgPath]) => {
      const svg = await readFile(new URL(svgPath, source), 'utf8');
      return [statement, `const ${name} = ${JSON.stringify(svg)};`];
    }),
  ),
);
const catalogOutput = catalogSource.replace(rawSvgImport, (statement) => svgConstants.get(statement));

if (catalogOutput.includes('?raw')) {
  throw new Error(`Unhandled raw import in ${catalog}`);
}

const buildDirectory = await mkdtemp(new URL('./.build-', import.meta.url));

try {
  await cp(source, buildDirectory, {
    recursive: true,
    filter: (path) => path !== assetsPath && path !== catalogPath,
  });
  await writeFile(join(buildDirectory, catalog), catalogOutput);
  await rm(dist, { recursive: true, force: true });
  await rename(buildDirectory, dist);
} finally {
  await rm(buildDirectory, { recursive: true, force: true });
}
