import { readFile } from 'node:fs/promises';

const version = process.argv[2];
if (!/^\d+\.\d+\.\d+$/.test(version ?? '')) {
  throw new Error('Pass a stable version such as 0.1.2.');
}

const site = 'https://sjr-baseline.vercel.app';
const docs = new URL('../../docs/src/content/docs/', import.meta.url);

async function readReleaseNotes(path) {
  const changelog = await readFile(new URL(path, docs), 'utf8');
  const lines = changelog.split(/\r?\n/);
  const start = lines.indexOf(`## ${version}`);
  if (start === -1) throw new Error(`Missing ${version} in ${path}.`);

  const end = lines.findIndex((line, index) => index > start && line.startsWith('## '));
  const notes = lines.slice(start + 1, end === -1 ? lines.length : end)
    .filter((line) => !line.startsWith('<time '))
    .join('\n')
    .trim();
  if (!notes) throw new Error(`Empty ${version} entry in ${path}.`);

  return notes.replace(/^### /gm, '## ').replace(/\]\(\/(?!\/)/g, `](${site}/`);
}

const [notes] = await Promise.all([
  readReleaseNotes('changelog.mdx'),
  readReleaseNotes('es/changelog.mdx'),
]);

console.log(`[Install sjr-baseline ${version} from npm](https://www.npmjs.com/package/sjr-baseline/v/${version})

${notes}

[Changelog](${site}/changelog/) · [Historial de cambios](${site}/es/changelog/)`);
