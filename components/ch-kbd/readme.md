# ch-kbd



<!-- Auto Generated Below -->


## Overview

Inline keyboard key or shortcut.

Without `keys`, the default slot renders inside a single `<kbd>`. With
`keys="Ctrl+K"` the shorthand is split on `+` and each segment gets its own
`<kbd>`, wrapped in an outer `<kbd>` and separated by an `aria-hidden`
`+` — the shape the HTML specification gives for a multi-key input. A
trailing `+` is the key itself, so `keys="⌘++"` is Cmd plus the plus key.

`size="sm"` fits dense tables, menu items and inline prose; the default
`md` is a full-size keycap. `variant="subtle"` drops the keycap relief for
a flat bordered pill where a raised key would be too loud, as in a menu.

```html
<ch-kbd>Esc</ch-kbd>
<ch-kbd keys="Ctrl+Shift+P" size="sm"></ch-kbd>
```

## Properties

| Property  | Attribute | Description                                                                                                                    | Type                    | Default     |
| --------- | --------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ----------- |
| `keys`    | `keys`    | Shortcut shorthand, `+`-delimited (`"⌘+K"`, `"Ctrl+Shift+P"`). When omitted, the default slot renders inside a single `<kbd>`. | `string`                | `undefined` |
| `size`    | `size`    | Keycap size: `sm` for dense areas, `md` (default) for prose.                                                                   | `"md" \| "sm"`          | `'md'`      |
| `variant` | `variant` | Keycap style. `default` looks like a physical key (raised relief); `subtle` is a flat bordered pill for menus and toolbars.    | `"default" \| "subtle"` | `'default'` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
