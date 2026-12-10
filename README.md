# sjr-baseline

[![Published on webcomponents.org](https://img.shields.io/badge/webcomponents.org-published-blue.svg?style=flat-square)](https://www.webcomponents.org/element/sjr-baseline)

`<sjr-baseline>` is a Web Component that shows the Baseline status and browser support of CSS, HTML, and JavaScript features. It uses data from WebStatus.dev. Use `inline` within text, `badge` for a compact status, `card` for browser details, or `table` to compare several features.

[Documentation in English](https://sjr-baseline.vercel.app/) · [Documentación en español](https://sjr-baseline.vercel.app/es/) · [Live demo](https://sjr-baseline.vercel.app/started/live-demo/) · [Roadmap](./ROADMAP.md)

![The table variant compares Baseline status and browser versions for Cascade layers, @scope, and at-rule().](./docs/public/images/baseline-table-preview-en-dark.webp)

![The inline, badge, and card variants. The card shows the Baseline status and browser versions for Borders.](./docs/public/images/baseline-preview-en-light.webp)

## Quick start

Install the package from npm.

```sh
npm install sjr-baseline
```

Import the component in your client-side JavaScript.

```js
import 'sjr-baseline';
```

```html
<sjr-baseline feature-id="borders" variant="card"></sjr-baseline>
```

For Lit, use `import 'sjr-baseline/lit';` as your entry point. Both entry points register the same tag and support the same attributes. [Package usage](./packages/sjr-baseline/README.md) · [Attribute reference](https://sjr-baseline.vercel.app/reference/attributes/)

## Develop locally

From the repository root, use Node.js 22.23.4 or newer and the pnpm version pinned in `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm --filter sjr-baseline-docs dev
```

Open the URL printed by Astro. English is at `/` and Spanish is at `/es/`. The demo uses the component from the workspace. [Contribution guide](./CONTRIBUTING.md) · [Release guide](./RELEASE.md)

## Testing

Automated unit and browser tests for the native JavaScript and Lit implementations are planned for 0.3.0. [Roadmap](./ROADMAP.md#030)

## Credits and license

The component was built for BaselineLab and inspired by WebDX’s `baseline-status`. [BaselineLab](https://baselinelab.dev) · [WebDX baseline-status](https://github.com/web-platform-dx/baseline-status) · [WebStatus.dev](https://webstatus.dev/)

Project code is licensed under Apache-2.0. [License](./LICENSE) · [Third-party notices](./packages/sjr-baseline/THIRD_PARTY_NOTICES.md)
