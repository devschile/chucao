# ch-avatar



<!-- Auto Generated Below -->


## Overview

User or contributor identity: an image, initials or a generic glyph.

The fallback chain is deterministic — a valid `src` image, otherwise
`initials` or the initials computed from `name`, otherwise a generic user
glyph. When the image fails to load the avatar drops to the next step
instead of showing a broken icon, and changing `src` retries the image.

`decorative` marks the avatar as presentational for the case it exists for:
sitting next to a name that is already rendered, where announcing it again
only repeats the same text to a screen reader.

```html
<ch-avatar src="/huemul.png" name="Ada Lovelace" status="online"></ch-avatar>
<ch-avatar name="José Pérez" decorative></ch-avatar>
```

## Properties

| Property      | Attribute      | Description                                                                                                                     | Type                                        | Default     |
| ------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | ----------- |
| `alt`         | `alt`          | Accessible description of the image, defaulting to `name`.                                                                      | `string`                                    | `undefined` |
| `decorative`  | `decorative`   | Marks the avatar as presentational. Use it when the name is already rendered next to the avatar, so it is not read twice.       | `boolean`                                   | `false`     |
| `initials`    | `initials`     | Explicit initials, overriding the ones computed from `name`.                                                                    | `string`                                    | `undefined` |
| `name`        | `name`         | Full name; the source of the computed initials when `src` is absent.                                                            | `string`                                    | `undefined` |
| `shape`       | `shape`        | Outline: `circle` (default) or `rounded`.                                                                                       | `"circle" \| "rounded"`                     | `'circle'`  |
| `size`        | `size`         | Size: `xs` `sm` `md` (default) `lg` `xl`.                                                                                       | `"lg" \| "md" \| "sm" \| "xl" \| "xs"`      | `'md'`      |
| `src`         | `src`          | Image URL. When it is missing or fails to load, the initials render.                                                            | `string`                                    | `undefined` |
| `status`      | `status`       | Presence dot anchored bottom-right, in a status colour.                                                                         | `"away" \| "busy" \| "offline" \| "online"` | `undefined` |
| `statusLabel` | `status-label` | Accessible label for the presence dot. Without one the dot is not announced, which is the safe default for a purely visual cue. | `string`                                    | `undefined` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
