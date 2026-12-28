# ch-app-bar



<!-- Auto Generated Below -->


## Overview

Top-level application bar rendered as a semantic `<header>` landmark with
`brand`, `nav`, and `actions` slots.

The bar owns no navigation state, routing, or built-in hamburger drawer; the
consumer slots the markup it needs. When `sticky` is enabled, the component
measures its rendered border-box height via `ResizeObserver` (falling back to
`getBoundingClientRect().height`) and publishes `--ch-app-bar-height` on the
host and on `document.documentElement` so sticky `ch-page-header` elements
offset beneath it automatically. Reference counting keeps the root variable
synchronized when multiple sticky bars coexist.

Customize stacking order with `--ch-app-bar-z-index` (default `10`).

```html
<ch-app-bar label="Primary header">
  <a slot="brand" href="/">Chucao</a>
  <nav slot="nav" aria-label="Main">
    <a href="/docs">Docs</a>
  </nav>
  <a slot="actions" href="/login">Sign in</a>
</ch-app-bar>
```

## Properties

| Property | Attribute | Description                                                                                                                       | Type      | Default     |
| -------- | --------- | --------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------- |
| `blur`   | `blur`    | Applies a translucent blurred backdrop; automatically falls back to an opaque surface under `prefers-reduced-transparency: reduce`. | `boolean` | `true`      |
| `label`  | `label`   | Optional accessible name exposed as `aria-label` on the rendered `<header>` landmark.                                             | `string`  | `undefined` |
| `sticky` | `sticky`  | Pins the app bar to the top of its scroll container and publishes `--ch-app-bar-height` on `document.documentElement`.            | `boolean` | `true`      |


## Slots

| Slot      | Description                                                     |
| --------- | --------------------------------------------------------------- |
| `actions` | Trailing controls or links aligned to the end.                  |
| `brand`   | Brand mark, wordmark, or home link aligned to the start.        |
| `nav`     | Consumer-provided navigation markup in the middle region.       |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
