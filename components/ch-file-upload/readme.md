# ch-file-upload



<!-- Auto Generated Below -->


## Overview

File selection with a styled drop zone.

The picker is a real `<input type="file">` hidden behind a button; the
button is what keyboard and screen-reader users activate, and clicking the
zone anywhere opens the same picker. Dragging files onto the zone selects
them too — drops are validated against `accept` because the native picker
filters but a drop does not.

Deliberately **not form-associated**: an `<input type="file">` inside a
shadow root does not participate in the outer form's submit, so the files
never reach `FormData` on their own. This component is the selection UI;
the consumer keeps the `File[]` from `chChange` and submits them however
their app does.

Selected files are listed under the zone so the choice is visible without
wiring anything up.

## Properties

| Property   | Attribute  | Description                                                                                                                                    | Type      | Default     |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------- |
| `accept`   | `accept`   | Comma-separated `accept` tokens forwarded to the native input and used to validate drops: MIME types (`image/*`), extensions (`.pdf`) or both. | `string`  | `undefined` |
| `disabled` | `disabled` | Whether the control is disabled.                                                                                                               | `boolean` | `false`     |
| `multiple` | `multiple` | Whether several files can be selected at once.                                                                                                 | `boolean` | `false`     |


## Events

| Event      | Description                                                       | Type                  |
| ---------- | ----------------------------------------------------------------- | --------------------- |
| `chChange` | Emitted with the accepted files whenever the selection changes.   | `CustomEvent<File[]>` |
| `chReject` | Emitted with the files a drop rejected for not matching `accept`. | `CustomEvent<File[]>` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
