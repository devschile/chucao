import { Component, Host, Prop, State, Watch, h } from '@stencil/core';

import type { ChIconShape } from '../../utils/icons';
import { initialsFor } from './initials';

export type ChAvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ChAvatarShape = 'circle' | 'rounded';
export type ChAvatarStatus = 'online' | 'offline' | 'busy' | 'away';

const SIZES = new Set(['xs', 'sm', 'md', 'lg', 'xl']);
const SHAPES = new Set(['circle', 'rounded']);
const STATUSES = new Set(['online', 'offline', 'busy', 'away']);

/**
 * User or contributor identity: an image, initials or a generic glyph.
 *
 * The fallback chain is deterministic — a valid `src` image, otherwise
 * `initials` or the initials computed from `name`, otherwise a generic user
 * glyph. When the image fails to load the avatar drops to the next step
 * instead of showing a broken icon, and changing `src` retries the image.
 *
 * `decorative` marks the avatar as presentational for the case it exists for:
 * sitting next to a name that is already rendered, where announcing it again
 * only repeats the same text to a screen reader.
 *
 * ```html
 * <ch-avatar src="/huemul.png" name="Ada Lovelace" status="online"></ch-avatar>
 * <ch-avatar name="José Pérez" decorative></ch-avatar>
 * ```
 */
@Component({
  tag: 'ch-avatar',
  styleUrl: 'ch-avatar.css',
  shadow: true,
})
export class ChAvatar {
  /** Image URL. When it is missing or fails to load, the initials render. */
  @Prop() src?: string;

  /** Accessible description of the image, defaulting to `name`. */
  @Prop() alt?: string;

  /** Full name; the source of the computed initials when `src` is absent. */
  @Prop() name?: string;

  /** Explicit initials, overriding the ones computed from `name`. */
  @Prop() initials?: string;

  /** Size: `xs` `sm` `md` (default) `lg` `xl`. */
  @Prop() size: ChAvatarSize = 'md';

  /** Outline: `circle` (default) or `rounded`. */
  @Prop() shape: ChAvatarShape = 'circle';

  /** Presence dot anchored bottom-right, in a status colour. */
  @Prop() status?: ChAvatarStatus;

  /**
   * Accessible label for the presence dot. Without one the dot is not
   * announced, which is the safe default for a purely visual cue.
   */
  @Prop() statusLabel?: string;

  /**
   * Marks the avatar as presentational. Use it when the name is already
   * rendered next to the avatar, so it is not read twice.
   */
  @Prop() decorative = false;

  @State() imgError = false;

  @Watch('src')
  protected resetImageError() {
    this.imgError = false;
  }

  private get sizeClass() {
    return SIZES.has(this.size) ? this.size : 'md';
  }

  private get shapeClass() {
    return SHAPES.has(this.shape) ? this.shape : 'circle';
  }

  private get statusClass() {
    return this.status && STATUSES.has(this.status) ? this.status : null;
  }

  private get showImage() {
    return Boolean(this.src) && !this.imgError;
  }

  private get label() {
    return this.alt || this.name || this.initials || '';
  }

  private get fallbackText() {
    if (this.initials) {
      return Array.from(this.initials.trim()).slice(0, 3).join('').toUpperCase();
    }
    return initialsFor(this.name || '');
  }

  render() {
    const userIcon: ChIconShape[] = [
      { tag: 'path', attrs: { d: 'M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2' } },
      { tag: 'circle', attrs: { cx: '12', cy: '7', r: '4' } },
    ];

    return (
      <Host
        class={{
          'avatar': true,
          [`avatar--${this.sizeClass}`]: true,
          [`avatar--${this.shapeClass}`]: true,
          'avatar--image': this.showImage,
        }}
        aria-hidden={this.decorative ? 'true' : undefined}
        role={this.decorative ? undefined : 'img'}
        aria-label={this.decorative ? undefined : this.label || 'Avatar'}
      >
        {this.showImage && <img class="avatar-img" src={this.src} alt="" onError={() => (this.imgError = true)} />}
        {!this.showImage && this.fallbackText !== '' && (
          <span class="avatar-initials" aria-hidden="true">
            {this.fallbackText}
          </span>
        )}
        {!this.showImage && this.fallbackText === '' && (
          <svg
            class="avatar-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            {userIcon.map(shape => h(shape.tag, shape.attrs))}
          </svg>
        )}
        {this.statusClass && (
          <span
            class={{ 'avatar-status': true, [`avatar-status--${this.statusClass}`]: true }}
            role={this.decorative || !this.statusLabel ? undefined : 'img'}
            aria-label={this.decorative ? undefined : this.statusLabel}
            aria-hidden={this.decorative || !this.statusLabel ? 'true' : undefined}
          ></span>
        )}
      </Host>
    );
  }
}
