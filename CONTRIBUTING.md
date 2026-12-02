# Contributing to sjr-baseline

`<sjr-baseline>` shows the Baseline status and browser support of web features. You can contribute to the Web Component or to its English and Spanish documentation.

## Set up the workspace

Use Node.js 22.23.4 or newer and the pnpm version pinned in [package.json](./package.json). Run these commands from the repository root.

```sh
pnpm install --frozen-lockfile
pnpm --filter sjr-baseline-docs dev
```

The terminal shows the URL for the documentation site. English is at `/` and Spanish is at `/es/`. The demo in each language uses the local component source.

- [Component source](./packages/sjr-baseline/src/) contains the native and Lit implementations and their shared stylesheet.
- [Documentation source](./docs/src/content/docs/) contains the English pages and their [Spanish counterparts](./docs/src/content/docs/es/).
- [DESIGN.md](./DESIGN.md) describes the visual conventions for the site and the component.

## Use the project skills

Cloning the repository supplies the third-party skills in [`.agents/skills/`](./.agents/skills/). Codex discovers them there. Claude Code discovers them through the relative symbolic links in [`.claude/skills/`](./.claude/skills/). See the [skill list in AGENTS.md](./AGENTS.md#skills) and invoke a skill by name, for example `$seo-audit` in Codex or `/seo-audit` in Claude Code.

See the [source revisions and licenses](./.agents/skills/SOURCES.md) when updating a skill. Some skills use external tools or references. The upstream `design-md` workflow requires a Stitch project and its MCP server, and `web-design-guidelines` fetches the latest Vercel guidelines when invoked.

## Check your change

Build the documentation before proposing a change to the site, examples, or public component API.

```sh
pnpm --filter sjr-baseline-docs build
pnpm --filter sjr-baseline-docs preview
```

- For documentation changes, update the affected English and Spanish pages together. Check the links and run any changed code example in the browser.
- For component changes, try both entry points in separate pages. Both register `<sjr-baseline>`. When rendering changes, check the affected variants in light and dark mode and verify that links and controls work with keyboard focus.
- For packaging changes, inspect the tarball contents from the repository root.

  ```sh
  cd packages/sjr-baseline
  npm pack --dry-run
  ```

  Check for both entry points, the shared stylesheet, the README, and license notices. To test an actual installation, run `npm pack` and install the generated `.tgz` in a separate project.

- For third-party assets, record the source and license in the [third-party notices](./packages/sjr-baseline/THIRD_PARTY_NOTICES.md) and retain any required attribution.

## Open a pull request

Use a branch from `main` and keep the change focused. Write commit messages in English using [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/).

In the pull request, explain the user-visible change, note the checks you ran, and include screenshots if the appearance changed. For a bug, include the smallest example that reproduces it. If browser support matters, include the browser and version you tested.

GitHub Actions also builds the docs and checks the npm archive for pull requests into `main`. The [release guide](./RELEASE.md) explains the checks, the first publication, and later releases.

Project code is licensed under [Apache-2.0](./LICENSE).
