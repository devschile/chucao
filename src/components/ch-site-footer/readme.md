# ch-site-footer



<!-- Auto Generated Below -->


## Overview

Site-level footer rendered as a semantic `<footer>` landmark with `brand`,
`links`, and `legal` slots.

The footer renders only consumer-slotted content with no hardcoded links,
copy, or current-year prop. The `links` slot arranges direct children in a
responsive grid controlled by `columns` (clamped to `1`…`6` and exposed as
`--ch-site-footer-columns`), stacking to a single column at `48rem` and
below.

```html
<ch-site-footer columns="3" label="Site footer">
  <div slot="brand">
    <strong>Chucao</strong>
    <p>devsChile design system</p>
  </div>
  <nav slot="links" aria-label="Library">
    <a href="/components">Components</a>
  </nav>
  <p slot="legal">MIT License</p>
</ch-site-footer>
```

## Properties

| Property  | Attribute | Description                                                                                             | Type     | Default     |
| --------- | --------- | ------------------------------------------------------------------------------------------------------- | -------- | ----------- |
| `columns` | `columns` | Number of grid columns for the `links` slot on wide viewports, clamped to integers between `1` and `6`. | `number` | `1`         |
| `label`   | `label`   | Optional accessible name exposed as `aria-label` on the rendered `<footer>` landmark.                   | `string` | `undefined` |


## Slots

| Slot    | Description                                                                             |
| ------- | --------------------------------------------------------------------------------------- |
| `brand` | Wordmark, emblem, or short tagline shown above the links.                               |
| `legal` | Copyright notice, license, or contact details separated from upper regions.             |
| `links` | One or more navigation columns or inline link rows arranged in a responsive grid.       |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
