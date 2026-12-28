# ch-form-section



<!-- Auto Generated Below -->


## Overview

Semantic group of form controls built on native `<fieldset>` and `<legend>`.

Groups related fields under a visible legend and optional helper description
wired via `aria-describedby`. Setting `disabled` — or placing the section
inside an outer disabled `<fieldset>` — disables every light-DOM control
inside the section, including form-associated custom elements across the
Shadow DOM boundary, while preserving controls that were already individually
disabled.

## Properties

| Property              | Attribute     | Description                                                                                      | Type      | Default     |
| --------------------- | ------------- | ------------------------------------------------------------------------------------------------ | --------- | ----------- |
| `description`         | `description` | Optional supporting copy rendered under the legend and linked via `aria-describedby`.            | `string`  | `undefined` |
| `disabled`            | `disabled`    | Disables the section and cascades disabled state to slotted native and form-associated controls. | `boolean` | `false`     |
| `legend` _(required)_ | `legend`      | Visible heading rendered as the native `<legend>` of the `<fieldset>`.                           | `string`  | `undefined` |


## Slots

| Slot        | Description                                                                   |
| ----------- | ----------------------------------------------------------------------------- |
|             | Form fields and layout wrappers rendered inside the section.                  |
| `"actions"` | Optional footer row aligned to the inline end (e.g. submit or reset buttons). |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
