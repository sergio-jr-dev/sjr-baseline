# sjr-baseline

`<sjr-baseline>` displays the Baseline status of CSS, HTML, and JavaScript features using data from [WebStatus.dev](https://webstatus.dev/). It was built for [BaselineLab](https://baselinelab.dev).

[Documentation in English](https://sjr-baseline.vercel.app/started/quick-start/) · [Documentación en español](https://sjr-baseline.vercel.app/es/started/quick-start/)

## Install

```sh
npm install sjr-baseline
```

In your client-side JavaScript, choose one of the two entry points. Both register the same custom element and accept the same attributes.

In projects with server-side rendering, load the module on the client.

### Native JavaScript

```js
import 'sjr-baseline';
```

### Lit

```js
import 'sjr-baseline/lit';
```

## Use

```html
<sjr-baseline feature-id="borders" variant="card" theme="dark"></sjr-baseline>
```

<!--
```
<custom-element-demo>
  <template>
    <script type="module" src="https://cdn.jsdelivr.net/npm/sjr-baseline@0.2.0/dist/sjr-baseline.js"></script>
    <next-code-block></next-code-block>
  </template>
</custom-element-demo>
```
-->
```html
<sjr-baseline variant="table" feature-ids="cascade-layers scope supports-at-rule" theme="dark"></sjr-baseline>
```

- Look up a feature on [WebStatus.dev](https://webstatus.dev/) and use the ID at the end of its URL as `feature-id`.
- Use `inline` (the default) for text, `badge` for a compact status, or `card` to show browser support.
- To compare several features, use `variant="table"` and separate their IDs with spaces in `feature-ids`.
- Set `theme="light"` or `theme="dark"` to choose a color scheme for the element. Omit `theme` to inherit the page's color scheme.
- Set `lang="en"` or `lang="es"` to override the document's language.

Place HTML inside `<sjr-baseline>` to give readers an alternative when WebStatus data cannot load. [Fallback content](https://sjr-baseline.vercel.app/started/quick-start/#fallback-content) · [Contenido alternativo](https://sjr-baseline.vercel.app/es/started/quick-start/#contenido-alternativo)

## License

Apache-2.0. See [LICENSE](./LICENSE) and [third-party notices](./THIRD_PARTY_NOTICES.md).
