import { Component, Element, Event, type EventEmitter, Host, Prop, State, h } from '@stencil/core';

import { hasLightDomText, warnMissingName } from '../../utils/accessibility';
import { chIcons } from '../../utils/icons';
import type { ChButtonSize, ChButtonVariant } from '../ch-button/ch-button';

/**
 * A button that copies `value` to the clipboard and confirms it visually.
 *
 * Rendered on top of `ch-button`, so `variant` and `size` behave exactly as
 * there. The label is the default slot; while the copied feedback is showing,
 * `copiedLabel` replaces it and the icon swaps from copy to check. The
 * feedback reverts after `copiedDuration` milliseconds, and a new copy
 * restarts the window.
 *
 * `navigator.clipboard` only exists in secure contexts; when it is missing or
 * rejects, nothing is copied and `chCopyError` fires instead of `chCopy`.
 */
@Component({
  tag: 'ch-copy-button',
  styleUrl: 'ch-copy-button.css',
  shadow: true,
})
export class ChCopyButton {
  @Element() private el: HTMLElement;

  /**
   * The text written to the clipboard on click. An empty `value` disables
   * the button — there is nothing meaningful to copy.
   */
  @Prop() value = '';

  /**
   * Text shown instead of the slot content while the copied feedback is
   * visible.
   */
  @Prop() copiedLabel = 'Copied';

  /**
   * How long the copied feedback stays visible, in milliseconds.
   */
  @Prop() copiedDuration = 2000;

  /** Visual style, forwarded to the inner `ch-button`. */
  @Prop() variant: ChButtonVariant = 'ghost';

  /** Size, forwarded to the inner `ch-button`. */
  @Prop() size: ChButtonSize = 'md';

  /** Whether the button is disabled. */
  @Prop() disabled = false;

  /**
   * Accessible label forwarded to the inner `ch-button`'s native button. Use
   * it when the visible content does not say what gets copied.
   */
  @Prop() label?: string;

  /** Emitted after the clipboard write resolves. */
  @Event() chCopy: EventEmitter<void>;

  /** Emitted when the clipboard is unavailable or the write rejects. */
  @Event() chCopyError: EventEmitter<void>;

  @State() private copied = false;

  private resetTimer?: ReturnType<typeof setTimeout>;

  disconnectedCallback() {
    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
    }
  }

  private handleClick = async () => {
    if (this.disabled || !this.value) {
      return;
    }
    const { clipboard } = navigator;
    if (!clipboard) {
      this.chCopyError.emit();
      return;
    }
    try {
      await clipboard.writeText(this.value);
    } catch {
      this.chCopyError.emit();
      return;
    }
    this.copied = true;
    this.chCopy.emit();
    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
    }
    this.resetTimer = setTimeout(() => {
      this.copied = false;
    }, this.copiedDuration);
  };

  render() {
    if (!this.label && !hasLightDomText(this.el)) {
      warnMissingName(this.el, 'ch-copy-button', 'pass label so the button has an accessible name');
    }

    const icon = this.copied ? chIcons.check : chIcons.copy;

    return (
      <Host>
        <ch-button variant={this.variant} size={this.size} disabled={this.disabled || !this.value} label={this.label} onChClick={this.handleClick}>
          <svg
            slot="start"
            class="copy-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            {icon.map(shape => h(shape.tag, shape.attrs))}
          </svg>
          {this.copied ? this.copiedLabel : <slot></slot>}
        </ch-button>
      </Host>
    );
  }
}
