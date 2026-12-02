# sjr-baseline

`<sjr-baseline>` displays the Baseline status of CSS, HTML, and JavaScript features using data from [WebStatus.dev](https://webstatus.dev/). It was built for [BaselineLab](https://baselinelab.dev).

## Install

```sh
npm install sjr-baseline
```

In your client-side JavaScript, choose one of the two entry points. Both register the same custom element and accept the same attributes.

```js
import 'sjr-baseline'; // Native JavaScript
// import 'sjr-baseline/lit'; // Lit
```

In projects with server-side rendering, load the module on the client.

## Use

```html
<sjr-baseline feature-id="borders" variant="card" theme="dark"></sjr-baseline>
```

- Look up a feature on [WebStatus.dev](https://webstatus.dev/) and use the ID at the end of its URL as `feature-id`.
- Use `inline` (the default) for text, `badge` for a compact status, or `card` to show browser support.
- Set `theme="light"` or `theme="dark"` to choose a color scheme for the element. Omit `theme` to inherit the page's color scheme.
- Set `lang="en"` or `lang="es"` to override the document's language.

## License

Apache-2.0. See [LICENSE](./LICENSE) and [third-party notices](./THIRD_PARTY_NOTICES.md).
