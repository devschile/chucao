# ch-avatar-group



<!-- Auto Generated Below -->


## Overview

A stack of avatars that collapses into a `+N` counter.

The default slot holds `ch-avatar` elements. The group propagates `size`
to every one of them and hides the ones past `max`, replacing them with a
counter pill so the row keeps a fixed width. `total` is for the case where
the server already truncates the list: three avatars out of forty-two
render `+39`.

Avatars overlap with a negative start margin and a knock-out ring in the
page background, so each face stays separated from the one behind it. The
count is announced through a visually hidden summary, because the visible
faces of a decorative stack say nothing on their own.

```html
<ch-avatar-group max="3" total="42" label="42 contribuyentes">
  <ch-avatar name="Ada Lovelace"></ch-avatar>
  <ch-avatar name="José Pérez"></ch-avatar>
  <ch-avatar name="Huemul"></ch-avatar>
</ch-avatar-group>
```

## Properties

| Property | Attribute | Description                                                    | Type                                   | Default     |
| -------- | --------- | -------------------------------------------------------------- | -------------------------------------- | ----------- |
| `label`  | `label`   | Accessible group label.                                        | `string`                               | `undefined` |
| `max`    | `max`     | Maximum visible avatars before the rest collapse into `+N`.    | `number`                               | `undefined` |
| `size`   | `size`    | Size propagated to every slotted `ch-avatar`.                  | `"lg" \| "md" \| "sm" \| "xl" \| "xs"` | `'md'`      |
| `total`  | `total`   | Explicit total count, for a list the server already truncated. | `number`                               | `undefined` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
