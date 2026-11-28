# ch-confirm-dialog



<!-- Auto Generated Below -->


## Overview

A confirmation dialog over `ch-modal`.

Declarative only: the consumer opens it with `open` and handles the outcome.
The imperative `confirm()` helper is a separate concern and a separate issue,
because a promise-returning helper has to own mounting, focus and unhandled
rejection, none of which a component should decide for its consumer.

The guarantees this adds over a plain `ch-modal` are the ones that make a
confirmation safe:

- exactly one outcome per interaction — a double click on Confirm emits once;
- every dismissal path (Cancel, Escape, backdrop, confirm) is reported, so a
  consumer awaiting an answer cannot hang;
- focus lands on Cancel for a destructive action, so the absent-minded Enter
  does not destroy anything;
- `pending` is not a cancellation: a slow request keeps the dialog open.

## Properties

| Property               | Attribute       | Description                                                                                                                                                                          | Type                    | Default     |
| ---------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- | ----------- |
| `cancelLabel`          | `cancel-label`  | Label of the dismissing action.                                                                                                                                                      | `string`                | `'Cancel'`  |
| `confirmLabel`         | `confirm-label` | Label of the confirming action.                                                                                                                                                      | `string`                | `'Confirm'` |
| `dismissible`          | `dismissible`   | Whether Escape and the backdrop dismiss the dialog. When false, the only way out is one of the two buttons — use it only for a decision that must be answered rather than abandoned. | `boolean`               | `true`      |
| `heading` _(required)_ | `heading`       | The question, set as the dialog's accessible name. Required: a dialog without a name is announced as an unlabelled group.                                                            | `string`                | `undefined` |
| `message`              | `message`       | Supporting text, rendered under the heading.                                                                                                                                         | `string`                | `undefined` |
| `open`                 | `open`          | Whether the dialog is open. Kept in sync when it is dismissed.                                                                                                                       | `boolean`               | `false`     |
| `pending`              | `pending`       | Whether the confirm action is in flight; both buttons are then disabled.                                                                                                             | `boolean`               | `false`     |
| `tone`                 | `tone`          | `danger` styles the confirm action as destructive and moves the initial focus to Cancel, so the safe choice is the default one.                                                      | `"danger" \| "default"` | `'default'` |


## Events

| Event       | Description                                                   | Type                |
| ----------- | ------------------------------------------------------------- | ------------------- |
| `chCancel`  | Emitted once when the dialog is dismissed without confirming. | `CustomEvent<void>` |
| `chConfirm` | Emitted once when the user confirms.                          | `CustomEvent<void>` |


## Methods

### `focusCancel() => Promise<void>`

Focus the safe action. Exposed so a consumer can return focus deliberately
after a request settles.

#### Returns

Type: `Promise<void>`




## Dependencies

### Depends on

- [ch-modal](../ch-modal)

### Graph
```mermaid
graph TD;
  ch-confirm-dialog --> ch-modal
  style ch-confirm-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
