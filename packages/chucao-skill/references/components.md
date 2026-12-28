# Components

Open the linked generated README for the component you use to confirm the current props, events, methods, and slots.

## Easy-to-miss API details

- `ch-card` is a container with a default slot; use native headings and other content inside it.
- `ch-combobox` takes `options` as a property. The committed `value` is a string in single mode and a string array with `multiple`; `chFilter` is not a commit.
- `ch-number-input` presents formatted numbers but exposes the canonical value. Read the component's submission rules instead of parsing visible text.
- `ch-modal` needs a `label` matching its visible heading. Wire an external button to the modal's `open` property and set `close-label` to include a close button.
- `ch-file-upload` is not form-associated. Keep the accepted `File[]` from `chChange` and append the files when building the submission.
- `ch-table` accepts totals in the `footer` slot and rich column headings in `header-<column-key>` slots. Keep each column's `label` for accessibility.
- `ch-toast` notifications live in a `ch-toast-region`; do not invent an imperative global API.

## Component index

- [`ch-accordion`](https://devschile.github.io/chucao/components/ch-accordion/): Collapsible content sections
- [`ch-alert`](https://devschile.github.io/chucao/components/ch-alert/): Status messages (default, positive, warning)
- [`ch-app-bar`](https://devschile.github.io/chucao/components/ch-app-bar/): Sticky top bar (`brand`, `nav`, `actions`)
- [`ch-avatar`](https://devschile.github.io/chucao/components/ch-avatar/): Image, initials or glyph identity
- [`ch-avatar-group`](https://devschile.github.io/chucao/components/ch-avatar-group/): Stack of avatars with a +N overflow
- [`ch-badge`](https://devschile.github.io/chucao/components/ch-badge/): Small status indicators
- [`ch-button`](https://devschile.github.io/chucao/components/ch-button/): Interactive button
- [`ch-card`](https://devschile.github.io/chucao/components/ch-card/): Content container
- [`ch-checkbox`](https://devschile.github.io/chucao/components/ch-checkbox/): Checkbox input
- [`ch-chip`](https://devschile.github.io/chucao/components/ch-chip/): Compact pill: static, toggle, link or removable
- [`ch-cluster`](https://devschile.github.io/chucao/components/ch-cluster/): Horizontal wrapping flow
- [`ch-code-block`](https://devschile.github.io/chucao/components/ch-code-block/): Code snippet with a copy button
- [`ch-combobox`](https://devschile.github.io/chucao/components/ch-combobox/): Filterable picker, single, multiple, free text
- [`ch-confirm-dialog`](https://devschile.github.io/chucao/components/ch-confirm-dialog/): Confirmation over `ch-modal`, one outcome
- [`ch-copy-button`](https://devschile.github.io/chucao/components/ch-copy-button/): Copies `value` to the clipboard
- [`ch-description-list`](https://devschile.github.io/chucao/components/ch-description-list/): Label/value pairs on a native `<dl>`
- [`ch-divider`](https://devschile.github.io/chucao/components/ch-divider/): Visual separator
- [`ch-drawer`](https://devschile.github.io/chucao/components/ch-drawer/): Sliding side panel
- [`ch-emoji`](https://devschile.github.io/chucao/components/ch-emoji/): Inline emoji from the devsChile CDN
- [`ch-empty-state`](https://devschile.github.io/chucao/components/ch-empty-state/): Empty / no-results block
- [`ch-file-upload`](https://devschile.github.io/chucao/components/ch-file-upload/): File picker with drag & drop zone
- [`ch-filter-bar`](https://devschile.github.io/chucao/components/ch-filter-bar/): Filter toolbar with collapsible advanced row
- [`ch-form-section`](https://devschile.github.io/chucao/components/ch-form-section/): Fieldset group with disabled cascade
- [`ch-grid`](https://devschile.github.io/chucao/components/ch-grid/): Responsive equal-cell grid
- [`ch-icon`](https://devschile.github.io/chucao/components/ch-icon/): Single Lucide glyph
- [`ch-icon-button`](https://devschile.github.io/chucao/components/ch-icon-button/): Icon-only button, label required
- [`ch-input`](https://devschile.github.io/chucao/components/ch-input/): Text input field
- [`ch-kbd`](https://devschile.github.io/chucao/components/ch-kbd/): Keyboard key or shortcut
- [`ch-link`](https://devschile.github.io/chucao/components/ch-link/): Hyperlink
- [`ch-menu`](https://devschile.github.io/chucao/components/ch-menu/): Action menu behind a trigger
- [`ch-modal`](https://devschile.github.io/chucao/components/ch-modal/): Dialog overlay
- [`ch-number-input`](https://devschile.github.io/chucao/components/ch-number-input/): Numeric input with canonical value (CLP)
- [`ch-otp-input`](https://devschile.github.io/chucao/components/ch-otp-input/): One-time code input, single field
- [`ch-page-header`](https://devschile.github.io/chucao/components/ch-page-header/): Page title, description and actions
- [`ch-pagination`](https://devschile.github.io/chucao/components/ch-pagination/): Controlled pager: prev/next and range
- [`ch-popover`](https://devschile.github.io/chucao/components/ch-popover/): Non-modal top-layer floating panel
- [`ch-prose`](https://devschile.github.io/chucao/components/ch-prose/): Light-DOM typography for Markdown/editorial HTML
- [`ch-radio`](https://devschile.github.io/chucao/components/ch-radio/): Radio button
- [`ch-search-input`](https://devschile.github.io/chucao/components/ch-search-input/): Form-associated search field with clear button
- [`ch-segmented-control`](https://devschile.github.io/chucao/components/ch-segmented-control/): Compact segmented selector
- [`ch-select`](https://devschile.github.io/chucao/components/ch-select/): Dropdown select
- [`ch-site-footer`](https://devschile.github.io/chucao/components/ch-site-footer/): Consumer-slotted `<footer>` with link grid
- [`ch-skeleton`](https://devschile.github.io/chucao/components/ch-skeleton/): Loading placeholder
- [`ch-spinner`](https://devschile.github.io/chucao/components/ch-spinner/): Loading indicator
- [`ch-stack`](https://devschile.github.io/chucao/components/ch-stack/): Vertical flow
- [`ch-stat`](https://devschile.github.io/chucao/components/ch-stat/): Dashboard metric with a tonal sign cue
- [`ch-stepper`](https://devschile.github.io/chucao/components/ch-stepper/): Multi-step progress list with mobile summary
- [`ch-switch`](https://devschile.github.io/chucao/components/ch-switch/): Toggle switch
- [`ch-table`](https://devschile.github.io/chucao/components/ch-table/): Data grid over a native `<table>`
- [`ch-tabs`](https://devschile.github.io/chucao/components/ch-tabs/): Tabbed interface
- [`ch-textarea`](https://devschile.github.io/chucao/components/ch-textarea/): Multiline text input
- [`ch-theme-toggle`](https://devschile.github.io/chucao/components/ch-theme-toggle/): Light/dark theme toggle with persistence
- [`ch-timeline`](https://devschile.github.io/chucao/components/ch-timeline/): Chronological history on a native `<ol>`
- [`ch-toast`](https://devschile.github.io/chucao/components/ch-toast/): Transient notification, lives in a region
- [`ch-toast-region`](https://devschile.github.io/chucao/components/ch-toast-region/): Fixed mount point for `ch-toast`
- [`ch-tooltip`](https://devschile.github.io/chucao/components/ch-tooltip/): Contextual help text
