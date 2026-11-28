import { AttachInternals, Component, Element, Event, type EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';

import { resolveValidity } from '../../utils/validation-message';

let otpIds = 0;

/**
 * One-time-code input.
 *
 * One native `<input>` holds the whole code, not a box per digit. Per-digit
 * inputs break paste, break SMS autofill (the platform fills a single field
 * carrying `autocomplete="one-time-code"`), and give a keyboard user several
 * tab stops for what is one value. The segmented look is drawn by the shadow
 * CSS over the single field.
 *
 * It never submits on completion: a code entered is not a decision to send it,
 * so the consumer listens to `chComplete` and submits when it decides to.
 */
@Component({
  tag: 'ch-otp-input',
  styleUrl: 'ch-otp-input.css',
  shadow: true,
  formAssociated: true,
})
export class ChOtpInput {
  private readonly inputId = `ch-otp-input-${++otpIds}`;
  private readonly hintId = `${this.inputId}-hint`;
  private readonly errorId = `${this.inputId}-error`;
  private initialValue = '';

  @AttachInternals() internals!: ElementInternals;
  @State() formDisabled = false;
  @Element() private host!: HTMLElement;

  /** Visible label, associated with the input via `for`/`id`. */
  @Prop() label?: string;

  /** The code without separators. Filtered to alphanumerics on every change. */
  @Prop({ mutable: true }) value = '';

  /** How many characters make a complete code. */
  @Prop() length = 6;

  /**
   * `numeric` restricts input to digits, which is the shape of nearly every
   * one-time code and lets a phone open the number pad.
   */
  @Prop() inputMode: 'numeric' | 'text' = 'numeric';

  /** Whether the codes are masked, as for a short-lived secret. */
  @Prop() secret = false;

  /** Placeholder shown when empty. */
  @Prop() placeholder?: string;

  /** Name submitted with the form. */
  @Prop({ reflect: true }) name?: string;

  /** Whether the field is disabled. */
  @Prop({ reflect: true }) disabled = false;

  /** Whether a complete code is required for the field to be valid. */
  @Prop({ reflect: true }) required = false;

  /** Helper text, replaced by `errorMessage` when invalid. */
  @Prop() hint?: string;

  /** Custom error message; wins over the built-in incomplete-code message. */
  @Prop() errorMessage?: string;

  /** Whether the field is marked invalid by the consumer. */
  @Prop() invalid = false;

  /** Emitted on every change with the current (possibly partial) code. */
  @Event() chInput: EventEmitter<string>;

  /**
   * Emitted once, when the code becomes complete and valid after not being so.
   * Never fires again while it stays complete, so holding a code cannot
   * resubmit it.
   */
  @Event() chComplete: EventEmitter<string>;

  private wasComplete = false;

  componentDidLoad() {
    this.initialValue = this.value;
    this.wasComplete = this.isComplete;
    this.syncForm();
    this.host.addEventListener('focusout', this.markTouched);
    this.host.addEventListener('invalid', this.markTouched);
  }

  /**
   * Leaving the field is what turns an unfinished code into an error. The
   * validity has to be recomputed here: `syncForm` reads the attribute, and
   * setting it alone would not update `ElementInternals`.
   */
  private markTouched = (): void => {
    this.host.setAttribute('data-touched', '');
    this.syncForm();
  };

  /** Whether the value is a complete, correctly shaped code. */
  private get isComplete(): boolean {
    if (this.value.length !== this.length) {
      return false;
    }
    return this.inputMode === 'numeric' ? /^\d+$/u.test(this.value) : /^[a-z0-9]+$/iu.test(this.value);
  }

  /** The message for an incomplete code, which is what makes it invalid. */
  private get incompleteMessage(): string | undefined {
    if (this.errorMessage || this.invalid || this.value === '') {
      return undefined;
    }
    return this.isComplete ? undefined : `Enter the ${this.length}-character code.`;
  }

  @Watch('value')
  @Watch('required')
  @Watch('invalid')
  @Watch('errorMessage')
  @Watch('length')
  @Watch('inputMode')
  protected syncForm(): void {
    const internals = this.internals;
    if (typeof internals?.setFormValue !== 'function') {
      return;
    }
    internals.setFormValue(this.value);

    const empty = this.value === '';
    const base = resolveValidity({ required: this.required, empty, invalid: this.invalid, errorMessage: this.errorMessage });

    // A partially typed code is what the user is doing, not an error, unless
    // they have already left the field once.
    const touched = this.host.hasAttribute('data-touched');
    const incomplete = this.incompleteMessage;
    if (incomplete && touched && !empty) {
      internals.setValidity({ ...base.flags, customError: true }, incomplete);
      return;
    }
    internals.setValidity(base.flags, base.message);
  }

  formResetCallback(): void {
    this.value = this.initialValue;
    this.wasComplete = this.isComplete;
    this.syncForm();
    const input = this.host.shadowRoot?.querySelector('input');
    if (input) {
      input.value = this.value;
    }
  }

  formDisabledCallback(isDisabled: boolean): void {
    this.formDisabled = isDisabled;
  }

  /** Strips everything the input mode does not allow, then caps the length. */
  private sanitize(raw: string): string {
    const allowed = this.inputMode === 'numeric' ? raw.replace(/\D/gu, '') : raw.replace(/[^a-z0-9]/giu, '');
    return allowed.slice(0, Math.max(1, this.length));
  }

  private handleInput = (ev: InputEvent) => {
    const input = ev.target as HTMLInputElement;
    const clean = this.sanitize(input.value);
    // The element holds the raw text, so a rejected character has to be
    // written back or it stays visible while the value says otherwise.
    if (input.value !== clean) {
      input.value = clean;
    }
    this.value = clean;
    this.chInput.emit(clean);

    const complete = this.isComplete;
    if (complete && !this.wasComplete) {
      this.chComplete.emit(clean);
    }
    this.wasComplete = complete;
    this.syncForm();
  };

  private handleBlur = () => {
    this.syncForm();
  };

  private get isInvalid(): boolean {
    return this.invalid || (this.host.hasAttribute('data-touched') && this.incompleteMessage !== undefined);
  }

  private get describedBy(): string | undefined {
    if (this.isInvalid && this.errorMessage) {
      return this.errorId;
    }
    if (this.hint) {
      return this.hintId;
    }
    return undefined;
  }

  render() {
    const showError = this.isInvalid && this.errorMessage;
    return (
      <Host>
        {this.label && (
          <label class="label" htmlFor={this.inputId}>
            {this.label}
          </label>
        )}
        <input
          id={this.label ? this.inputId : undefined}
          class={{ 'input': true, 'input--invalid': this.isInvalid }}
          type={this.secret ? 'password' : 'text'}
          inputMode={this.inputMode}
          // The platform fills a single field carrying this attribute; per-digit
          // inputs never receive the SMS code.
          autocomplete="one-time-code"
          autocapitalize={this.inputMode === 'text' ? 'characters' : 'off'}
          spellcheck={false}
          name={this.name}
          placeholder={this.placeholder}
          maxLength={this.length}
          disabled={this.disabled || this.formDisabled}
          required={this.required}
          value={this.value}
          aria-invalid={this.isInvalid ? 'true' : undefined}
          aria-describedby={this.describedBy}
          onInput={this.handleInput}
          onBlur={this.handleBlur}
        />
        {this.hint && !showError && (
          <p class="hint" id={this.hintId}>
            {this.hint}
          </p>
        )}
        {showError && (
          <p class="error" id={this.errorId} role="alert">
            {this.errorMessage}
          </p>
        )}
      </Host>
    );
  }
}
