# Releasing sjr-baseline

A Git tag such as `v0.2.0` identifies the source commit and starts publication. An npm publication makes that package version installable. Once the public npm tarball is verified, a GitHub Release adds notes and source downloads to the tag.

## Checks on pull requests

[CI](./.github/workflows/ci.yml) runs for pull requests into `main` and for pushes to `main`. The pull request run checks the proposed merge, and the push run checks what actually landed. New runs for the same ref cancel older ones.

CI installs the locked workspace dependencies with pnpm, builds the English and Spanish Astro documentation, and packs the actual npm tarball. The build catches documentation and integration errors. The tarball check catches missing distribution files that the docs might still see through the workspace aliases. Vercel handles website deployment through its existing setup.

The workflows pin each Action to a commit so the code that runs stays fixed until its pin is updated. CI and package preparation use the contributor baseline of Node.js 22.23.4. The publishing job uses Node.js 24 with a bundled npm version that supports trusted publishing.

## First public release (historical)

This procedure bootstrapped `0.1.0` before the package had a trusted publisher.

1. Merge the changes and check that **Build docs and verify package** passed on the `main` commit you want to release. Make the repository public when ready.
2. Verify that `packages/sjr-baseline/package.json` says `0.1.0` and that the [English](./docs/src/content/docs/changelog.mdx) and [Spanish](./docs/src/content/docs/es/changelog.mdx) changelog entries reflect the release. Create the tag from the checked commit on `main`.

   ```sh
   git switch main
   git pull --ff-only origin main
   git tag -a v0.1.0 -m "sjr-baseline 0.1.0"
   git push origin refs/tags/v0.1.0
   ```

3. Use your npm account with two-factor authentication for the first publish. npm configures trusted publishers from an existing package's settings. From the same checkout, build and inspect the archive with the CI script. The dry run shows what npm would publish and leaves the registry unchanged.

   ```sh
   npm login --registry=https://registry.npmjs.org
   release_dir=$(mktemp -d)
   release_tarball=$(node .github/scripts/pack-package.mjs "$release_dir")
   npm publish "$release_tarball" --access public --ignore-scripts --dry-run --registry=https://registry.npmjs.org
   ```

   When ready to make the package installable, publish that same archive and complete npm's authentication prompt.

   ```sh
   npm publish "$release_tarball" --access public --ignore-scripts --registry=https://registry.npmjs.org
   npm view sjr-baseline@0.1.0 version --registry=https://registry.npmjs.org
   ```

4. Verify the documented npm, pnpm, and Yarn install commands for `sjr-baseline@0.1.0` in a project outside this workspace. Check the native and Lit examples in separate pages, then update both quick-start guides to reflect the published version.
5. In GitHub **Releases**, create a draft for the existing `v0.1.0` tag. Use **Package** and **Documentation** sections from the changelog. Link the deployed changelogs in [English](https://sjr-baseline.vercel.app/changelog/) and [Spanish](https://sjr-baseline.vercel.app/es/changelog/). Publish the draft once the install and the deployed documentation are verified.

See [publishing an unscoped npm package](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/) and [managing GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).

## Later releases with trusted publishing

The npm trusted publisher uses the `publish.yml` workflow in `sergio-jr-dev/sjr-baseline`. The publishing job requests a short-lived OIDC credential to send the workflow's verified tarball to npm. npm adds provenance on the public package. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)

1. Prepare the version in `packages/sjr-baseline/package.json` and one entry in each changelog. Contributor PRs can merge independently. The maintainer chooses when to include those changes in a release.
2. Merge the release changes and wait for CI to pass on that exact commit on `main`. Create and push a matching stable tag. Replace `0.2.0` with the prepared version.

   ```sh
   git switch main
   git pull --ff-only origin main
   git tag -a v0.2.0 -m "sjr-baseline 0.2.0"
   git push origin refs/tags/v0.2.0
   ```

3. Follow [Publish to npm](./.github/workflows/publish.yml) in GitHub Actions. It verifies the tag, CI result, and package contents, then publishes to npm and waits until the public tarball matches. It creates the GitHub Release from the English changelog entry and links both language versions of the changelog.

### Verify or resume a tagged release

Run the workflow manually to inspect the archive and release notes for an existing tag. Replace `vX.Y.Z` with the actual tag.

```sh
gh workflow run publish.yml --ref vX.Y.Z
```

Enable publication to resume after a failed run. If npm already has the matching archive, the workflow proceeds to verify the public download and create any missing GitHub Release. An existing public release keeps its notes. If npm has different contents for that version, prepare a new version.

```sh
gh workflow run publish.yml --ref vX.Y.Z -f publish=true
gh run watch --exit-status
```

These commands use the workflow at the specified tag. Tags created before the automation follow the workflow that shipped with their commit.

See [running a workflow manually](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) and [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/).
