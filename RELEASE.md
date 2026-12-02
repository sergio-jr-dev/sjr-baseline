# Releasing sjr-baseline

A Git tag such as `v0.1.0` identifies the source commit. An npm publication makes that package version installable. A GitHub Release adds notes and source downloads to an existing tag. Publish the release notes after verifying that the npm version is available.

## Checks on pull requests

[CI](./.github/workflows/ci.yml) runs for pull requests into `main` and for pushes to `main`. The pull request run checks the proposed merge, and the push run checks what actually landed. New runs for the same ref cancel older ones.

CI installs the locked workspace dependencies with pnpm, builds the English and Spanish Astro documentation, and packs the actual npm tarball. The build catches documentation and integration errors. The tarball check catches missing distribution files that the docs might still see through the workspace aliases. Vercel handles website deployment through its existing setup.

The workflows pin each Action to a commit so the code that runs stays fixed until its pin is updated. CI and package preparation use the contributor baseline of Node.js 22.23.4. The publishing job uses Node.js 24 with a bundled npm version that supports trusted publishing.

## First public release

1. Merge the changes and check that **Build docs and verify package** passed on the `main` commit you want to release. Review the first-release items in [PENDIENTES.md](./PENDIENTES.md) and make the repository public when ready.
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

4. Install `sjr-baseline@0.1.0` in a project outside this workspace and check the native and Lit examples in separate pages. Follow the [post-publication install check](./PENDIENTES.md) for all documented package managers.
5. In GitHub **Releases**, create a draft for the existing `v0.1.0` tag. Use **Package** and **Documentation** sections from the changelog. Link the deployed changelogs in [English](https://sjr-baseline.vercel.app/changelog/) and [Spanish](https://sjr-baseline.vercel.app/es/changelog/). Publish the draft once the install and the deployed documentation are verified.

See [publishing an unscoped npm package](https://docs.npmjs.com/creating-and-publishing-unscoped-public-packages/) and [managing GitHub Releases](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository).

## Later releases with trusted publishing

When preparing the next release, open `sjr-baseline` on npmjs.com and go to **Settings → Trusted publishing**. Add GitHub Actions for owner `sergio-jr-dev`, repository `sjr-baseline`, and workflow filename `publish.yml`. Leave the environment field empty and enable direct `npm publish`. Create the connection close to the next release because npm requires a first successful publish within two days of setup. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)

1. Bump the version in `packages/sjr-baseline/package.json`, update both changelog entries, merge, and tag the checked `main` commit with the matching stable `vX.Y.Z` tag. Push that tag.
2. Run [Publish to npm](./.github/workflows/publish.yml) against the tag. Replace `vX.Y.Z` with the actual tag. Without the `publish` input, the workflow validates the tag and stores the archive for inspection.

   ```sh
   gh workflow run publish.yml --ref vX.Y.Z
   ```

3. When ready, run it with publishing enabled. The publishing job downloads the archive from its own preparation job and sends it to npm without rebuilding it. Only that job can request the short-lived OIDC credential. On a public repository and package, npm adds provenance showing which workflow and ref produced the archive.

   ```sh
   gh workflow run publish.yml --ref vX.Y.Z -f publish=true
   gh run watch
   ```

4. Verify the npm version and the install before publishing the GitHub Release for the existing tag. If a workflow fails after sending the package, check npm for the version before retrying. Once npm accepts a name and version, that pair cannot be published again. Use a new version if the released contents need a fix.

See [running a workflow manually](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow) and [npm publish](https://docs.npmjs.com/cli/v11/commands/npm-publish/).
