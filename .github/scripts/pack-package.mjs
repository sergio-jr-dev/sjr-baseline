import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const destination = process.argv[2];
if (!destination) {
  throw new Error('Pass a directory for the npm tarball.');
}

const outputDirectory = resolve(destination);
const packageDirectory = fileURLToPath(new URL('../../packages/sjr-baseline/', import.meta.url));
mkdirSync(outputDirectory, { recursive: true });

const output = execFileSync('npm', ['pack', '--json', '--pack-destination', outputDirectory], {
  cwd: packageDirectory,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'inherit'],
});
const [archive] = JSON.parse(output);
const files = new Set(archive.files.map(({ path }) => path));
const requiredFiles = [
  'package.json',
  'LICENSE',
  'README.md',
  'THIRD_PARTY_NOTICES.md',
  'dist/sjr-baseline.js',
  'dist/sjr-baseline-lit.js',
  'dist/baseline-icons.js',
  'dist/styles/inline.css',
];
const missingFiles = requiredFiles.filter((file) => !files.has(file));
if (missingFiles.length > 0) {
  throw new Error(`Missing files in ${archive.filename}: ${missingFiles.join(', ')}`);
}

console.log(join(outputDirectory, archive.filename));
