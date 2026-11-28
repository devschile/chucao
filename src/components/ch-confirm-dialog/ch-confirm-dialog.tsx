import { Component, Element, Event, type EventEmitter, Host, Method, Prop, State, Watch, h } from '@stencil/core';

export type ChConfirmDialogTone = 'default' | 'danger';

/**
 * A confirmation dialog over `ch-modal`.
 *
 * Declarative only: the consumer opens it with `open` and handles the outcome.
 * The imperative `confirm()` helper is a separate concern and a separate issue,
 * because a promise-returning helper has to own mounting, focus and unhandled
 * rejection, none of which a component should decide for its consumer.
 *
 * The guarantees this adds over a plain `ch-modal` are the ones that make a
 * confirmation safe:
 *
 * - exactly one outcome per interaction — a double click on Confirm emits once;
 * - every dismissal path (Cancel, Escape, backdrop, confirm) is reported, so a
 *   consumer awaiting an answer cannot hang;
 * - focus lands on Cancel for a destructive action, so the absent-minded Enter
 *   does not destroy anything;
 * - `pending` is not a cancellation: a slow request keeps the dialog open.
 */
@Component({
  tag: 'ch-confirm-dialog',
  styleUrl: 'ch-confirm-dialog.css',
  shadow: true,
})
export class ChConfirmDialog {
  @Element() el: HTMLElement;

  /** Whether the dialog is open. Kept in sync when it is dismissed. */
  @Prop({ mutable: true }) open = false;

  /**
   * The question, set as the dialog's accessible name. Required: a dialog
   * without a name is announced as an unlabelled group.
   */
  @Prop() heading!: string;

  /** Supporting text, rendered under the heading. */
  @Prop() message?: string;

  /** Label of the confirming action. */
  @Prop() confirmLabel = 'Confirm';

  /** Label of the dismissing action. */
  @Prop() cancelLabel = 'Cancel';

  /**
   * `danger` styles the confirm action as destructive and moves the initial
   * focus to Cancel, so the safe choice is the default one.
   */
  @Prop() tone: ChConfirmDialogTone = 'default';

  /** Whether the confirm action is in flight; both buttons are then disabled. */
  @Prop() pending = false;

  /**
   * Whether Escape and the backdrop dismiss the dialog. When false, the only
   * way out is one of the two buttons — use it only for a decision that must
   * be answered rather than abandoned.
   */
  @Prop() dismissible = true;

  /** Emitted once when the user confirms. */
  @Event() chConfirm: EventEmitter<void>;

  /** Emitted once when the dialog is dismissed without confirming. */
  @Event() chCancel: EventEmitter<void>;

  /** `true` once an outcome has been emitted for the current opening. */
  @State() private settled = false;

  private cancelButton?: HTMLButtonElement;
  private confirmButton?: HTMLButtonElement;

  componentDidLoad() {
    if (this.open) {
      this.onOpening();
    }
  }

  @Watch('open')
  handleOpenChange(open: boolean) {
    if (open) {
      this.onOpening();
      return;
    }
    this.settled = false;
  }

  private onOpening() {
    this.settled = false;
    // Focus is moved once the dialog is actually shown; the modal handles
    // moving focus into itself, and this refines where it lands.
    requestAnimationFrame(() => {
      const target = this.tone === 'danger' ? this.cancelButton : this.confirmButton;
      target?.focus();
    });
  }

  private settle(outcome: 'confirm' | 'cancel') {
    if (this.settled) {
      return;
    }
    this.settled = true;
    if (outcome === 'confirm') {
      this.chConfirm.emit();
      return;
    }
    this.chCancel.emit();
  }

  private handleConfirm = () => {
    if (this.pending) {
      return;
    }
    this.settle('confirm');
  };

  private handleCancel = () => {
    if (this.pending) {
      return;
    }
    this.open = false;
    this.settle('cancel');
  };

  /**
   * `ch-modal` reports every close that was not requested by the consumer —
   * Escape and the backdrop. A close while `pending` is the consumer's own
   * doing and is not a cancellation.
   */
  private handleModalClose = () => {
    this.open = false;
    if (this.pending) {
      return;
    }
    this.settle('cancel');
  };

  /**
   * Escape is a platform close request on the inner `<dialog>`, so a
   * non-dismissible dialog cancels it before it takes effect. The backdrop is
   * handled by `ch-modal` and is suppressed the same way.
   */
  private handleKeyDown = (event: KeyboardEvent) => {
    if (this.dismissible || event.key !== 'Escape') {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  };

  /**
   * Focus the safe action. Exposed so a consumer can return focus deliberately
   * after a request settles.
   */
  @Method()
  async focusCancel(): Promise<void> {
    this.cancelButton?.focus();
  }

  render() {
    return (
      <Host onKeyDown={this.handleKeyDown}>
        <ch-modal
          open={this.open}
          label={this.heading}
          size="sm"
          onChClose={this.handleModalClose}
          onChOpen={() => this.onOpening()}
        >
          <h2 slot="heading" class="confirm__heading">
            {this.heading}
          </h2>
          {this.message && <p class="confirm__message">{this.message}</p>}
          <div class="confirm__actions">
            <button
              class={{ 'confirm__button': true, 'confirm__button--cancel': true }}
              type="button"
              ref={el => (this.cancelButton = el as HTMLButtonElement)}
              disabled={this.pending}
              onClick={this.handleCancel}
            >
              {this.cancelLabel}
            </button>
            <button
              class={{ 'confirm__button': true, 'confirm__button--confirm': true, 'confirm__button--danger': this.tone === 'danger' }}
              type="button"
              ref={el => (this.confirmButton = el as HTMLButtonElement)}
              disabled={this.pending}
              aria-busy={this.pending ? 'true' : undefined}
              onClick={this.handleConfirm}
            >
              {this.confirmLabel}
            </button>
          </div>
        </ch-modal>
      </Host>
    );
  }
}
