import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import { setTimeout } from 'node:timers/promises';

const [archive, mode] = process.argv.slice(2);
const archiveName = basename(archive ?? '');
const version = archiveName.match(/^sjr-baseline-(\d+\.\d+\.\d+)\.tgz$/)?.[1];
if (!version || !['check', 'wait'].includes(mode)) {
  throw new Error('Usage: node check-npm-release.mjs sjr-baseline-X.Y.Z.tgz check|wait');
}

const packageName = 'sjr-baseline';
const registry = `https://registry.npmjs.org/${packageName}`;
const versionUrl = `${registry}/${version}`;
const tarballUrl = `${registry}/-/${archiveName}`;
const integrity = (bytes) => `sha512-${createHash('sha512').update(bytes).digest('base64')}`;
const expectedIntegrity = integrity(await readFile(archive));

async function fetchRegistry(url) {
  try {
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10_000) });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`npm registry returned HTTP ${response.status} for ${url}`);
    return response;
  } catch (error) {
    if (mode === 'check') throw error;
    console.warn(error.message);
    return null;
  }
}

async function isPublished() {
  const response = await fetchRegistry(versionUrl);
  if (!response) return false;

  const metadata = await response.json();
  if (metadata.name !== packageName || metadata.version !== version) {
    throw new Error(`Unexpected package metadata at ${versionUrl}`);
  }
  if (metadata.dist?.integrity !== expectedIntegrity) {
    throw new Error(`${packageName}@${version} already exists with different package contents.`);
  }
  return true;
}

if (mode === 'check') {
  console.log(await isPublished());
} else {
  const attempts = 20;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const published = await isPublished();
    const tarball = published ? await fetchRegistry(tarballUrl) : null;
    if (tarball) {
      const bytes = Buffer.from(await tarball.arrayBuffer());
      if (integrity(bytes) !== expectedIntegrity) {
        throw new Error(`The public tarball for ${packageName}@${version} has different contents.`);
      }
      console.log(`Verified ${packageName}@${version} in the public npm registry.`);
      break;
    }
    if (attempt === attempts) {
      throw new Error(`${packageName}@${version} is not downloadable from npm yet. Retry the release workflow.`);
    }
    console.log(`Waiting for ${packageName}@${version} to become available on npm (${attempt}/${attempts}).`);
    await setTimeout(15_000);
  }
}
