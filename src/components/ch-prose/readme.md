# ch-prose



<!-- Auto Generated Below -->


## Overview

Light-DOM typographic container for rendered Markdown, editorial copy, and legal HTML.

Uses `shadow: false` so nested descendants (`h1`–`h4`, `p`, lists, `blockquote`,
inline `code`, `pre`, `hr`, `a`, `table`) can be styled directly with Chucao tokens,
since `::slotted()` cannot reach past top-level slotted elements. All selectors in
`ch-prose.css` are scoped under the `ch-prose` tag.

It applies typography only: it adds no JavaScript behavior and never inserts headings.

## Properties

| Property  | Attribute | Description                                                           | Type                              | Default     |
| --------- | --------- | --------------------------------------------------------------------- | --------------------------------- | ----------- |
| `measure` | `measure` | Line length cap: `narrow` (45ch), `default` (65ch), or `wide` (80ch). | `"default" \| "narrow" \| "wide"` | `'default'` |
| `tone`    | `tone`    | Text tone: `default` (primary text) or `muted` (secondary text).      | `"default" \| "muted"`            | `'default'` |


## Slots

| Slot | Description                                                                                                                                                                                                                                                           |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|      | Semantic HTML prose content (`h1`–`h4`, `p`, `ul`, `ol`, `li`, `blockquote`, `code`, `pre`, `hr`, `a`, `table`).  ```html <ch-prose measure="default"> <h1>Título</h1> <p>Texto con un <a href="/docs">enlace</a> y <code>código</code> en línea.</p> </ch-prose> ``` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
