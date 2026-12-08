# ch-toast-region



<!-- Auto Generated Below -->


## Overview

The fixed mount point for `ch-toast` notifications.

Mount exactly one per page: it is a `role="region"` landmark named by
`label`, pinned to a viewport corner, and it does not take pointer events
itself — only the toasts inside it do, so the empty area never blocks
clicks. Each `ch-toast` carries its own live-region semantics
(`role="status"` polite, `role="alert"` assertive for `warning`), the same
contract as `ch-alert`, so announcements do not depend on the region's
`aria-live` reaching across the shadow boundary.

```html
<ch-toast-region label="Notificaciones">
  <ch-toast variant="positive">Guardado correctamente</ch-toast>
</ch-toast-region>
```

## Properties

| Property   | Attribute  | Description                                                                                                        | Type                                                           | Default           |
| ---------- | ---------- | ------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------- | ----------------- |
| `label`    | `label`    | Accessible name of the landmark region, set as `aria-label`.                                                       | `string`                                                       | `'Notifications'` |
| `position` | `position` | The viewport corner the toasts stack from. Bottom corners stack upwards with the newest toast closest to the edge. | `"bottom-left" \| "bottom-right" \| "top-left" \| "top-right"` | `'top-right'`     |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


----------------------------------------------

*Built with [StencilJS](https://stenciljs.com/)*
