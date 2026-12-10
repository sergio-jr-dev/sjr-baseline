---
version: alpha
name: sjr-baseline
description: Visual conventions for the bilingual documentation and the sjr-baseline Web Component.
colors:
  primary: "#315781"
  docs-link-dark: "#a9c5eb"
  docs-surface-light: "#f8fafd"
  docs-surface-dark: "#0f141d"
  docs-text-light: "#34455d"
  docs-text-dark: "#c1ccdc"
  component-surface-light: "#f6f8fb"
  component-surface-dark: "#1c2430"
  component-text-light: "#17212e"
  component-text-dark: "#e7edf6"
  widely-available: "#1ea446"
  newly-available: "#1b6ef3"
  limited-availability: "#f09409"
  unknown-status-light: "#576676"
  unknown-status-dark: "#a9b5c6"
typography:
  docs-body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', 'Noto Sans', Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji', 'Segoe UI Symbol', 'Noto Color Emoji'"
    fontSize: 1rem
    lineHeight: 1.75
  docs-inline-code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace"
  component-badge:
    fontFamily: inherit
    fontSize: 0.875rem
    fontWeight: 650
    lineHeight: 1
rounded:
  code-block: 0.5rem
  homepage-card: 0.75rem
  demo-panel: 0.625rem
  component: 15px
spacing:
  demo-panel: 1rem
  component-inline: 0.85rem
  component-card: 0.85rem
components:
  docs-body-light:
    backgroundColor: "{colors.docs-surface-light}"
    textColor: "{colors.docs-text-light}"
    typography: "{typography.docs-body}"
  docs-body-dark:
    backgroundColor: "{colors.docs-surface-dark}"
    textColor: "{colors.docs-text-dark}"
    typography: "{typography.docs-body}"
  docs-link-light:
    backgroundColor: "{colors.docs-surface-light}"
    textColor: "{colors.primary}"
  docs-link-dark:
    backgroundColor: "{colors.docs-surface-dark}"
    textColor: "{colors.docs-link-dark}"
  docs-inline-code:
    typography: "{typography.docs-inline-code}"
  code-block:
    rounded: "{rounded.code-block}"
  homepage-card:
    rounded: "{rounded.homepage-card}"
  demo-panel:
    padding: "{spacing.demo-panel}"
    rounded: "{rounded.demo-panel}"
  component-inline-light:
    backgroundColor: "{colors.component-surface-light}"
    textColor: "{colors.component-text-light}"
    padding: "{spacing.component-inline}"
    rounded: "{rounded.component}"
  component-inline-dark:
    backgroundColor: "{colors.component-surface-dark}"
    textColor: "{colors.component-text-dark}"
    padding: "{spacing.component-inline}"
    rounded: "{rounded.component}"
  component-badge-light:
    backgroundColor: "{colors.component-surface-light}"
    textColor: "{colors.component-text-light}"
    typography: "{typography.component-badge}"
    rounded: "{rounded.component}"
  component-badge-dark:
    backgroundColor: "{colors.component-surface-dark}"
    textColor: "{colors.component-text-dark}"
    typography: "{typography.component-badge}"
    rounded: "{rounded.component}"
  component-card:
    padding: "{spacing.component-card}"
    rounded: "{rounded.component}"
  indicator-widely-available:
    backgroundColor: "{colors.widely-available}"
  indicator-newly-available:
    backgroundColor: "{colors.newly-available}"
  indicator-limited-availability:
    backgroundColor: "{colors.limited-availability}"
  indicator-unknown-light:
    backgroundColor: "{colors.unknown-status-light}"
  indicator-unknown-dark:
    backgroundColor: "{colors.unknown-status-dark}"
---

# sjr-baseline design

## Overview

The documentation helps web developers install the component, compare its variants, and find the public API. The homepage uses a short introduction, two actions, and a product screenshot. The component presents Baseline information with the same visual language in native JavaScript and Lit.

## Colors

The documentation pairs cool neutral surfaces with blue links. [The site theme](./docs/src/styles/theme.css) extends Starlight. Use the existing Starlight color roles for navigation, borders, and controls.

The [component stylesheet](./packages/sjr-baseline/src/styles/inline.css) keeps its own surface, text, and status colors so it can be embedded on other sites. It inherits the host page's `color-scheme` and accepts `theme="light"` or `theme="dark"` per instance. Green, blue, amber, and gray distinguish the four status accents. Pair the accent with the localized state label.

