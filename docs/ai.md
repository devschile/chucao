# Using Chucao with AI agents

Chucao is a design system of Web Components published as
`@devschile/chucao`. This page documents how to consume it with AI agents
and code generators.

## Component allow-list

Chucao exposes exactly 56 components. Nothing else exists — do not invent
tags.

| Tag                    | Purpose                                          |
| ---------------------- | ------------------------------------------------ |
| `ch-accordion`         | Collapsible content sections                     |
| `ch-alert`             | Status messages (default, positive, warning)     |
| `ch-app-bar`           | Sticky top bar (`brand`, `nav`, `actions`)       |
| `ch-avatar`            | Image, initials or glyph identity                |
| `ch-avatar-group`      | Stack of avatars with a +N overflow              |
| `ch-badge`             | Small status indicators                          |
| `ch-button`            | Interactive button                               |
| `ch-card`              | Content container                                |
| `ch-checkbox`          | Checkbox input                                   |
| `ch-chip`              | Compact pill: static, toggle, link or removable  |
| `ch-cluster`           | Horizontal wrapping flow                         |
| `ch-code-block`        | Code snippet with a copy button                  |
| `ch-combobox`          | Filterable picker, single, multiple, free text   |
| `ch-copy-button`       | Copies `value` to the clipboard                  |
| `ch-confirm-dialog`    | Confirmation over `ch-modal`, one outcome        |
| `ch-description-list`  | Label/value pairs on a native `<dl>`             |
| `ch-divider`           | Visual separator                                 |
| `ch-drawer`            | Sliding side panel                               |
| `ch-emoji`             | Inline emoji from the devsChile CDN              |
| `ch-file-upload`       | File picker with drag & drop zone                |
| `ch-filter-bar`        | Filter toolbar with collapsible advanced row     |
| `ch-form-section`      | Fieldset group with disabled cascade             |
| `ch-empty-state`       | Empty / no-results block                         |
| `ch-grid`              | Responsive equal-cell grid                       |
| `ch-icon`              | Single Lucide glyph                              |
| `ch-icon-button`       | Icon-only button, label required                 |
| `ch-input`             | Text input field                                 |
| `ch-kbd`               | Keyboard key or shortcut                         |
| `ch-link`              | Hyperlink                                        |
| `ch-menu`              | Action menu behind a trigger                     |
| `ch-modal`             | Dialog overlay                                   |
| `ch-number-input`      | Numeric input with canonical value (CLP)         |
| `ch-otp-input`         | One-time code input, single field                |
| `ch-pagination`        | Controlled pager: prev/next and range            |
| `ch-page-header`       | Page title, description and actions              |
| `ch-popover`           | Non-modal top-layer floating panel               |
| `ch-prose`             | Light-DOM typography for Markdown/editorial HTML |
| `ch-radio`             | Radio button                                     |
| `ch-search-input`      | Form-associated search field with clear button   |
| `ch-segmented-control` | Compact segmented selector                       |
| `ch-select`            | Dropdown select                                  |
| `ch-site-footer`       | Consumer-slotted `<footer>` with link grid       |
| `ch-skeleton`          | Loading placeholder                              |
| `ch-spinner`           | Loading indicator                                |
| `ch-stat`              | Dashboard metric with a tonal sign cue           |
| `ch-stack`             | Vertical flow                                    |
| `ch-stepper`           | Multi-step progress list with mobile summary     |
| `ch-switch`            | Toggle switch                                    |
| `ch-table`             | Data grid over a native `<table>`                |
| `ch-tabs`              | Tabbed interface                                 |
| `ch-textarea`          | Multiline text input                             |
| `ch-theme-toggle`      | Light/dark theme toggle with persistence         |
| `ch-timeline`          | Chronological history on a native `<ol>`         |
| `ch-toast`             | Transient notification, lives in a region        |
| `ch-toast-region`      | Fixed mount point for `ch-toast`                 |
| `ch-tooltip`           | Contextual help text                             |

