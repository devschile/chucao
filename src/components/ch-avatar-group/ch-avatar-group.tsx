import { Component, Element, Host, Prop, State, Watch, h } from '@stencil/core';

import type { ChAvatarSize } from '../ch-avatar/ch-avatar';

const SIZES = new Set(['xs', 'sm', 'md', 'lg', 'xl']);

/**
 * A stack of avatars that collapses into a `+N` counter.
 *
 * The default slot holds `ch-avatar` elements. The group propagates `size`
 * to every one of them and hides the ones past `max`, replacing them with a
 * counter pill so the row keeps a fixed width. `total` is for the case where
 * the server already truncates the list: three avatars out of forty-two
 * render `+39`.
 *
 * Avatars overlap with a negative start margin and a knock-out ring in the
 * page background, so each face stays separated from the one behind it. The
 * count is announced through a visually hidden summary, because the visible
 * faces of a decorative stack say nothing on their own.
 *
 * ```html
 * <ch-avatar-group max="3" total="42" label="42 contribuyentes">
 *   <ch-avatar name="Ada Lovelace"></ch-avatar>
 *   <ch-avatar name="José Pérez"></ch-avatar>
 *   <ch-avatar name="Huemul"></ch-avatar>
 * </ch-avatar-group>
 * ```
 */
@Component({
  tag: 'ch-avatar-group',
  styleUrl: 'ch-avatar-group.css',
  shadow: true,
})
export class ChAvatarGroup {
  @Element() private el: HTMLElement;

  /** Maximum visible avatars before the rest collapse into `+N`. */
  @Prop() max?: number;

  /** Explicit total count, for a list the server already truncated. */
  @Prop() total?: number;

  /** Size propagated to every slotted `ch-avatar`. */
  @Prop({ reflect: true }) size: ChAvatarSize = 'md';

  /** Accessible group label. */
  @Prop() label?: string;

  /** Number of avatars found in the slot; State so a change re-renders. */
  @State() private count = 0;

  componentDidLoad() {
    this.sync();
  }

  @Watch('size')
  @Watch('max')
  protected layoutChanged() {
    this.sync();
  }

  private get sizeClass() {
    return SIZES.has(this.size) ? this.size : 'md';
  }

  private cap(value: number | undefined, fallback: number) {
    if (value === undefined || value === null) {
      return fallback;
    }
    return Math.max(0, Math.floor(Number(value)) || 0);
  }

  private get visibleCount() {
    return Math.min(this.cap(this.max, this.count), this.count);
  }

  private get totalCount() {
    return Math.max(this.cap(this.total, this.count), this.count);
  }

  private get overflow() {
    return Math.max(0, this.totalCount - this.visibleCount);
  }

  /**
   * Re-reads the slotted avatars: pushes `size` onto each, hides the ones past
   * `max`, and stores the count so `render` can show the `+N` pill.
   */
  private sync() {
    // No `:scope` here: Stencil's mock-doc parser rejects that pseudo-class,
    // and the default slot only receives direct children anyway.
    const avatars = Array.from(this.el.querySelectorAll('ch-avatar')) as HTMLElement[];
    const visible = Math.min(this.cap(this.max, avatars.length), avatars.length);
    for (const [index, avatar] of avatars.entries()) {
      avatar.setAttribute('size', this.sizeClass);
      avatar.hidden = index >= visible;
    }
    this.count = avatars.length;
  }

  private handleSlotChange = () => {
    this.sync();
  };

  render() {
    return (
      <Host class={{ 'avatar-group': true, [`avatar-group--${this.sizeClass}`]: true }}>
        <span class="avatar-group-row" role="group" aria-label={this.label}>
          <slot onSlotchange={this.handleSlotChange}></slot>
          {this.overflow > 0 && (
            <span class="avatar-group-overflow" aria-hidden="true">
              +{this.overflow}
            </span>
          )}
        </span>
        <span class="avatar-group-summary">{this.label || `${this.visibleCount} avatars`}</span>
      </Host>
    );
  }
}
