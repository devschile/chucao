# ch-popover



<!-- Auto Generated Below -->


## Overview

Non-modal floating panel anchored to a trigger element for interactive content.

Uses `popover="manual"` to render in the browser's top layer so ancestors
with `overflow: hidden` cannot clip it and it paints above enclosing
`ch-modal` and `ch-drawer` surfaces. Positioning is measured with
`placeOverlay`, flipping to the opposite side when the preferred edge does
not fit and shifting along the cross axis to stay inside the viewport.

In `click` mode the trigger toggles the panel, clicks inside the panel leave
it open, and outside clicks close it. In `hover` mode pointer entry opens it
immediately, leaving starts a short grace timer so the pointer can cross to
the panel, focus opens and closes it, and touch taps toggle it so content is
never hover-only. `Escape` closes the panel, calls `preventDefault()` so an
enclosing `ch-modal` stays open, and returns focus to the trigger. Focus is
intentionally left on the trigger when opening so `Tab` flows into the panel.

## Properties

| Property    | Attribute   | Description                                                                                                                                           | Type                                    | Default     |
| ----------- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ----------- |
| `label`     | `label`     | Accessible name for the popover dialog panel, applied as `aria-label`.                                                                                | `string`                                | `undefined` |
| `open`      | `open`      | Whether the popover panel is currently open. Kept in sync when dismissed.                                                                             | `boolean`                               | `false`     |
| `placement` | `placement` | Preferred side for the panel relative to the trigger. `start` and `end` follow the computed text direction. Flips when the preferred side lacks room. | `"bottom" \| "end" \| "start" \| "top"` | `'bottom'`  |
| `trigger`   | `trigger`   | How the trigger opens and closes the popover: on click or on hover/focus/tap.                                                                         | `"click" \| "hover"`                    | `'click'`   |


## Events

| Event     | Description                                     | Type                |
| --------- | ----------------------------------------------- | ------------------- |
| `chClose` | Emitted when the popover transitions to closed. | `CustomEvent<void>` |
| `chOpen`  | Emitted when the popover transitions to open.   | `CustomEvent<void>` |


## Slots

| Slot        | Description                                            |
| ----------- | ------------------------------------------------------ |
|             | Default slot for interactive content inside the panel. |
| `"trigger"` | Trigger element that opens the panel.                  |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
