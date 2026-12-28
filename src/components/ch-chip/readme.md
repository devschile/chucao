# ch-chip



<!-- Auto Generated Below -->


## Overview

Compact pill for metadata, filters, navigation links or removable values.

`mode` selects strictly mutually exclusive markup so interactive elements are
never nested:
- `static` (default) renders a plain `<span>`.
- `toggle` renders a `<button type="button">` with `aria-pressed`; selected
  state combines a check glyph, accent border and semibold text so colour is
  never the only cue.
- `link` renders an `<a>` (preserving native new-tab and copy-link behavior)
  or a non-interactive `<span aria-disabled="true">` when `disabled`.
- `removable` renders a `<span>` wrapping the label and a separate remove
  `<button type="button">`. Clicking the button or pressing `Delete` or
  `Backspace` while the remove button has focus emits `chRemove`.

Unknown `mode` values fall back to `'static'` and unknown `size` values fall
back to `'md'`.

```html
<ch-chip>TypeScript</ch-chip>
<ch-chip mode="toggle" selected>Activos</ch-chip>
<ch-chip mode="link" href="/docs">Docs</ch-chip>
<ch-chip mode="removable">Filtro</ch-chip>
```

## Properties

| Property         | Attribute         | Description                                                                                                       | Type                                            | Default     |
| ---------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ----------- |
| `disabled`       | `disabled`        | Disables interaction for `toggle`, `link` and `removable` modes.                                                  | `boolean`                                       | `false`     |
| `href`           | `href`            | Destination URL for `mode="link"`.                                                                                | `string`                                        | `undefined` |
| `mode`           | `mode`            | Interaction mode: `static` (default), `toggle`, `link`, or `removable`.                                           | `"link" \| "removable" \| "static" \| "toggle"` | `'static'`  |
| `rel`            | `rel`             | Relationship tokens for `mode="link"`. Preserved when `_blank` appends `noopener noreferrer`.                     | `string`                                        | `undefined` |
| `removableLabel` | `removable-label` | Accessible label for the remove button in `mode="removable"`. Defaults to `Quitar <texto>` or `Quitar`.           | `string`                                        | `undefined` |
| `selected`       | `selected`        | Pressed state for `mode="toggle"`. Ignored in other modes.                                                        | `boolean`                                       | `false`     |
| `size`           | `size`            | Visual size: `sm` or `md` (default).                                                                              | `"md" \| "sm"`                                  | `'md'`      |
| `target`         | `target`          | Browsing context for `mode="link"`. `_blank` adds `noopener noreferrer` to `rel`.                                 | `string`                                        | `undefined` |


## Events

| Event      | Description                                                                                      | Type                   |
| ---------- | ------------------------------------------------------------------------------------------------ | ---------------------- |
| `chRemove` | Emitted when the remove button in `mode="removable"` is clicked or receives `Delete`/`Backspace`. | `CustomEvent<void>`    |
| `chToggle` | Emitted when a `mode="toggle"` chip is activated, with the next selected state.                  | `CustomEvent<boolean>` |


## Slots

| Slot     | Description                                         |
| -------- | --------------------------------------------------- |
|          | Label text for the chip.                            |
| `"icon"` | Optional leading icon rendered before the label.    |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
