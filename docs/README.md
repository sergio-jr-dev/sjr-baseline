# sjr-baseline

`<sjr-baseline>` is a web component that displays the Baseline status of CSS, HTML, and JavaScript features using data from [WebStatus.dev](https://webstatus.dev/). It was built for [BaselineLab](https://baselinelab.dev) and is inspired by the WebDX [baseline-status](https://github.com/web-platform-dx/baseline-status) component.

The native JavaScript and Lit implementations share the same tag and attributes. Use `inline` within text, `badge` for a compact status, or `card` to show browser versions where available.

![The three sjr-baseline variants from the documentation homepage. The card shows the Baseline status and browser versions for Borders.](./public/images/baseline-preview-en-light.webp)

## Run the documentation locally

Use Node.js 22.23.4 or newer and the pnpm version specified in the root `package.json`. From the repository root, install the workspace dependencies and start the Starlight development server.

```sh
pnpm install
pnpm --filter sjr-baseline-docs dev
```

Open the [English documentation](http://localhost:4321/) or the [Spanish documentation](http://localhost:4321/es/). Both include an interactive demo that uses the component from the workspace.

## Build and preview

```sh
pnpm --filter sjr-baseline-docs build
pnpm --filter sjr-baseline-docs preview
```

The static build is written to `docs/dist/`. Open the URL printed by the preview command.

## Repository layout

- [`packages/sjr-baseline/`](../packages/sjr-baseline/) contains the component source, shared styles, and icons.
- [`docs/`](./) contains the Starlight site. The English pages are in [`src/content/docs/`](./src/content/docs/) and the Spanish pages are in [`src/content/docs/es/`](./src/content/docs/es/).
