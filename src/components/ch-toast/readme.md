# ch-toast



<!-- Auto Generated Below -->


## Overview

A transient notification, meant to live inside a `ch-toast-region`.

Declarative only: the consumer creates the element (or a framework renders
it) and the toast removes itself when it is dismissed — by the timer, by the
dismiss button, or by the consumer removing the node. `chDismiss` fires
before removal so the consumer can react, but the element is gone either
way; there is no service API and no queue, mount one region and append
toasts to it.

Timing: `duration` is the total visible time in milliseconds. When unset it
defaults to 5s for `default` and `positive`, and to sticky (no timer) for
`warning` — an error the user must act on should not vanish on its own.
`duration="0"` makes any variant sticky. Hovering or focusing the toast
pauses the timer and resuming continues from where it stopped.

Announcements: `warning` renders `role="alert"` (assertive) and the other
variants `role="status"` (polite), the same live-region contract as
`ch-alert`. Both announce when the toast is added to the page.

## Properties

| Property       | Attribute       | Description                                                                                                                                                  | Type                                   | Default     |
| -------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------- | ----------- |
| `dismissLabel` | `dismiss-label` | Accessible label for the dismiss button, set as `aria-label`.                                                                                                | `string`                               | `'Dismiss'` |
| `dismissible`  | `dismissible`   | Whether to show the dismiss button. On by default: a sticky toast without a way out would trap the user.                                                     | `boolean`                              | `true`      |
| `duration`     | `duration`      | Milliseconds before the toast dismisses itself. `0` keeps it until the user dismisses it. When unset, `warning` is sticky and the other variants use 5000ms. | `number`                               | `undefined` |
| `variant`      | `variant`       | The kind of notification. `default` is neutral, `positive` confirms an action and `warning` covers warnings and errors.                                      | `"default" \| "positive" \| "warning"` | `'default'` |


## Events

| Event       | Description                                                                                                            | Type                |
| ----------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------- |
| `chDismiss` | Emitted when the toast is dismissed — by the timer or by the dismiss button — right before the element removes itself. | `CustomEvent<void>` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
