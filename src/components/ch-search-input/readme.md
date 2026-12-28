# ch-search-input



<!-- Auto Generated Below -->


## Overview

Form-associated search field with a leading search icon, a custom clear
button, optional debouncing, trimming and `Escape` clearing.

The native WebKit search clear button is suppressed so only a single clear
control is ever rendered. Pressing `Escape` while the field has a value and
is enabled prevents default propagation (avoiding closing an enclosing
modal while clearing text), cancels any pending debounce, emits `chInput`
with `''` and `chClear`, and keeps focus on the input.

```html
<ch-search-input label="Buscar" name="q" placeholder="Componentes..." debounce="250"></ch-search-input>
```

## Properties

| Property       | Attribute       | Description                                                                                                                          | Type      | Default              |
| -------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------- | -------------------- |
| `clearLabel`   | `clear-label`   | Accessible label for the clear button.                                                                                               | `string`  | `'Limpiar búsqueda'` |
| `debounce`     | `debounce`      | Delay in milliseconds before emitting `chInput`. Values `<= 0` emit immediately.                                                     | `number`  | `0`                  |
| `disabled`     | `disabled`      | Whether the input is disabled.                                                                                                       | `boolean` | `false`              |
| `errorMessage` | `error-message` | Error message rendered below the input when it is invalid.                                                                           | `string`  | `undefined`          |
| `hint`         | `hint`          | Helper text rendered below the input, associated via `aria-describedby`. Replaced by `errorMessage` when the input is invalid.       | `string`  | `undefined`          |
| `invalid`      | `invalid`       | Whether the input is in an invalid state; toggles `aria-invalid` and error styling.                                                  | `boolean` | `false`              |
| `label`        | `label`         | Visible label rendered above the input and associated with it via `for`/`id`, so assistive technology announces the field's purpose. | `string`  | `undefined`          |
| `name`         | `name`          | Name of the input submitted with form data.                                                                                          | `string`  | `undefined`          |
| `placeholder`  | `placeholder`   | Placeholder text shown when the input is empty.                                                                                      | `string`  | `undefined`          |
| `required`     | `required`      | Whether the input is required.                                                                                                       | `boolean` | `false`              |
| `trim`         | `trim`          | Trims leading and trailing whitespace from emitted values and form data.                                                             | `boolean` | `false`              |
| `value`        | `value`         | Current value of the search input.                                                                                                   | `string`  | `''`                 |


## Events

| Event      | Description                                                                                                    | Type                  |
| ---------- | -------------------------------------------------------------------------------------------------------------- | --------------------- |
| `chChange` | Emitted when the input value is committed (on native `change`).                                                | `CustomEvent<string>` |
| `chClear`  | Emitted when the input is cleared via the clear button or `Escape`.                                            | `CustomEvent<void>`   |
| `chInput`  | Emitted on input (optionally debounced) with the current or trimmed value, and immediately with `''` on clear. | `CustomEvent<string>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
