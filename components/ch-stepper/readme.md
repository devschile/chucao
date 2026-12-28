# ch-stepper



<!-- Auto Generated Below -->


## Overview

Multi-step progress indicator rendered as a semantic ordered list.

Steps before `current` are marked completed with a check icon and can emit
`chStepClick` when clicked (unless `clickableCompleted` is `false`). The
active step carries `aria-current="step"` and stays non-interactive, as do
upcoming pending steps. Below `36rem`, a compact summary row and progress bar
replace the horizontal layout while keeping the `<ol>` accessible to screen
readers.

## Properties

| Property             | Attribute             | Description                                                                                                           | Type               | Default                       |
| -------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------- | ------------------ | ----------------------------- |
| `clickableCompleted` | `clickable-completed` | When `true`, completed steps render as native buttons that emit `chStepClick`.                                        | `boolean`          | `true`                        |
| `current`            | `current`             | Active step identified by `id` string or zero-based index.                                                            | `number \| string` | `undefined`                   |
| `label`              | `label`               | Accessible name applied to the `<ol>` element.                                                                        | `string`           | `'Pasos'`                     |
| `stepTemplate`       | `step-template`       | Compact mobile counter template. Replaces `{current}` with the 1-based step number and `{total}` with the step count. | `string`           | `'Paso {current} de {total}'` |
| `steps`              | --                    | Ordered list of steps displayed in the stepper.                                                                       | `ChStepperStep[]`  | `[]`                          |


## Events

| Event         | Description                                                                           | Type                                |
| ------------- | ------------------------------------------------------------------------------------- | ----------------------------------- |
| `chStepClick` | Emitted when a user activates a completed step while `clickableCompleted` is enabled. | `CustomEvent<ChStepperClickDetail>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
