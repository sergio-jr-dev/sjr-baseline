# sjr-baseline repository guide

## Workspace and checks

- `packages/sjr-baseline/` contains the package. Its public imports are `sjr-baseline` for native JavaScript and `sjr-baseline/lit` for Lit.
- `docs/` contains the Astro and Starlight site. English uses `/` and Spanish uses `/es/`. Development resolves the component from the workspace source.
- Use the Node and pnpm versions described in [CONTRIBUTING.md](./CONTRIBUTING.md). From the root, use `pnpm --filter sjr-baseline-docs dev` for local work and `pnpm --filter sjr-baseline-docs build` for the static build.
- For package changes, run `npm pack --dry-run` from `packages/sjr-baseline`. Test the real tarball outside the workspace when changing entry points, shipped assets, or package metadata. Edit the source and build script. Treat `dist/` as generated output.

## Component and documentation

- Keep the `inline`, `badge`, and `card` renderers separate and readable. Reuse shared CSS and WebStatus normalization. Preserve the connection and request lifecycle of each implementation.
- Keep public attributes, variants, custom properties, and CSS parts consistent across native and Lit. Test the implementations in separate documents because they register the same tag.
- When changing public behavior, update the affected guide, reference, or demo in both languages. Use matching slugs, localized links, and copyable examples. Use the date requested by the maintainer for each changelog entry in both languages.
- Follow [DESIGN.md](./DESIGN.md) for visual work. Use the existing Starlight components and shared demo. Verify the affected behavior in the browser and report the scope of the checks.
- Keep asset sources and third-party notices together. Update the [third-party notices](./packages/sjr-baseline/THIRD_PARTY_NOTICES.md) when changing distributed assets.

## Skills

Use the relevant third-party skill from `.agents/skills/` for the tasks below. The [source revisions and licenses](./.agents/skills/SOURCES.md) are recorded alongside the copies. Claude Code uses the same files through the relative links in `.claude/skills/`.

| Skill | Use |
| --- | --- |
| [`astro`](./.agents/skills/astro/SKILL.md) | Astro and Starlight configuration, bilingual MDX and static builds |
| [`playwright`](./.agents/skills/playwright/SKILL.md) | Browser verification of navigation, layout, demos and component states |
| [`design-md`](./.agents/skills/design-md/SKILL.md) | Generating design documentation from a Stitch project |
| [`seo-audit`](./.agents/skills/seo-audit/SKILL.md) | Technical SEO for the English and Spanish documentation |
| [`web-design-guidelines`](./.agents/skills/web-design-guidelines/SKILL.md) | Accessibility and interface review for the site, demo and Web Component |

When using the Playwright skill's wrapper from the repository root, set `PWCLI="$PWD/.agents/skills/playwright/scripts/playwright_cli.sh"`.

## Working in this repository

- Check the current branch and worktree before editing so that existing changes stay attributable. Follow the branch and scope requested by the maintainer.
- Use Conventional Commits in English. Treat the commit, push, merge, npm publication, and deployment as separate steps.
- Prefer a patch for direct text edits. After editing, end the turn with **Archivos de este turno**, linking every added, modified, renamed, or deleted file and describing the change. Use **Last Turn** when the Codex review panel is available.
