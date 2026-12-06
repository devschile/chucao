import { AttachInternals, Component, Element, Event, type EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';

import { resolveValidity } from '../../utils/validation-message';

export interface ChComboboxOption {
  label: string;
  value: string;
  disabled?: boolean;
  /** Optional grouping label; consecutive options with the same group are announced together. */
  group?: string;
}

let comboboxIds = 0;

/**
 * A text field that filters a list of options and commits a choice.
 *
 * The input is a native `<input>` rather than `ch-input`: the combobox role
 * and its `aria-*` state have to sit on the element that owns the interaction,
 * and ARIA does not forward through a wrapper component.
 *
 * Single and multiple are one component. `multiple` changes the value shape
 * (`string` vs `string[]`), renders the chosen values as removable chips, and
 * keeps the list open after a pick; single commits and closes. Everything else
 * — filtering, the active option, keyboard behaviour, validity — is shared, so
 * the two cannot drift apart.
 *
 * The consumer owns the options and, if it fetches them, their ordering: this
 * component never sorts, debounces or requests anything. It filters what it is
 * given, and reports what the user asked for.
 */
@Component({
  tag: 'ch-combobox',
  styleUrl: 'ch-combobox.css',
  shadow: true,
  formAssociated: true,
})
export class ChCombobox {
  private readonly inputId = `ch-combobox-${++comboboxIds}`;
  private readonly listId = `${this.inputId}-list`;
  private readonly hintId = `${this.inputId}-hint`;
  private readonly errorId = `${this.inputId}-error`;
  private initialValue: string[] = [];

  @AttachInternals() internals!: ElementInternals;
  @State() formDisabled = false;
  @Element() private host!: HTMLElement;

  /** Visible label, associated with the input via `for`/`id`. */
  @Prop() label?: string;

  /** The options to filter and choose from. */
  @Prop() options: ChComboboxOption[] = [];

  /** The committed value. An array when `multiple`. */
  @Prop({ mutable: true }) value?: string | string[];

  /** Whether the user can pick more than one option. */
  @Prop({ reflect: true }) multiple = false;

  /**
   * Whether typed text that matches no option can be committed as a value.
   *
   * The value keeps the raw text, so `labelFor` falls back to it; consumers
   * tell a picked option from a typed one with `chCustom`.
   */
  @Prop({ reflect: true }) allowCustom = false;

  /** Placeholder shown while the field is empty. */
  @Prop() placeholder?: string;

  /** Name submitted with the form. Repeated once per value when `multiple`. */
  @Prop({ reflect: true }) name?: string;

  /** Whether the field is disabled. */
  @Prop({ reflect: true }) disabled = false;

  /** Whether at least one value is required. */
  @Prop({ reflect: true }) required = false;

  /** Helper text, replaced by `errorMessage` when invalid. */
  @Prop() hint?: string;

  /** Custom error message; wins over the built-in messages. */
  @Prop() errorMessage?: string;

  /** Whether the field is marked invalid by the consumer. */
  @Prop() invalid = false;

  /** Text the user has typed to filter with. */
  @State() private query = '';

  /** Whether the list is rendered. */
  @State() private expanded = false;

  /** Index into `visibleOptions` of the option under the keyboard cursor. */
  @State() private activeIndex = -1;

  /** Emitted whenever the committed value changes. */
  @Event() chChange: EventEmitter<string | string[]>;

  /** Emitted as the user types, with the raw query, so a consumer can filter remotely. */
  @Event() chFilter: EventEmitter<string>;

  /**
   * Emitted right after `chChange` when the value committed was typed rather
   * than picked. The payload is the typed text, trimmed; on blur it is emitted
   * only if that value is not already committed.
   */
  @Event() chCustom: EventEmitter<string>;

  /** The committed values as an array, whatever the mode. */
  private get selected(): string[] {
    if (Array.isArray(this.value)) {
      return this.value;
    }
    return this.value === undefined || this.value === '' ? [] : [this.value];
  }

  /** Options that match the current query. */
  private get visibleOptions(): ChComboboxOption[] {
    const query = this.query.trim().toLowerCase();
    if (query === '') {
      return this.options;
    }
    return this.options.filter(option => option.label.toLowerCase().includes(query));
  }

  /** Options that are still choosable: already-picked ones drop out in multiple mode. */
  private get choosable(): ChComboboxOption[] {
    if (!this.multiple) {
      return this.visibleOptions;
    }
    const chosen = new Set(this.selected);
    return this.visibleOptions.filter(option => !chosen.has(option.value));
  }

  private labelFor(value: string): string {
    return this.options.find(option => option.value === value)?.label ?? value;
  }

  componentDidLoad() {
    this.initialValue = this.selected;
    this.syncForm();
    this.host.addEventListener('focusout', this.handleFocusOut);
    this.host.addEventListener('invalid', this.markTouched);
  }

  disconnectedCallback() {
    this.host.removeEventListener('focusout', this.handleFocusOut);
  }

  private markTouched = (): void => {
    this.host.setAttribute('data-touched', '');
  };

  /**
   * Closing on blur is deferred: clicking an option also blurs the input, and
   * the click must be allowed to land first.
   */
  private handleFocusOut = () => {
    this.markTouched();
    window.setTimeout(() => {
      if (!this.host.contains(document.activeElement) && this.host.shadowRoot?.activeElement == null) {
        this.expanded = false;
        this.syncForm();
      }
    }, 0);
  };

  @Watch('value')
  @Watch('required')
  @Watch('invalid')
  @Watch('errorMessage')
  @Watch('multiple')
  protected syncForm(): void {
    const internals = this.internals;
    if (typeof internals?.setFormValue !== 'function') {
      return;
    }
    const values = this.selected;
    // Multiple entries are submitted once per value, the way a multi-select does.
    if (this.multiple) {
      const data = new FormData();
      for (const entry of values) {
        data.append(this.name ?? '', entry);
      }
      internals.setFormValue(values.length === 0 ? null : data);
    } else {
      internals.setFormValue(values[0] ?? '');
    }

    const { flags, message } = resolveValidity({
      required: this.required,
      empty: values.length === 0,
      invalid: this.invalid,
      errorMessage: this.errorMessage,
    });
    internals.setValidity(flags, message);
  }

  formResetCallback(): void {
    this.value = this.multiple ? [...this.initialValue] : (this.initialValue[0] ?? '');
    this.query = '';
    this.syncForm();
    const input = this.host.shadowRoot?.querySelector('.input') as HTMLInputElement | null;
    if (input) {
      input.value = '';
    }
  }

  formDisabledCallback(isDisabled: boolean): void {
    this.formDisabled = isDisabled;
  }

  private commit(value: string, custom = false) {
    if (this.multiple) {
      const next = this.selected.includes(value) ? this.selected : [...this.selected, value];
      this.value = next;
      this.query = '';
      const input = this.host.shadowRoot?.querySelector('.input') as HTMLInputElement | null;
      if (input) {
        input.value = '';
      }
      // Keep the list open: choosing again is the common case here.
      this.activeIndex = -1;
    } else {
      this.value = value;
      this.query = this.labelFor(value);
      this.expanded = false;
      this.activeIndex = -1;
    }
    this.chChange.emit(this.value as string | string[]);
    if (custom) {
      this.chCustom.emit(value);
    }
    this.syncForm();
  }

  /**
   * Commits what was typed when `allowCustom` is on and the query matches no
   * option. Typed text equal to an option's value or label commits that
   * option, so `allowCustom` never turns a pick into a custom value.
   */
  private commitCustom(): boolean {
    const text = this.query.trim();
    if (!this.allowCustom || text === '') {
      return false;
    }
    const lower = text.toLowerCase();
    const match = this.options.find(option => option.value.toLowerCase() === lower || option.label.toLowerCase() === lower);
    if (match) {
      if (!match.disabled) {
        this.commit(match.value);
        return true;
      }
      return false;
    }
    if (this.multiple && this.selected.includes(text)) {
      return false;
    }
    this.commit(text, true);
    return true;
  }

  private remove(value: string) {
    const next = this.selected.filter(entry => entry !== value);
    this.value = this.multiple ? next : '';
    this.chChange.emit(this.value as string | string[]);
    this.syncForm();
  }

  private open() {
    if (this.disabled || this.formDisabled) {
      return;
    }
    this.expanded = true;
  }

  private moveActive(delta: number) {
    const count = this.choosable.length;
    if (count === 0) {
      return;
    }
    const next = this.activeIndex + delta;
    this.activeIndex = next < 0 ? count - 1 : next >= count ? 0 : next;
  }

  private handleInput = (event: InputEvent) => {
    const input = event.target as HTMLInputElement;
    this.query = input.value;
    this.expanded = true;
    this.activeIndex = this.choosable.length > 0 ? 0 : -1;
    // Single mode shows a typed-but-uncommitted value as no value at all.
    if (!this.multiple && this.value !== undefined && this.value !== this.labelFor(this.selected[0] ?? '')) {
      this.value = '';
    }
    this.chFilter.emit(this.query);
  };

  private handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.open();
      this.moveActive(1);
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.open();
      this.moveActive(-1);
      return;
    }
    if (event.key === 'Enter') {
      const option = this.choosable[this.activeIndex];
      if (this.expanded && option && !option.disabled) {
        event.preventDefault();
        this.commit(option.value);
      } else if (!option && this.commitCustom()) {
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'Escape' && this.expanded) {
      event.preventDefault();
      this.expanded = false;
      this.activeIndex = -1;
      return;
    }
    // Backspace in an empty multiple field removes the last chip.
    if (event.key === 'Backspace' && this.multiple && this.query === '') {
      const last = this.selected[this.selected.length - 1];
      if (last !== undefined) {
        event.preventDefault();
        this.remove(last);
      }
    }
  };

  private handleFocus = () => {
    this.open();
  };

  private handleBlur = () => {
    // Leaving the field commits what was typed, before the value is redisplayed.
    if (!this.multiple) {
      this.commitCustom();
    }
    // A single-mode field shows the chosen label, not what was typed.
    const input = this.host.shadowRoot?.querySelector('.input') as HTMLInputElement | null;
    if (input && !this.multiple) {
      this.query = '';
      input.value = this.selected.length > 0 ? this.labelFor(this.selected[0]) : '';
    }
  };

  private get isInvalid(): boolean {
    return this.invalid || (this.host.hasAttribute('data-touched') && this.selected.length === 0 && this.required);
  }

  private get describedBy(): string | undefined {
    if (this.isInvalid && this.errorMessage) {
      return this.errorId;
    }
    return this.hint ? this.hintId : undefined;
  }

  /** The option id for `aria-activedescendant`. */
  private optionId(index: number): string {
    return `${this.inputId}-option-${index}`;
  }

  render() {
    const options = this.choosable;
    const active = this.activeIndex >= 0 && this.activeIndex < options.length ? options[this.activeIndex] : undefined;
    const chosen = this.selected;
    const showError = this.isInvalid && this.errorMessage;

    return (
      <Host>
        {this.label && (
          <label class="label" htmlFor={this.inputId}>
            {this.label}
          </label>
        )}
        {this.multiple && chosen.length > 0 && (
          <ul class="chips" aria-label="Selected values">
            {chosen.map(entry => (
              <li class="chip" key={entry}>
                <span class="chip__label">{this.labelFor(entry)}</span>
                <button type="button" class="chip__remove" aria-label={`Remove ${this.labelFor(entry)}`} onClick={() => this.remove(entry)}>
                  <span aria-hidden="true">×</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <div class="field">
          <input
            id={this.label && !this.multiple ? this.inputId : undefined}
            class={{ 'input': true, 'input--invalid': this.isInvalid }}
            type="text"
            role="combobox"
            autocomplete="off"
            aria-expanded={this.expanded ? 'true' : 'false'}
            aria-controls={this.listId}
            aria-autocomplete="list"
            aria-activedescendant={active ? this.optionId(this.activeIndex) : undefined}
            aria-invalid={this.isInvalid ? 'true' : undefined}
            aria-describedby={this.describedBy}
            name={this.name}
            disabled={this.disabled || this.formDisabled}
            required={this.required}
            placeholder={chosen.length === 0 ? this.placeholder : undefined}
            value={this.multiple ? this.query : this.query || (chosen[0] !== undefined ? this.labelFor(chosen[0]) : '')}
            onInput={this.handleInput}
            onKeyDown={this.handleKeyDown}
            onFocus={this.handleFocus}
            onBlur={this.handleBlur}
          />
          <ul class="listbox" id={this.listId} role="listbox" aria-multiselectable={this.multiple ? 'true' : undefined} hidden={!this.expanded}>
            {options.length === 0 && (
              <li class="listbox__empty" role="presentation">
                No results
              </li>
            )}
            {options.map((option, index) => (
              <li
                class={{
                  'listbox__option': true,
                  'listbox__option--active': index === this.activeIndex,
                  'listbox__option--disabled': option.disabled === true,
                }}
                id={this.optionId(index)}
                key={option.value}
                role="option"
                aria-selected={this.multiple ? 'false' : chosen[0] === option.value ? 'true' : 'false'}
                aria-disabled={option.disabled ? 'true' : undefined}
                // Pointer-down commits before the input's blur closes the list.
                onMouseDown={event => {
                  event.preventDefault();
                  if (!option.disabled) {
                    this.commit(option.value);
                  }
                }}
              >
                {option.label}
              </li>
            ))}
          </ul>
        </div>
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
