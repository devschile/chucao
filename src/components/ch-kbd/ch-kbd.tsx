import { Component, Host, Prop, h } from '@stencil/core';

export type ChKbdSize = 'sm' | 'md';
export type ChKbdVariant = 'default' | 'subtle';

const SIZES = new Set(['sm', 'md']);
const VARIANTS = new Set(['default', 'subtle']);

/**
 * Inline keyboard key or shortcut.
 *
 * Without `keys`, the default slot renders inside a single `<kbd>`. With
 * `keys="Ctrl+K"` the shorthand is split on `+` and each segment gets its own
 * `<kbd>`, wrapped in an outer `<kbd>` and separated by an `aria-hidden`
 * `+` — the shape the HTML specification gives for a multi-key input. A
 * trailing `+` is the key itself, so `keys="⌘++"` is Cmd plus the plus key.
 *
 * `size="sm"` fits dense tables, menu items and inline prose; the default
 * `md` is a full-size keycap. `variant="subtle"` drops the keycap relief for
 * a flat bordered pill where a raised key would be too loud, as in a menu.
 *
 * ```html
 * <ch-kbd>Esc</ch-kbd>
 * <ch-kbd keys="Ctrl+Shift+P" size="sm"></ch-kbd>
 * ```
 */
@Component({
  tag: 'ch-kbd',
  styleUrl: 'ch-kbd.css',
  shadow: true,
})
export class ChKbd {
  /**
   * Shortcut shorthand, `+`-delimited (`"⌘+K"`, `"Ctrl+Shift+P"`). When
   * omitted, the default slot renders inside a single `<kbd>`.
   */
  @Prop() keys?: string;

  /** Keycap size: `sm` for dense areas, `md` (default) for prose. */
  @Prop({ reflect: true }) size: ChKbdSize = 'md';

  /**
   * Keycap style. `default` looks like a physical key (raised relief);
   * `subtle` is a flat bordered pill for menus and toolbars.
   */
  @Prop({ reflect: true }) variant: ChKbdVariant = 'default';

  private get keyList(): string[] {
    if (this.keys === undefined || this.keys === null) {
      return [];
    }
    const parts = this.keys.split('+');
    if (this.keys.trim() === '') {
      return [];
    }
    // A trailing `+` is the plus key, not an empty segment.
    if (parts.at(-1) === '' && this.keys.endsWith('+')) {
      parts.pop();
      parts.push('+');
    }
    return parts.map(part => part.trim()).filter(part => part !== '');
  }

  private get sizeClass() {
    return SIZES.has(this.size) ? this.size : 'md';
  }

  private get variantClass() {
    return VARIANTS.has(this.variant) ? this.variant : 'default';
  }

  private get hostClasses() {
    return {
      kbd: true,
      [`kbd--${this.sizeClass}`]: true,
      [`kbd--${this.variantClass}`]: true,
    };
  }

  render() {
    const keys = this.keyList;

    if (keys.length > 1) {
      return (
        <Host class={this.hostClasses}>
          <kbd class={{ 'kbd-combo': true, [`kbd--${this.sizeClass}`]: true, [`kbd--${this.variantClass}`]: true }}>
            {keys.map((key, index) => [
              index > 0 && (
                <span class="kbd-sep" aria-hidden="true">
                  +
                </span>
              ),
              <kbd class="kbd-key">{key}</kbd>,
            ])}
          </kbd>
        </Host>
      );
    }

    return (
      <Host class={this.hostClasses}>
        <kbd class={{ 'kbd-key': true, [`kbd--${this.sizeClass}`]: true, [`kbd--${this.variantClass}`]: true }}>{keys.length === 1 ? keys[0] : <slot></slot>}</kbd>
      </Host>
    );
  }
}
