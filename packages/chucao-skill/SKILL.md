---
name: chucao-skill
description: Build or review accessible UI with the Chucao design system. Use when choosing Chucao components, writing their HTML or framework bindings, or styling a Chucao interface with its design tokens.
---

# Chucao UI

Chucao is the devsChile design system. Its Web Components are distributed as `@devschile/chucao`, with React and Vue wrappers and a CDN bundle. This skill gives you rules for using the library; it does not install the library itself.

## Rules

1. **Use only allow-listed Chucao tags.** If a requested `ch-*` tag is absent, say it is not part of Chucao; do not emit it as markup. Offer a listed component or semantic HTML instead. Never invent props, slots, or events.
2. **Use Chucao tokens through `var(--token-name)`.** Only use existing token names. Do not hardcode colors, spacing, type sizes, radii, shadows, or other values covered by tokens; do not copy a token's value into a fallback.
3. **Use the documented events.** Custom events use the `ch` prefix and camel case, such as `chClick`, `chChange`, and `chInput`. Check which event the component actually emits and its `detail` shape. Use supported native-like props such as `disabled`, `required`, `name`, and `value` where applicable.
4. **Give controls accessible names.** Pass `label` to `ch-modal`, `ch-drawer`, icon-only `ch-button`, `ch-icon-button`, `ch-input`, and `ch-select`. Keep overlay labels in sync with the visible title. Keep keyboard operation and visible focus; an unlabeled `ch-spinner` is deliberately decorative.
5. **Respect Shadow DOM.** Use documented slots, CSS custom properties, or parts rather than reaching into shadow roots. Use the default slot only when the component exposes one.

For a simple card, start with the default slot and style its content with existing tokens:

```html
<ch-card>
  <div class="card-copy">
    <h2>Account settings</h2>
    <p>Manage your profile and preferences.</p>
  </div>
</ch-card>
```

```css
.card-copy {
  color: var(--color-text-primary);
  padding: var(--spacing-md);
}
```

## Read only when needed

- Read [framework rules](references/framework-rules.md) only when setting up Chucao or writing framework bindings.
- Read [tokens](references/tokens.md) only when choosing or verifying design tokens.
- Read [accessibility](references/a11y.md) only when building forms, overlays, icon-only actions, or dynamic feedback.
- Read [common pitfalls](references/common-pitfalls.md) only when troubleshooting markup, events, state, or styles.
- Read the [component index](references/components.md) only when choosing a component or checking its public API.

## Component allow-list

- `ch-accordion`
- `ch-alert`
- `ch-app-bar`
- `ch-avatar`
- `ch-avatar-group`
- `ch-badge`
- `ch-button`
- `ch-card`
- `ch-checkbox`
- `ch-chip`
- `ch-cluster`
- `ch-code-block`
- `ch-combobox`
- `ch-confirm-dialog`
- `ch-copy-button`
- `ch-description-list`
- `ch-divider`
- `ch-drawer`
- `ch-emoji`
- `ch-empty-state`
- `ch-file-upload`
- `ch-filter-bar`
- `ch-form-section`
- `ch-grid`
- `ch-icon`
- `ch-icon-button`
- `ch-input`
- `ch-kbd`
- `ch-link`
- `ch-menu`
- `ch-modal`
- `ch-number-input`
- `ch-otp-input`
- `ch-page-header`
- `ch-pagination`
- `ch-popover`
- `ch-prose`
- `ch-radio`
- `ch-search-input`
- `ch-segmented-control`
- `ch-select`
- `ch-site-footer`
- `ch-skeleton`
- `ch-spinner`
- `ch-stack`
- `ch-stat`
- `ch-stepper`
- `ch-switch`
- `ch-table`
- `ch-tabs`
- `ch-textarea`
- `ch-theme-toggle`
- `ch-timeline`
- `ch-toast`
- `ch-toast-region`
- `ch-tooltip`
