# ch-code-block



<!-- Auto Generated Below -->


## Overview

A developer code snippet with a copy button.

Pass the source through `code` and it renders line by line, preserving
indentation; the copy button receives the same string. Alternatively leave
`code` empty and put already-highlighted markup (Shiki, Prism) in the
default slot — the component reads its `textContent` so copying still
produces plain text.

`filename` or `language` turn on a header bar with a caption; without
either, the copy button floats over the top-right corner. `showLineNumbers`
adds a gutter that is `aria-hidden` and unselectable, so a mouse selection
never picks up the numbers. `highlightLines="2,5-7"` marks rows with an
accent edge.

The `<pre>` is focusable (`role="region"`) so a keyboard user can scroll
code that overflows sideways or hits `maxHeight`.

```html
<ch-code-block filename="src/index.ts" language="ts" highlight-lines="2">
  <span slot="actions"><ch-button size="sm" variant="ghost">Abrir</ch-button></span>
</ch-code-block>
```

## Properties

| Property          | Attribute           | Description                                                     | Type      | Default     |
| ----------------- | ------------------- | --------------------------------------------------------------- | --------- | ----------- |
| `code`            | `code`              | Raw source code. Preserves exact indentation and newlines.      | `string`  | `undefined` |
| `copyable`        | `copyable`          | Render a copy button bound to the resolved code. On by default. | `boolean` | `true`      |
| `filename`        | `filename`          | File path or title shown in the header bar.                     | `string`  | `undefined` |
| `highlightLines`  | `highlight-lines`   | Comma-separated lines and ranges (`"2,5-7"`) to highlight.      | `string`  | `undefined` |
| `language`        | `language`          | Language identifier (`ts`, `bash`, `html`…), shown as a tag.    | `string`  | `undefined` |
| `maxHeight`       | `max-height`        | CSS length constraining the height, with vertical scroll.       | `string`  | `undefined` |
| `showLineNumbers` | `show-line-numbers` | Render a non-selectable, `aria-hidden` line-number gutter.      | `boolean` | `false`     |
| `wrap`            | `wrap`              | Wrap long lines instead of scrolling horizontally.              | `boolean` | `false`     |


## Slots

| Slot        | Description      |
| ----------- | ---------------- |
|             | The default slot |
| `"actions"` |                  |


## Dependencies

### Depends on

- [ch-copy-button](../ch-copy-button)

### Graph
```mermaid
graph TD;
  ch-code-block --> ch-copy-button
  ch-copy-button --> ch-button
  ch-button --> ch-spinner
  style ch-code-block fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
