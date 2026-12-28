# ch-otp-input



<!-- Auto Generated Below -->


## Overview

One-time-code input.

One native `<input>` holds the whole code, not a box per digit. Per-digit
inputs break paste, break SMS autofill (the platform fills a single field
carrying `autocomplete="one-time-code"`), and give a keyboard user several
tab stops for what is one value. The segmented look is drawn by the shadow
CSS over the single field.

It never submits on completion: a code entered is not a decision to send it,
so the consumer listens to `chComplete` and submits when it decides to.

## Properties

| Property       | Attribute       | Description                                                                                                                 | Type                  | Default     |
| -------------- | --------------- | --------------------------------------------------------------------------------------------------------------------------- | --------------------- | ----------- |
| `disabled`     | `disabled`      | Whether the field is disabled.                                                                                              | `boolean`             | `false`     |
| `errorMessage` | `error-message` | Custom error message; wins over the built-in incomplete-code message.                                                       | `string`              | `undefined` |
| `hint`         | `hint`          | Helper text, replaced by `errorMessage` when invalid.                                                                       | `string`              | `undefined` |
| `inputMode`    | `input-mode`    | `numeric` restricts input to digits, which is the shape of nearly every one-time code and lets a phone open the number pad. | `"numeric" \| "text"` | `'numeric'` |
| `invalid`      | `invalid`       | Whether the field is marked invalid by the consumer.                                                                        | `boolean`             | `false`     |
| `label`        | `label`         | Visible label, associated with the input via `for`/`id`.                                                                    | `string`              | `undefined` |
| `length`       | `length`        | How many characters make a complete code.                                                                                   | `number`              | `6`         |
| `name`         | `name`          | Name submitted with the form.                                                                                               | `string`              | `undefined` |
| `placeholder`  | `placeholder`   | Placeholder shown when empty.                                                                                               | `string`              | `undefined` |
| `required`     | `required`      | Whether a complete code is required for the field to be valid.                                                              | `boolean`             | `false`     |
| `secret`       | `secret`        | Whether the codes are masked, as for a short-lived secret.                                                                  | `boolean`             | `false`     |
| `value`        | `value`         | The code without separators. Filtered to alphanumerics on every change.                                                     | `string`              | `''`        |


## Events

| Event        | Description                                                                                                                                                 | Type                  |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `chComplete` | Emitted once, when the code becomes complete and valid after not being so. Never fires again while it stays complete, so holding a code cannot resubmit it. | `CustomEvent<string>` |
| `chInput`    | Emitted on every change with the current (possibly partial) code.                                                                                           | `CustomEvent<string>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