## Rules

### Tokens

Reference design tokens via CSS custom properties. Never hardcode values.

```css
/* DO */
color: var(--color-text-primary);
background: var(--color-surface-default);
padding: var(--spacing-md);

/* DON'T */
color: #ffffff;
background: rgba(32, 30, 64, 0.6);
padding: 16px;
```

### Events

Custom events follow the pattern `ch` + camelCase, mirroring the native
event they wrap:

| Component              | Event              | Fires on                          |
| ---------------------- | ------------------ | --------------------------------- |
| `ch-button`            | `chClick`          | Click                             |
| `ch-chip`              | `chToggle`         | Toggle chip activated             |
| `ch-chip`              | `chRemove`         | Removable chip dismissed          |
| `ch-input`             | `chInput`          | Input                             |
| `ch-input`             | `chChange`         | Value committed                   |
| `ch-search-input`      | `chInput`          | Input (debounced) or cleared      |
| `ch-search-input`      | `chChange`         | Value committed                   |
| `ch-search-input`      | `chClear`          | Cleared via button or `Escape`    |
| `ch-select`            | `chChange`         | Selection changed                 |
| `ch-combobox`          | `chChange`         | Value committed                   |
| `ch-combobox`          | `chFilter`         | Query typed                       |
| `ch-combobox`          | `chCustom`         | Typed value committed             |
| `ch-filter-bar`        | `chReset`          | Reset clicked with active filters |
| `ch-filter-bar`        | `chToggleAdvanced` | Advanced row toggled              |
| `ch-checkbox`          | `chChange`         | Checked state changed             |
| `ch-switch`            | `chChange`         | Toggled                           |
| `ch-radio`             | `chChange`         | Selected                          |
| `ch-segmented-control` | `chChange`         | Selected                          |
| `ch-stepper`           | `chStepClick`      | Completed step activated          |
| `ch-tabs`              | `chTabChange`      | Tab selected                      |
| `ch-theme-toggle`      | `chThemeChange`    | Active theme changed              |
| `ch-modal`             | `chClose`          | Close requested                   |
| `ch-menu`              | `chOpen`           | Opened                            |
| `ch-menu`              | `chClose`          | Close requested                   |
| `ch-popover`           | `chOpen`           | Opened                            |
| `ch-popover`           | `chClose`          | Close requested                   |
| `ch-drawer`            | `chOpen`           | Opened                            |
| `ch-drawer`            | `chClose`          | Close requested                   |

### Accessibility

- `ch-modal` requires a `label` prop — a modal without one has no
  accessible name.
- `ch-drawer` requires a `label` prop for the same reason.
- `ch-button` with icon-only content requires a `label` prop.
- `ch-input` and `ch-select` require a `label` prop (renders an `id`/`for`
  pair).
- `ch-spinner` is decorative by default (`aria-hidden`). Pass `label` to
  make it announced.
- `ch-segmented-control` renders a `label` associated via
  `aria-labelledby`; pass one so the group has an accessible name.
- All interactive elements have a visible `:focus-visible` style.

### Shadow DOM

All components use `shadow: true`, with one intentional exception: `ch-prose`
uses `shadow: false` (light DOM) so nested Markdown, editorial, and legal HTML
descendants can be styled directly with Chucao tokens under the `ch-prose`
selector. For every other component, content is projected via `<slot>`, not by
nesting children directly.

## Installation

### CDN (recommended)

```html
<script type="module" src="https://static.devschile.cl/chucao/latest/chucao.esm.js"></script>
```

`latest/` always points to the newest release. To pin to a specific
version, use `https://static.devschile.cl/chucao/<version>/chucao.esm.js`.

### npm

```bash
npm install @devschile/chucao
```

```tsx
import '@devschile/chucao/dist/chucao/chucao.esm.js';
```

See [`using-the-library.md`](using-the-library.md) for standalone imports,
React, Vue, and Svelte integration.

