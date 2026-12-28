import { Component, Element, Host, Prop, State, Watch, h } from '@stencil/core';

let formSectionIds = 0;

const NATIVE_CONTROL_TAGS = new Set(['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON', 'FIELDSET']);

interface FormAssociatedLike extends HTMLElement {
  disabled?: boolean;
  formDisabledCallback?: (isDisabled: boolean) => void;
}

/**
 * Semantic group of form controls built on native `<fieldset>` and `<legend>`.
 *
 * Groups related fields under a visible legend and optional helper description
 * wired via `aria-describedby`. Setting `disabled` — or placing the section
 * inside an outer disabled `<fieldset>` — disables every light-DOM control
 * inside the section, including form-associated custom elements across the
 * Shadow DOM boundary, while preserving controls that were already individually
 * disabled.
 *
 * @slot - Form fields and layout wrappers rendered inside the section.
 * @slot actions - Optional footer row aligned to the inline end (e.g. submit or reset buttons).
 */
@Component({
  tag: 'ch-form-section',
  styleUrl: 'ch-form-section.css',
  shadow: true,
  formAssociated: true,
})
export class ChFormSection {
  private readonly descId = `ch-form-section-${++formSectionIds}-desc`;
  private readonly disabledBySection = new WeakSet<HTMLElement>();
  private readonly pendingTags = new Set<string>();
  private connected = true;
  private hasLoaded = false;

  @Element() private host!: HTMLElement;

  @State() private formDisabled = false;
  @State() private hasActions = false;

  /** Visible heading rendered as the native `<legend>` of the `<fieldset>`. */
  @Prop() legend!: string;

  /** Optional supporting copy rendered under the legend and linked via `aria-describedby`. */
  @Prop() description?: string;

  /** Disables the section and cascades disabled state to slotted native and form-associated controls. */
  @Prop({ reflect: true }) disabled = false;

  private get isDisabled(): boolean {
    return this.disabled || this.formDisabled;
  }

  connectedCallback(): void {
    this.connected = true;
    if (this.hasLoaded) {
      this.updateHasActions();
      this.syncDisabled();
    }
  }

  disconnectedCallback(): void {
    this.connected = false;
  }

  componentDidLoad(): void {
    this.connected = true;
    this.hasLoaded = true;
    this.updateHasActions();
    this.syncDisabled();
  }

  @Watch('disabled')
  protected handleDisabledChange(): void {
    this.syncDisabled();
  }

  /** Receives disabled state changes from an enclosing native `<fieldset>` or form ancestor. */
  formDisabledCallback(isDisabled: boolean): void {
    this.formDisabled = isDisabled;
    this.syncDisabled();
  }

  private handleSlotChange = (): void => {
    this.updateHasActions();
    this.syncDisabled();
  };

  private updateHasActions(): void {
    const slot = this.host?.shadowRoot?.querySelector('slot[name="actions"]') as HTMLSlotElement | null;
    if (slot && typeof slot.assignedElements === 'function') {
      this.hasActions = slot.assignedElements({ flatten: true }).length > 0;
      return;
    }
    this.hasActions = Boolean(this.host?.querySelector?.('[slot="actions"]'));
  }

  private isIndividuallyDisabled(element: FormAssociatedLike): boolean {
    return element.hasAttribute('disabled') || Boolean(element.disabled);
  }

  private applyNativeControl(element: FormAssociatedLike, shouldDisable: boolean): void {
    if (shouldDisable) {
      if (!this.disabledBySection.has(element) && !this.isIndividuallyDisabled(element)) {
        element.disabled = true;
        this.disabledBySection.add(element);
      }
      return;
    }
    if (this.disabledBySection.has(element)) {
      element.disabled = false;
      this.disabledBySection.delete(element);
    }
  }

  private applyCustomElement(element: FormAssociatedLike, shouldDisable: boolean): void {
    if (typeof element.formDisabledCallback === 'function') {
      if (shouldDisable) {
        if (!this.disabledBySection.has(element) && !this.isIndividuallyDisabled(element)) {
          element.formDisabledCallback(true);
          this.disabledBySection.add(element);
        }
        return;
      }
      if (this.disabledBySection.has(element)) {
        element.formDisabledCallback(false);
        this.disabledBySection.delete(element);
      }
      return;
    }

    if (!shouldDisable || typeof customElements === 'undefined' || typeof customElements.get !== 'function' || typeof customElements.whenDefined !== 'function') {
      return;
    }

    const tag = element.tagName.toLowerCase();
    if (!customElements.get(tag) && !this.pendingTags.has(tag)) {
      this.pendingTags.add(tag);
      customElements.whenDefined(tag).then(() => {
        this.pendingTags.delete(tag);
        if (this.connected && this.isDisabled) {
          this.syncDisabled();
        }
      });
    }
  }

  private walkDescendants(parent: Element, shouldDisable: boolean): void {
    for (const child of Array.from(parent.children)) {
      const tagName = child.tagName;
      if (NATIVE_CONTROL_TAGS.has(tagName)) {
        this.applyNativeControl(child as FormAssociatedLike, shouldDisable);
        if (tagName === 'FIELDSET') {
          continue;
        }
      } else if (tagName.includes('-')) {
        this.applyCustomElement(child as FormAssociatedLike, shouldDisable);
        if (tagName === 'CH-FORM-SECTION') {
          continue;
        }
      }
      this.walkDescendants(child, shouldDisable);
    }
  }

  private syncDisabled(): void {
    if (typeof document === 'undefined' || !this.host) {
      return;
    }
    this.walkDescendants(this.host, this.isDisabled);
  }

  render() {
    return (
      <Host>
        <fieldset class="section" disabled={this.isDisabled} aria-describedby={this.description ? this.descId : undefined}>
          <legend class="legend">{this.legend}</legend>
          {this.description && (
            <p class="description" id={this.descId}>
              {this.description}
            </p>
          )}
          <div class="fields">
            <slot onSlotchange={this.handleSlotChange}></slot>
          </div>
          <div class={{ 'actions': true, 'actions--empty': !this.hasActions }}>
            <slot name="actions" onSlotchange={this.handleSlotChange}></slot>
          </div>
        </fieldset>
      </Host>
    );
  }
}
