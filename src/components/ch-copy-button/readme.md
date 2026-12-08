# ch-copy-button



<!-- Auto Generated Below -->


## Overview

A button that copies `value` to the clipboard and confirms it visually.

Rendered on top of `ch-button`, so `variant` and `size` behave exactly as
there. The label is the default slot; while the copied feedback is showing,
`copiedLabel` replaces it and the icon swaps from copy to check. The
feedback reverts after `copiedDuration` milliseconds, and a new copy
restarts the window.

`navigator.clipboard` only exists in secure contexts; when it is missing or
rejects, nothing is copied and `chCopyError` fires instead of `chCopy`.

## Properties

| Property         | Attribute         | Description                                                                                                                         | Type                                              | Default     |
| ---------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- | ----------- |
| `copiedDuration` | `copied-duration` | How long the copied feedback stays visible, in milliseconds.                                                                        | `number`                                          | `2000`      |
| `copiedLabel`    | `copied-label`    | Text shown instead of the slot content while the copied feedback is visible.                                                        | `string`                                          | `'Copied'`  |
| `disabled`       | `disabled`        | Whether the button is disabled.                                                                                                     | `boolean`                                         | `false`     |
| `label`          | `label`           | Accessible label forwarded to the inner `ch-button`'s native button. Use it when the visible content does not say what gets copied. | `string`                                          | `undefined` |
| `size`           | `size`            | Size, forwarded to the inner `ch-button`.                                                                                           | `"lg" \| "md" \| "sm"`                            | `'md'`      |
| `value`          | `value`           | The text written to the clipboard on click. An empty `value` disables the button — there is nothing meaningful to copy.             | `string`                                          | `''`        |
| `variant`        | `variant`         | Visual style, forwarded to the inner `ch-button`.                                                                                   | `"danger" \| "ghost" \| "primary" \| "secondary"` | `'ghost'`   |


## Events

| Event         | Description                                                     | Type                |
| ------------- | --------------------------------------------------------------- | ------------------- |
| `chCopy`      | Emitted after the clipboard write resolves.                     | `CustomEvent<void>` |
| `chCopyError` | Emitted when the clipboard is unavailable or the write rejects. | `CustomEvent<void>` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


## Dependencies

### Used by

 - [ch-code-block](../ch-code-block)

### Depends on

- [ch-button](../ch-button)

### Graph
```mermaid
graph TD;
  ch-copy-button --> ch-button
  ch-button --> ch-spinner
  ch-code-block --> ch-copy-button
  style ch-copy-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
