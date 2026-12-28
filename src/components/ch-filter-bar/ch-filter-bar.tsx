import { Component, Element, Event, type EventEmitter, Host, Prop, State, Watch, h } from '@stencil/core';

import { chIcons } from '../../utils/icons';

let filterBarIds = 0;

const OVERFLOW_FALLBACK_MS = 260;

/**
 * Filter toolbar combining primary controls, an optional collapsible row of
 * secondary filters, a polite live summary for active/result counts, extra
 * action slots, and a reset button.
 *
 * The advanced row animates with CSS `grid-template-rows` and keeps
 * `overflow: hidden` only while collapsed or transitioning. Once expanded it
 * resets to `overflow: visible` so dropdowns inside slotted controls such as
 * `ch-select` or `ch-combobox` are never clipped.
 *
 * @slot - Default slot for primary filter controls.
 * @slot advanced - Secondary filter controls shown when expanded.
 * @slot actions - Extra action buttons such as apply or save.
 */
@Component({
  tag: 'ch-filter-bar',
  styleUrl: 'ch-filter-bar.css',
  shadow: true,
})
export class ChFilterBar {
  @Element() private el: HTMLElement;

  private readonly advancedId = `ch-filter-bar-advanced-${++filterBarIds}`;

  private advancedEl?: HTMLElement;

  private overflowTimer?: ReturnType<typeof setTimeout>;

  /** Whether the collapsible advanced filters row is open. */
  @Prop({ mutable: true, reflect: true }) advancedOpen = false;

  /** Number of currently active filters. Controls the active pill and reset button. */
  @Prop() activeCount = 0;

  /** Optional total number of matching results announced in the polite status region. */
  @Prop() resultCount?: number;

  /** Label for the reset button. */
  @Prop() resetLabel = 'Limpiar filtros';

  /** Label for the toggle button that reveals or hides the advanced filters row. */
  @Prop() advancedLabel = 'Más filtros';

  /** Template used to format `resultCount`; `{n}` is replaced with the numeric count. */
  @Prop() resultsTemplate = '{n} resultados';

  /** Emitted when the user activates the reset button while at least one filter is active. */
  @Event() chReset: EventEmitter<void>;

  /** Emitted when the user toggles the advanced filters row, with the new open state. */
  @Event() chToggleAdvanced: EventEmitter<boolean>;

  @State() private hasAdvanced = false;

  @State() private hasActions = false;

  @State() private advancedOverflowVisible = false;

  connectedCallback() {
    if (this.advancedEl) {
      this.attachTransitionListener();
    }
  }

  componentWillLoad() {
    this.updateSlotState();
    if (this.advancedOpen) {
      this.advancedOverflowVisible = true;
    }
  }

  componentDidLoad() {
    this.updateSlotState();
    if (this.advancedOpen) {
      this.advancedOverflowVisible = true;
    }
    this.attachTransitionListener();
  }

  disconnectedCallback() {
    this.detachTransitionListener();
    this.clearOverflowTimer();
  }

  @Watch('advancedOpen')
  handleAdvancedOpenChange(open: boolean) {
    this.clearOverflowTimer();
    if (!open) {
      this.advancedOverflowVisible = false;
      return;
    }
    if (this.prefersReducedMotion()) {
      this.advancedOverflowVisible = true;
      return;
    }
    this.advancedOverflowVisible = false;
    this.overflowTimer = setTimeout(() => {
      this.overflowTimer = undefined;
      if (this.advancedOpen) {
        this.advancedOverflowVisible = true;
      }
    }, OVERFLOW_FALLBACK_MS);
  }

  private attachTransitionListener() {
    this.detachTransitionListener();
    this.advancedEl?.addEventListener('transitionend', this.handleAdvancedTransitionEnd);
  }

  private detachTransitionListener() {
    this.advancedEl?.removeEventListener('transitionend', this.handleAdvancedTransitionEnd);
  }

  private updateSlotState = () => {
    const children = Array.from(this.el.children);
    this.hasAdvanced = children.some(child => child.getAttribute('slot') === 'advanced');
    this.hasActions = children.some(child => child.getAttribute('slot') === 'actions');
  };

  private prefersReducedMotion(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private clearOverflowTimer() {
    if (this.overflowTimer !== undefined) {
      clearTimeout(this.overflowTimer);
      this.overflowTimer = undefined;
    }
  }

  private handleAdvancedTransitionEnd = (event: Event) => {
    const transitionEvent = event as TransitionEvent;
    if (transitionEvent.target !== this.advancedEl || transitionEvent.propertyName !== 'grid-template-rows') {
      return;
    }
    this.clearOverflowTimer();
    if (this.advancedOpen) {
      this.advancedOverflowVisible = true;
    }
  };

  private handleToggleAdvanced = () => {
    this.advancedOpen = !this.advancedOpen;
    this.chToggleAdvanced.emit(this.advancedOpen);
  };

  private handleReset = () => {
    if (this.activeCount <= 0) {
      return;
    }
    this.chReset.emit();
  };

  render() {
    const showAdvancedToggle = this.hasAdvanced || this.advancedOpen;
    const hasResults = typeof this.resultCount === 'number' && !Number.isNaN(this.resultCount);
    const activeLabel = this.activeCount === 1 ? '1 activo' : `${this.activeCount} activos`;
    const resultLabel = hasResults ? this.resultsTemplate.replace('{n}', String(this.resultCount)) : undefined;

    return (
      <Host>
        <div class="filter-bar">
          <div class="primary">
            <div class="primary-controls">
              <slot></slot>
            </div>
            <div class="meta">
              <div class="status" role="status" aria-live="polite" aria-atomic="true">
                {this.activeCount > 0 && <span class="active-pill">{activeLabel}</span>}
                {resultLabel && <span class="result-count">{resultLabel}</span>}
              </div>
              {showAdvancedToggle && (
                <button
                  type="button"
                  class={{ 'toggle': true, 'toggle--open': this.advancedOpen }}
                  aria-expanded={String(this.advancedOpen)}
                  aria-controls={this.advancedId}
                  onClick={this.handleToggleAdvanced}
                >
                  <span>{this.advancedLabel}</span>
                  <svg
                    class="chevron"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    {chIcons.chevronDown.map(shape => h(shape.tag, shape.attrs))}
                  </svg>
                </button>
              )}
              <div class={{ 'actions': true, 'actions--empty': !this.hasActions }}>
                <slot name="actions" onSlotchange={this.updateSlotState}></slot>
              </div>
              <button type="button" class="reset" disabled={this.activeCount <= 0} onClick={this.handleReset}>
                {this.resetLabel}
              </button>
            </div>
          </div>
          <div
            ref={el => (this.advancedEl = el)}
            id={this.advancedId}
            class={{ 'advanced': true, 'advanced--open': this.advancedOpen }}
            aria-hidden={this.advancedOpen ? undefined : 'true'}
          >
            <div class={{ 'advanced-inner': true, 'advanced-inner--overflow-visible': this.advancedOverflowVisible }}>
              <div class="advanced-content">
                <slot name="advanced" onSlotchange={this.updateSlotState}></slot>
              </div>
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
