# ch-file-upload

The files never reach the outer form's `FormData`: keep the selection from
`chChange` (or read it with `getFiles()`), append it to your own `FormData` on
submit, and call `clear()` once the upload succeeds. The component is not
form-associated, so `form.reset()` does not reach it — call `clear()` from the
form's `reset` handler instead. See "Submitting files" in
`docs/using-the-library.md`.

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
their app does. `getFiles()` reads the current selection and `clear()`
empties it, so a consumer can reset the zone after a successful submit or
from the form's `reset` handler.

Selected files are listed under the zone so the choice is visible without
wiring anything up.

## Properties

| Property   | Attribute  | Description                                                                                                                                    | Type      | Default     |
| ---------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | --------- | ----------- |
| `accept`   | `accept`   | Comma-separated `accept` tokens forwarded to the native input and used to validate drops: MIME types (`image/*`), extensions (`.pdf`) or both. | `string`  | `undefined` |
| `disabled` | `disabled` | Whether the control is disabled.                                                                                                               | `boolean` | `false`     |
| `multiple` | `multiple` | Whether several files can be selected at once.                                                                                                 | `boolean` | `false`     |


## Events

| Event      | Description                                                                                                                                                                                                                 | Type                  |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| `chChange` | Emitted with the accepted files whenever the selection changes.                                                                                                                                                             | `CustomEvent<File[]>` |
| `chClear`  | Emitted once per `clear()` call, with `detail` `undefined` by design — the cleared files are not passed along. A clear does not emit `chChange`: the consumer asked for it, so it already knows the selection is now empty. | `CustomEvent<void>`   |
| `chReject` | Emitted with the files a drop rejected for not matching `accept`.                                                                                                                                                           | `CustomEvent<File[]>` |


## Methods

### `clear() => Promise<void>`

Returns the component to its pristine state: empties the selection,
drops the drag highlight and resets the native input, so picking the
same file again fires `chChange`. Any interaction state added later
(such as a touched flag for validation) must be reset here too. Emits
`chClear`, not `chChange`.

#### Returns

Type: `Promise<void>`



### `getFiles() => Promise<File[]>`

Returns a copy of the currently selected files.

#### Returns

Type: `Promise<File[]>`




## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
