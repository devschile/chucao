# ch-theme-toggle



<!-- Auto Generated Below -->


## Overview

Light/dark theme toggle button built on Chucao's `data-theme="light"` contract.

Dark mode is the default (no `data-theme` attribute on `document.documentElement`);
light mode sets `data-theme="light"`. On mount, the active theme resolves from:
1. `localStorage.getItem(storageKey)` when `persist` is enabled,
2. an existing `data-theme` attribute on `document.documentElement`,
3. `prefers-color-scheme: light`.

The accessible label describes the next action (`lightLabel` in dark mode,
`darkLabel` in light mode) alongside the matching sun or moon glyph. Changes from
`prefers-color-scheme` are followed only while no explicit choice has been made.
Updates sync across tabs via `storage` (scoped strictly to `storageKey`) and across
multiple toggles on the same page via `MutationObserver` without double-emitting.

To avoid a flash of the wrong theme before hydration, place this script in `<head>`
using the same key as `storage-key` (default `"ch-theme"`):

```html
<script>
  try {
    const stored = localStorage.getItem('ch-theme');
    const light = stored === 'light' || (!stored && window.matchMedia('(prefers-color-scheme: light)').matches);
    if (light) {
      document.documentElement.dataset.theme = 'light';
    }
  } catch {}
</script>
```

## Properties

| Property     | Attribute     | Description                                                                                | Type                   | Default                   |
| ------------ | ------------- | ------------------------------------------------------------------------------------------ | ---------------------- | ------------------------- |
| `darkLabel`  | `dark-label`  | Accessible button label shown while light mode is active (describes switching to dark).    | `string`               | `'Cambiar a tema oscuro'` |
| `lightLabel` | `light-label` | Accessible button label shown while dark mode is active (describes switching to light).    | `string`               | `'Cambiar a tema claro'`  |
| `persist`    | `persist`     | When `true`, reads and writes the explicit choice in `localStorage` and syncs across tabs. | `boolean`              | `true`                    |
| `size`       | `size`        | Button size matching `ch-icon-button`: `sm`, `md` (default), or `lg`.                      | `"lg" \| "md" \| "sm"` | `'md'`                    |
| `storageKey` | `storage-key` | `localStorage` key used to persist and sync the explicit theme choice.                     | `string`               | `'ch-theme'`              |


## Events

| Event           | Description                                                                                                                           | Type                               |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `chThemeChange` | Emitted when the user toggles, a matching cross-tab `storage` event arrives, or system preference updates without an explicit choice. | `CustomEvent<ChThemeChangeDetail>` |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
