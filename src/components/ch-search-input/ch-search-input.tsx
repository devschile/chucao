import { AttachInternals, Component, Element, Event, type EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';

import { chIcons, type ChIconShape } from '../../utils/icons';
import { resolveValidity } from '../../utils/validation-message';

let searchInputIds = 0;

/**
 * Form-associated search field with a leading search icon, a custom clear
 * button, optional debouncing, trimming and `Escape` clearing.
 *
 * The native WebKit search clear button is suppressed so only a single clear
 * control is ever rendered. Pressing `Escape` while the field has a value and
 * is enabled prevents default propagation (avoiding closing an enclosing
 * modal while clearing text), cancels any pending debounce, emits `chInput`
 * with `''` and `chClear`, and keeps focus on the input.
 *
 * ```html
 * <ch-search-input label="Buscar" name="q" placeholder="Componentes..." debounce="250"></ch-search-input>
 * ```
 */
@Component({
  tag: 'ch-search-input',
  styleUrl: 'ch-search-input.css',
  shadow: true,
  formAssociated: true,
})
export class ChSearchInput {
  private readonly inputId = `ch-search-input-${++searchInputIds}`;
  private readonly hintId = `${this.inputId}-hint`;
  private readonly errorId = `${this.inputId}-error`;
  private initialValue = '';
  private inputEl?: HTMLInputElement;
  private debounceTimer?: ReturnType<typeof setTimeout>;

  @AttachInternals() internals!: ElementInternals;
  @State() formDisabled = false;
  @Element() private host!: HTMLElement;

  /**
   * Visible label rendered above the input and associated with it via
   * `for`/`id`, so assistive technology announces the field's purpose.
   */
  @Prop() label?: string;

  /** Current value of the search input. */
  @Prop({ mutable: true }) value = '';

  /** Placeholder text shown when the input is empty. */
  @Prop() placeholder?: string;

  /** Accessible label for the clear button. */
  @Prop() clearLabel = 'Limpiar búsqueda';

  /** Delay in milliseconds before emitting `chInput`. Values `<= 0` emit immediately. */
  @Prop() debounce = 0;

  /** Trims leading and trailing whitespace from emitted values and form data. */
  @Prop() trim = false;

  /** Whether the input is disabled. */
  @Prop({ reflect: true }) disabled = false;

  /** Whether the input is required. */
  @Prop({ reflect: true }) required = false;

  /** Name of the input submitted with form data. */
  @Prop({ reflect: true }) name?: string;

  /**
   * Helper text rendered below the input, associated via `aria-describedby`.
   * Replaced by `errorMessage` when the input is invalid.
   */
  @Prop() hint?: string;

  /** Error message rendered below the input when it is invalid. */
  @Prop() errorMessage?: string;

  /** Whether the input is in an invalid state; toggles `aria-invalid` and error styling. */
  @Prop() invalid = false;

  /** Emitted on input (optionally debounced) with the current or trimmed value, and immediately with `''` on clear. */
  @Event() chInput: EventEmitter<string>;

  /** Emitted when the input value is committed (on native `change`). */
  @Event() chChange: EventEmitter<string>;

  /** Emitted when the input is cleared via the clear button or `Escape`. */
  @Event() chClear: EventEmitter<void>;

  private get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  private get emittedValue(): string {
    return this.trim ? this.value.trim() : this.value;
  }

  private get showClear(): boolean {
    return this.value !== '' && !this.isDisabled;
  }

  private get describedBy(): string | undefined {
    if (this.invalid && this.errorMessage) {
      return this.errorId;
    }
    if (this.hint) {
      return this.hintId;
    }
    return undefined;
  }

  private clearDebounce(): void {
    if (this.debounceTimer !== undefined) {
      clearTimeout(this.debounceTimer);
      this.debounceTimer = undefined;
    }
  }

  private clearValue(): void {
    this.clearDebounce();
    this.value = '';
    if (this.inputEl) {
      this.inputEl.value = '';
    }
    this.chInput.emit('');
    this.chClear.emit();
    this.inputEl?.focus();
  }

  private renderIcon(shapes: ChIconShape[]) {
    return (
      <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
        {shapes.map(shape => h(shape.tag, shape.attrs))}
      </svg>
    );
  }

  private handleInput = (ev: Event) => {
    this.value = (ev.target as HTMLInputElement).value;
    this.clearDebounce();
    if (this.debounce > 0) {
      this.debounceTimer = setTimeout(() => {
        this.debounceTimer = undefined;
        this.chInput.emit(this.emittedValue);
      }, this.debounce);
    } else {
      this.chInput.emit(this.emittedValue);
    }
  };

  private handleChange = (ev: Event) => {
    this.value = (ev.target as HTMLInputElement).value;
    this.chChange.emit(this.emittedValue);
  };

  private handleClear = () => {
    if (this.isDisabled) {
      return;
    }
    this.clearValue();
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.value !== '' && !this.isDisabled) {
      event.preventDefault();
      this.clearValue();
    }
  };

  @Watch('value')
  @Watch('required')
  @Watch('invalid')
  @Watch('errorMessage')
  @Watch('trim')
  protected syncForm(): void {
    const internals = this.internals;
    if (typeof internals?.setFormValue !== 'function') {
      return;
    }
    const formValue = this.emittedValue;
    internals.setFormValue(formValue);
    const { flags, message } = resolveValidity({
      required: this.required,
      empty: formValue === '',
      invalid: this.invalid,
      errorMessage: this.errorMessage,
    });
    internals.setValidity(flags, message);
  }

  componentDidLoad() {
    this.initialValue = this.value;
    this.syncForm();
    this.host.addEventListener('change', this.markTouched);
    this.host.addEventListener('focusout', this.markTouched);
    this.host.addEventListener('invalid', this.markTouched);
  }

  disconnectedCallback() {
    this.clearDebounce();
    this.host.removeEventListener('change', this.markTouched);
    this.host.removeEventListener('focusout', this.markTouched);
    this.host.removeEventListener('invalid', this.markTouched);
  }

  private markTouched = (): void => {
    this.host.setAttribute('data-touched', '');
  };

  formResetCallback(): void {
    this.clearDebounce();
    this.value = this.initialValue;
    this.syncForm();
    if (this.inputEl) {
      this.inputEl.value = this.initialValue;
    }
  }

  formDisabledCallback(isDisabled: boolean): void {
    this.formDisabled = isDisabled;
  }

  render() {
    const hasError = Boolean(this.invalid && this.errorMessage);
    const showClear = this.showClear;

    return (
      <Host>
        {this.label && (
          <label class="label" htmlFor={this.inputId}>
            {this.label}
          </label>
        )}
        <div class={{ 'control': true, 'control--disabled': this.isDisabled }}>
          <span class="search-icon" aria-hidden="true">
            {this.renderIcon(chIcons.search)}
          </span>
          <input
            ref={el => (this.inputEl = el)}
            id={this.label ? this.inputId : undefined}
            class={{ 'input': true, 'input--invalid': this.invalid }}
            type="search"
            name={this.name}
            placeholder={this.placeholder}
            disabled={this.isDisabled}
            required={this.required}
            value={this.value}
            aria-invalid={this.invalid ? 'true' : undefined}
            aria-describedby={this.describedBy}
            onInput={this.handleInput}
            onChange={this.handleChange}
            onKeyDown={this.handleKeyDown}
          />
          {showClear && (
            <button type="button" class="clear" aria-label={this.clearLabel} onClick={this.handleClear}>
              {this.renderIcon(chIcons.close)}
            </button>
          )}
        </div>
        {this.hint && !hasError && (
          <p class="hint" id={this.hintId}>
            {this.hint}
          </p>
        )}
        {hasError && (
          <p class="error" id={this.errorId} role="alert">
            {this.errorMessage}
          </p>
        )}
      </Host>
    );
  }
}
