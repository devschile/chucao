# ch-combobox



<!-- Auto Generated Below -->


## Overview

A text field that filters a list of options and commits a choice.

The input is a native `<input>` rather than `ch-input`: the combobox role
and its `aria-*` state have to sit on the element that owns the interaction,
and ARIA does not forward through a wrapper component.

Single and multiple are one component. `multiple` changes the value shape
(`string` vs `string[]`), renders the chosen values as removable chips, and
keeps the list open after a pick; single commits and closes. Everything else
— filtering, the active option, keyboard behaviour, validity — is shared, so
the two cannot drift apart.

The consumer owns the options and, if it fetches them, their ordering: this
component never sorts, debounces or requests anything. It filters what it is
given, and reports what the user asked for.

## Properties

| Property       | Attribute       | Description                                                                                                                                                                                            | Type                 | Default     |
| -------------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------- | ----------- |
| `allowCustom`  | `allow-custom`  | Whether typed text that matches no option can be committed as a value.  The value keeps the raw text, so `labelFor` falls back to it; consumers tell a picked option from a typed one with `chCustom`. | `boolean`            | `false`     |
| `disabled`     | `disabled`      | Whether the field is disabled.                                                                                                                                                                         | `boolean`            | `false`     |
| `errorMessage` | `error-message` | Custom error message; wins over the built-in messages.                                                                                                                                                 | `string`             | `undefined` |
| `hint`         | `hint`          | Helper text, replaced by `errorMessage` when invalid.                                                                                                                                                  | `string`             | `undefined` |
| `invalid`      | `invalid`       | Whether the field is marked invalid by the consumer.                                                                                                                                                   | `boolean`            | `false`     |
| `label`        | `label`         | Visible label, associated with the input via `for`/`id`.                                                                                                                                               | `string`             | `undefined` |
| `multiple`     | `multiple`      | Whether the user can pick more than one option.                                                                                                                                                        | `boolean`            | `false`     |
| `name`         | `name`          | Name submitted with the form. Repeated once per value when `multiple`.                                                                                                                                 | `string`             | `undefined` |
| `options`      | --              | The options to filter and choose from.                                                                                                                                                                 | `ChComboboxOption[]` | `[]`        |
| `placeholder`  | `placeholder`   | Placeholder shown while the field is empty.                                                                                                                                                            | `string`             | `undefined` |
| `required`     | `required`      | Whether at least one value is required.                                                                                                                                                                | `boolean`            | `false`     |
| `value`        | `value`         | The committed value. An array when `multiple`.                                                                                                                                                         | `string \| string[]` | `undefined` |


## Events

| Event      | Description                                                                                                                                                                                      | Type                              |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| `chChange` | Emitted whenever the committed value changes.                                                                                                                                                    | `CustomEvent<string \| string[]>` |
| `chCustom` | Emitted right after `chChange` when the value committed was typed rather than picked. The payload is the typed text, trimmed; on blur it is emitted only if that value is not already committed. | `CustomEvent<string>`             |
| `chFilter` | Emitted as the user types, with the raw query, so a consumer can filter remotely.                                                                                                                | `CustomEvent<string>`             |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
