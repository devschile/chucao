import { Component, Element, Event, type EventEmitter, Host, Listen, Prop, Watch, h } from '@stencil/core';

import { chIcons, type ChIconName } from '../../utils/icons';

export type ChToastVariant = 'default' | 'positive' | 'warning';

/**
 * The glyph paired with each variant, mirroring `ch-alert`: `default` is
 * informational, `positive` confirms and `warning` warns, so the state does
 * not depend on colour alone.
 */
const VARIANT_ICON: Record<ChToastVariant, ChIconName> = {
  default: 'info',
  positive: 'success',
  warning: 'alert',
};

/** Auto-dismiss delay for non-warning variants when `duration` is not set. */
const DEFAULT_DURATION = 5000;

/**
 * A transient notification, meant to live inside a `ch-toast-region`.
 *
 * Declarative only: the consumer creates the element (or a framework renders
 * it) and the toast removes itself when it is dismissed — by the timer, by the
 * dismiss button, or by the consumer removing the node. `chDismiss` fires
 * before removal so the consumer can react, but the element is gone either
 * way; there is no service API and no queue, mount one region and append
 * toasts to it.
 *
 * Timing: `duration` is the total visible time in milliseconds. When unset it
 * defaults to 5s for `default` and `positive`, and to sticky (no timer) for
 * `warning` — an error the user must act on should not vanish on its own.
 * `duration="0"` makes any variant sticky. Hovering or focusing the toast
 * pauses the timer and resuming continues from where it stopped.
 *
 * Announcements: `warning` renders `role="alert"` (assertive) and the other
 * variants `role="status"` (polite), the same live-region contract as
 * `ch-alert`. Both announce when the toast is added to the page.
 */
@Component({
  tag: 'ch-toast',
  styleUrl: 'ch-toast.css',
  shadow: true,
})
export class ChToast {
  @Element() private el: HTMLElement;

  /**
   * The kind of notification. `default` is neutral, `positive` confirms an
   * action and `warning` covers warnings and errors.
   */
  @Prop() variant: ChToastVariant = 'default';

  /**
   * Milliseconds before the toast dismisses itself. `0` keeps it until the
   * user dismisses it. When unset, `warning` is sticky and the other variants
   * use 5000ms.
   */
  @Prop() duration?: number;

  /**
   * Whether to show the dismiss button. On by default: a sticky toast without
   * a way out would trap the user.
   */
  @Prop() dismissible = true;

  /**
   * Accessible label for the dismiss button, set as `aria-label`.
   */
  @Prop() dismissLabel = 'Dismiss';

  /**
   * Emitted when the toast is dismissed — by the timer or by the dismiss
   * button — right before the element removes itself.
   */
  @Event() chDismiss: EventEmitter<void>;

  private timer?: ReturnType<typeof setTimeout>;

  private remaining = 0;

  private startedAt = 0;

  private hovered = false;

  private focused = false;

  private paused = false;

  private dismissed = false;

  private get timeout() {
    return this.duration ?? (this.variant === 'warning' ? 0 : DEFAULT_DURATION);
  }

  componentDidLoad() {
    this.startTimer();
  }

  disconnectedCallback() {
    this.clearTimer();
  }

  @Watch('duration')
  @Watch('variant')
  handleTimingChange() {
    if (this.dismissed) {
      return;
    }
    this.startTimer();
  }

  @Listen('mouseenter')
  handleMouseEnter() {
    this.hovered = true;
    this.syncPause();
  }

  @Listen('mouseleave')
  handleMouseLeave() {
    this.hovered = false;
    this.syncPause();
  }

  @Listen('focusin')
  handleFocusIn() {
    this.focused = true;
    this.syncPause();
  }

  @Listen('focusout')
  handleFocusOut() {
    this.focused = false;
    this.syncPause();
  }

  private startTimer() {
    this.clearTimer();
    this.remaining = this.timeout;
    this.paused = false;
    this.resumeTimer();
  }

  private resumeTimer() {
    if (this.paused || this.remaining <= 0 || this.dismissed) {
      return;
    }
    this.startedAt = Date.now();
    this.timer = setTimeout(() => this.dismiss(), this.remaining);
  }

  private pauseTimer() {
    if (!this.timer) {
      return;
    }
    clearTimeout(this.timer);
    this.timer = undefined;
    this.remaining = Math.max(0, this.remaining - (Date.now() - this.startedAt));
  }

  private clearTimer() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }

  private syncPause() {
    const paused = this.hovered || this.focused;
    if (paused === this.paused) {
      return;
    }
    this.paused = paused;
    if (paused) {
      this.pauseTimer();
    } else {
      this.resumeTimer();
    }
  }

  private dismiss = () => {
    if (this.dismissed) {
      return;
    }
    this.dismissed = true;
    this.clearTimer();
    this.chDismiss.emit();
    this.el.remove();
  };

  render() {
    const role = this.variant === 'warning' ? 'alert' : 'status';
    const shapes = chIcons[VARIANT_ICON[this.variant]];

    return (
      <Host>
        {/* Keyed on the role so a variant change replaces the node instead of
            mutating its role in place, which assistive technology does not
            reliably re-announce. */}
        <div key={role} class={{ toast: true, [`toast--${this.variant}`]: true }} role={role}>
          <svg
            class="toast-icon"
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
          <div class="toast-content">
            <slot></slot>
          </div>
          {this.dismissible && (
            <button class="toast-dismiss" type="button" aria-label={this.dismissLabel} onClick={this.dismiss}>
              <span aria-hidden="true">×</span>
            </button>
          )}
        </div>
      </Host>
    );
  }
}
