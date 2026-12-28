import { Component, Element, Event, type EventEmitter, Host, Prop, h } from '@stencil/core';

import { chIcons, type ChIconShape } from '../../utils/icons';

export type ChChipMode = 'static' | 'toggle' | 'link' | 'removable';

export type ChChipSize = 'sm' | 'md';

const MODES = new Set<string>(['static', 'toggle', 'link', 'removable']);
const SIZES = new Set<string>(['sm', 'md']);

/**
 * Compact pill for metadata, filters, navigation links or removable values.
 *
 * `mode` selects strictly mutually exclusive markup so interactive elements are
 * never nested:
 * - `static` (default) renders a plain `<span>`.
 * - `toggle` renders a `<button type="button">` with `aria-pressed`; selected
 *   state combines a check glyph, accent border and semibold text so colour is
 *   never the only cue.
 * - `link` renders an `<a>` (preserving native new-tab and copy-link behavior)
 *   or a non-interactive `<span aria-disabled="true">` when `disabled`.
 * - `removable` renders a `<span>` wrapping the label and a separate remove
 *   `<button type="button">`. Clicking the button or pressing `Delete` or
 *   `Backspace` while the remove button has focus emits `chRemove`.
 *
 * Unknown `mode` values fall back to `'static'` and unknown `size` values fall
 * back to `'md'`.
 *
 * ```html
 * <ch-chip>TypeScript</ch-chip>
 * <ch-chip mode="toggle" selected>Activos</ch-chip>
 * <ch-chip mode="link" href="/docs">Docs</ch-chip>
 * <ch-chip mode="removable">Filtro</ch-chip>
 * ```
 *
 * @slot icon - Optional leading icon rendered before the label.
 * @slot - Label text for the chip.
 */
@Component({
  tag: 'ch-chip',
  styleUrl: 'ch-chip.css',
  shadow: true,
})
export class ChChip {
  @Element() private host!: HTMLElement;

  /** Interaction mode: `static` (default), `toggle`, `link`, or `removable`. */
  @Prop({ reflect: true }) mode: ChChipMode = 'static';

  /** Pressed state for `mode="toggle"`. Ignored in other modes. */
  @Prop({ mutable: true, reflect: true }) selected = false;

  /** Disables interaction for `toggle`, `link` and `removable` modes. */
  @Prop({ reflect: true }) disabled = false;

  /** Destination URL for `mode="link"`. */
  @Prop() href?: string;

  /** Browsing context for `mode="link"`. `_blank` adds `noopener noreferrer` to `rel`. */
  @Prop() target?: string;

  /** Relationship tokens for `mode="link"`. Preserved when `_blank` appends `noopener noreferrer`. */
  @Prop() rel?: string;

  /** Accessible label for the remove button in `mode="removable"`. Defaults to `Quitar <texto>` or `Quitar`. */
  @Prop() removableLabel?: string;

  /** Visual size: `sm` or `md` (default). */
  @Prop({ reflect: true }) size: ChChipSize = 'md';

  /** Emitted when a `mode="toggle"` chip is activated, with the next selected state. */
  @Event() chToggle: EventEmitter<boolean>;

  /** Emitted when the remove button in `mode="removable"` is clicked or receives `Delete`/`Backspace`. */
  @Event() chRemove: EventEmitter<void>;

  private get resolvedMode(): ChChipMode {
    return MODES.has(this.mode) ? this.mode : 'static';
  }

  private get resolvedSize(): ChChipSize {
    return SIZES.has(this.size) ? this.size : 'md';
  }

  private get resolvedRel(): string | undefined {
    const trimmed = this.rel?.trim();
    if (this.target !== '_blank') {
      return trimmed || undefined;
    }
    const tokens = trimmed ? trimmed.split(/\s+/).filter(Boolean) : [];
    const lower = new Set(tokens.map(token => token.toLowerCase()));
    if (!lower.has('noopener')) {
      tokens.push('noopener');
    }
    if (!lower.has('noreferrer')) {
      tokens.push('noreferrer');
    }
    return tokens.join(' ');
  }

  private get resolvedRemoveLabel(): string {
    const explicit = this.removableLabel?.trim();
    if (explicit) {
      return explicit;
    }
    const text = Array.from(this.host?.childNodes ?? [])
      .filter(child => (child.nodeType === 3 || child.nodeType === 1) && !(child.nodeType === 1 && (child as Element).hasAttribute('slot')))
      .map(child => child.textContent ?? '')
      .join('')
      .replace(/\s+/g, ' ')
      .trim();
    return text ? `Quitar ${text}` : 'Quitar';
  }

  private renderIcon(shapes: ChIconShape[], className: string) {
    return (
      <svg
        class={className}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
      >
        {shapes.map(shape => h(shape.tag, shape.attrs))}
      </svg>
    );
  }

  private handleToggle = () => {
    if (this.disabled) {
      return;
    }
    this.selected = !this.selected;
    this.chToggle.emit(this.selected);
  };

  private handleRemove = () => {
    if (this.disabled) {
      return;
    }
    this.chRemove.emit();
  };

  private handleRemoveKeyDown = (event: KeyboardEvent) => {
    if (this.disabled) {
      return;
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      this.chRemove.emit();
    }
  };

  render() {
    const mode = this.resolvedMode;
    const size = this.resolvedSize;
    const baseClasses = {
      'chip': true,
      'chip--sm': size === 'sm',
      'chip--md': size === 'md',
    };

    if (mode === 'toggle') {
      return (
        <Host>
          <button
            type="button"
            class={{
              ...baseClasses,
              'chip--interactive': true,
              'chip--selected': this.selected,
              'chip--disabled': this.disabled,
            }}
            aria-pressed={this.selected ? 'true' : 'false'}
            disabled={this.disabled}
            onClick={this.handleToggle}
          >
            {this.selected && this.renderIcon(chIcons.check, 'chip-check')}
            <slot name="icon"></slot>
            <span class="chip-label">
              <slot></slot>
            </span>
          </button>
        </Host>
      );
    }

    if (mode === 'link') {
      if (this.disabled) {
        return (
          <Host>
            <span class={{ ...baseClasses, 'chip--disabled': true }} aria-disabled="true">
              <slot name="icon"></slot>
              <span class="chip-label">
                <slot></slot>
              </span>
            </span>
          </Host>
        );
      }

      return (
        <Host>
          <a class={{ ...baseClasses, 'chip--interactive': true }} href={this.href} target={this.target} rel={this.resolvedRel}>
            <slot name="icon"></slot>
            <span class="chip-label">
              <slot></slot>
            </span>
          </a>
        </Host>
      );
    }

    if (mode === 'removable') {
      return (
        <Host>
          <span
            class={{
              ...baseClasses,
              'chip--removable': true,
              'chip--disabled': this.disabled,
            }}
          >
            <slot name="icon"></slot>
            <span class="chip-label">
              <slot></slot>
            </span>
            <button
              type="button"
              class="chip-remove"
              disabled={this.disabled}
              aria-label={this.resolvedRemoveLabel}
              onClick={this.handleRemove}
              onKeyDown={this.handleRemoveKeyDown}
            >
              {this.renderIcon(chIcons.close, 'chip-remove-icon')}
            </button>
          </span>
        </Host>
      );
    }

    return (
      <Host>
        <span class={baseClasses}>
          <slot name="icon"></slot>
          <span class="chip-label">
            <slot></slot>
          </span>
        </span>
      </Host>
    );
  }
}