## Typography

The site uses Starlight's system font stack for prose and a monospace stack for code. Documentation body text starts at `1rem` with a `1.75` line height. Standard page headings use a `1.2` line height. Starlight steps the first two heading levels from `2.1875rem` and `1.8125rem` to `2.625rem` and `2.1875rem` at its wider layout. Keep heading and body sizes in `rem` so they respond to user text settings.

The component inherits its surrounding font family. The `inline` variant inherits its text size. The `badge` uses compact status text. The card starts at `1.125rem` with a `1.25` line height, and its status and browser chips use `0.875rem` text.

## Layout

- Keep the Starlight reading column and sidebar. The [homepage](./docs/src/styles/home.css) separates the introduction and screenshot at `50rem`. Below that width they stack. Feature cards switch from two columns to one below `44rem`.
- Use the same structure for English and Spanish. The homepage has localized screenshots for light and dark mode. Keep the image proportional and provide descriptive alternative text.
- Keep demo fields in a wrapping row and examples in a single column. Let code snippets wrap and keep the copy controls available for the visible example.
- Adapt the card to its own container. Below `22rem`, stack the card heading and details and place browser chips in two columns. Let translated names and status text wrap.

## Elevation & Depth

Separate the documentation surfaces with fills and thin borders. The homepage cards use the navigation surface with a subtle outline. The component uses a small status-tinted shadow and mixes the card and chip surfaces with the status color. The tooltip uses a compact shadow and the base component surface.

## Shapes

Use the radius tokens for code blocks, homepage cards, demo panels, and the component. The component uses `corner-shape: squircle` where supported and retains its border radius across browsers. Status dots are circular.

## Components

- **Inline.** Place the feature name and status together with a small dot. Keep the WebStatus link and its visible keyboard focus when a feature is available.
- **Badge.** Show the status icon and label in a compact indicator. Put any needed feature name in the surrounding text.
- **Card.** Show the feature name, status, available year, and browser details. The chips present versions or status icons and keep accessible names. Use the shared [tooltip behavior](./packages/sjr-baseline/src/card-tooltip.js) for desktop and mobile details. The popovers respond to hover and keyboard focus, close on Escape, and fall back to a native title when the required browser features are unavailable.
- **Table.** Keep the caption, row headings, and browser columns in a semantic table. Tint each row by its Baseline status and share the card's badges and tooltips. Use an icon with accessible text when a browser version is missing. Keep the Baseline status readable as text and allow horizontal scrolling within the table on narrow screens.
- **Feedback.** Use the [localized states](./packages/sjr-baseline/src/messages.js) for a missing feature ID, loading, an unknown feature, or a request error. Keep these messages legible inside the selected variant.
- **Demo controls.** Use [visible labels and native selects](./docs/src/components/sjr-baseline/SjrBaselinePlayground.astro). Keep the selected feature, theme, browser version format, and copyable markup in sync. Controls are disabled until initialized, and the browser version format is disabled for an unknown feature.

## Do's and Don'ts

- Reuse Starlight navigation, the shared component stylesheet, and the shared demo when adding the same interaction in another place.
- Use status accents to support text and icons. Keep links, keyboard focus, and state labels recognizable in both color schemes.
- Match public attributes, CSS parts, and visible behavior across native and Lit. Follow the [attribute reference](./docs/src/content/docs/reference/attributes.mdx) and [styling reference](./docs/src/content/docs/reference/styling.mdx) for consumer-facing names.

## Accessibility & Responsive Behavior

Use WCAG 2.2 AA as the design target. Check text contrast against the rendered surface, including tinted cards, hover states, and user-facing feedback. Aim for at least 4.5:1 for normal text and 3:1 for large text and for visual information needed to identify controls and their states.

Keep visible keyboard focus and test native controls, links, and tooltip dismissal. Preserve the text and accessible names that identify the state when colors are overridden. Keep the forced-colors tooltip outline. Use immediate state changes for new interactions by default and respect reduced-motion preferences when introducing motion.

Check at 320 CSS px and at 200% text size. Let controls and content grow, especially with longer translations. Check the Starlight header, the demo field row, and card chips when verifying narrow or enlarged layouts.

In Chrome, the English homepage and Spanish demo fit at 320 CSS px with default text and at 640 CSS px with the root text size set to 200%. Combining 320 CSS px and 200% root text causes horizontal overflow on both pages. The demo's field row still wraps inside its container.
