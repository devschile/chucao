# ch-filter-bar



<!-- Auto Generated Below -->


## Overview

Filter toolbar combining primary controls, an optional collapsible row of
secondary filters, a polite live summary for active/result counts, extra
action slots, and a reset button.

The advanced row animates with CSS `grid-template-rows` and keeps
`overflow: hidden` only while collapsed or transitioning. Once expanded it
resets to `overflow: visible` so dropdowns inside slotted controls such as
`ch-select` or `ch-combobox` are never clipped.

## Properties

| Property          | Attribute          | Description                                                                        | Type      | Default             |
| ----------------- | ------------------ | ---------------------------------------------------------------------------------- | --------- | ------------------- |
| `activeCount`     | `active-count`     | Number of currently active filters. Controls the active pill and reset button.     | `number`  | `0`                 |
| `advancedLabel`   | `advanced-label`   | Label for the toggle button that reveals or hides the advanced filters row.        | `string`  | `'Más filtros'`     |
| `advancedOpen`    | `advanced-open`    | Whether the collapsible advanced filters row is open.                              | `boolean` | `false`             |
| `resetLabel`      | `reset-label`      | Label for the reset button.                                                        | `string`  | `'Limpiar filtros'` |
| `resultCount`     | `result-count`     | Optional total number of matching results announced in the polite status region.   | `number`  | `undefined`         |
| `resultsTemplate` | `results-template` | Template used to format `resultCount`; `{n}` is replaced with the numeric count.   | `string`  | `'{n} resultados'`  |


## Events

| Event              | Description                                                                          | Type                   |
| ------------------ | ------------------------------------------------------------------------------------ | ---------------------- |
| `chReset`          | Emitted when the user activates the reset button while at least one filter is active. | `CustomEvent<void>`    |
| `chToggleAdvanced` | Emitted when the user toggles the advanced filters row, with the new open state.     | `CustomEvent<boolean>` |


## Slots

| Slot         | Description                                     |
| ------------ | ----------------------------------------------- |
|              | Default slot for primary filter controls.       |
| `"actions"`  | Extra action buttons such as apply or save.     |
| `"advanced"` | Secondary filter controls shown when expanded.  |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
