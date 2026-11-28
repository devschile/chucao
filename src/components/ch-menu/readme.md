# ch-menu



<!-- Auto Generated Below -->


## Overview

A menu button: a trigger slot plus a panel of items.

Follows the APG menu-button pattern. The trigger comes from the
`trigger` slot and gets `aria-haspopup="menu"`, `aria-expanded` and
`aria-controls` wired automatically. The default slot is the panel
content — put focusable items there (`<button>`, `<a href>`, `ch-button`,
…); elements without a `role` are marked `role="menuitem"` for you, and
items should be direct children so arrow-key navigation can find them.

The panel is always rendered but `visibility: hidden` while closed, so
slotted items never leak into the page flow. It is positioned with the
same measured-offset + hidden-probe technique as `ch-tooltip`, so it
survives transformed/filtered ancestors, flips when the preferred side
does not fit, and shifts back inside the viewport.

Keyboard: ArrowDown/ArrowUp open and move focus, arrows cycle while open,
Home/End jump, Escape closes and returns focus to the trigger, Tab closes.
A click on an item closes the menu; a click outside closes it too.

## Properties

| Property    | Attribute   | Description                                                                                                                        | Type                                                         | Default          |
| ----------- | ----------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ---------------- |
| `open`      | `open`      | Whether the menu is open. Kept in sync when it is dismissed.                                                                       | `boolean`                                                    | `false`          |
| `placement` | `placement` | Which corner/side the panel prefers. It is a preference: the panel flips to the opposite side when the preferred one does not fit. | `"bottom-end" \| "bottom-start" \| "top-end" \| "top-start"` | `'bottom-start'` |


## Events

| Event     | Description                       | Type                |
| --------- | --------------------------------- | ------------------- |
| `chClose` | Emitted whenever the menu closes. | `CustomEvent<void>` |
| `chOpen`  | Emitted whenever the menu opens.  | `CustomEvent<void>` |


## Slots

| Slot        | Description      |
| ----------- | ---------------- |
|             | The default slot |
| `"trigger"` |                  |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