### Agent skill

[`@devschile/chucao-skill`](https://github.com/devschile/chucao/tree/main/packages/chucao-skill) packages
the Chucao rules as a short `SKILL.md` with task-specific references. It does not install the UI
library. The [`llms.txt` index](https://devschile.github.io/chucao/llms.txt) also links to this guide and
the published component documentation.

Use the versioned npm tarball URL after that version is published (replace `0.1.1` with your chosen version), or install directly from the repository:

```sh
npx skills add https://registry.npmjs.org/@devschile/chucao-skill/-/chucao-skill-0.1.1.tgz
npx skills add https://github.com/devschile/chucao/tree/main/packages/chucao-skill
```

Use one of the commands above. `skills add` does not resolve a bare npm package name.
To manage the skill as an npm dependency instead:

```sh
npm install -D @devschile/chucao-skill
npx skills sync -y
```

### Claude Code

Append `-a claude-code` to the `skills add` or `skills sync` command. Ask Claude to use
`chucao-skill` when generating Chucao UI.

### Cursor

Append `-a cursor` to the `skills add` or `skills sync` command. If you prefer to
invoke the installed skill from a Cursor rule, add `.cursor/rules/chucao.mdc`:

```mdc
---
description: Build or review UI using Chucao
alwaysApply: false
---

Read .agents/skills/chucao-skill/SKILL.md before generating Chucao UI. Use its
reference links only when the task calls for them.
```

### GitHub Copilot

Append `-a github-copilot` to the `skills add` or `skills sync` command. Refer to
`chucao-skill` in your prompt; for example, “Use chucao-skill to build a settings
card with Chucao tokens.”

### Live lookups

The skill contains authored rules, not a live API. For live component, token, and
documentation lookups, see the read-only [`@devschile/chucao-mcp` server (issue #60)](https://github.com/devschile/chucao/issues/60).

## Prompt guide

### DO

- Use `ch-*` tags: `<ch-button>`, `<ch-card>`, `<ch-input>`, etc.
- Reference tokens via `var(--token-name)`.
- Pass `label` to `ch-modal`, `ch-drawer`, `ch-button` (icon-only),
  `ch-input`, `ch-select`. A `ch-spinner` without a label is decorative.
- Use `slot="trigger"` for `ch-tooltip`. Open `ch-modal` from an external
  control by setting its `open` property.
- Put `ch-table` totals and other column-aligned footer rows in the
  `footer` slot as native `<tr>` elements, and richer header content in a
  `slot="header-<column-key>"` child — `label` stays required and stays the
  accessible name.
- Listen to `chClick`, `chChange`, `chInput` events.

### DON'T

- Invent tags: `<chucao-button>`, `<stencil-button>`, `<ch-magic-card>` do not
  exist.
- Leave an unnamed `ch-modal`, `ch-drawer` or icon-only `ch-button`: development builds warn.
- Hardcode colors or spacing values — use `var(--color-*)`,
  `var(--spacing-*)`.
- Omit `label` on interactive components — it silently creates an
  accessibility violation.
- Use `onclick` on `ch-button` — use `chClick` instead.
- Nest content directly in a component without a `<slot>`.

## MCP server

Chucao's read-only stdio MCP server requires Node.js 24 or newer. It exits
with an error on older versions.

```sh
npx -y @devschile/chucao-mcp
```

For clients that accept an `mcpServers` configuration:

```json
{
  "mcpServers": {
    "chucao": {
      "command": "npx",
      "args": ["-y", "@devschile/chucao-mcp"]
    }
  }
}
```

Use `list_components` and `get_component` to discover valid tags and their
APIs, `list_tokens` and `get_tokens` to look up CSS variables, and
`search_docs` to find relevant passages. Both token tools default to the dark
theme; pass `{"theme":"light"}` for the light theme. The server reads these
artifacts from its installed `@devschile/chucao` dependency and does not contact
a remote service.
