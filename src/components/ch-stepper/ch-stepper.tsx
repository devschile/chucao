import { Component, Event, type EventEmitter, Host, Prop, State, h } from '@stencil/core';

import { chIcons } from '../../utils/icons';

const NARROW_QUERY = '(max-width: 36rem)';

export interface ChStepperStep {
  id: string;
  label: string;
  description?: string;
}

export interface ChStepperClickDetail {
  id: string;
  index: number;
}

type ChStepperStatus = 'completed' | 'current' | 'pending';

/**
 * Multi-step progress indicator rendered as a semantic ordered list.
 *
 * Steps before `current` are marked completed with a check icon and can emit
 * `chStepClick` when clicked (unless `clickableCompleted` is `false`). The
 * active step carries `aria-current="step"` and stays non-interactive, as do
 * upcoming pending steps. Below `36rem`, a compact summary row and progress bar
 * replace the horizontal layout while keeping the `<ol>` accessible to screen
 * readers.
 */
@Component({
  tag: 'ch-stepper',
  styleUrl: 'ch-stepper.css',
  shadow: true,
})
export class ChStepper {
  private mediaQuery?: MediaQueryList;

  @State() private isNarrow = false;

  /** Ordered list of steps displayed in the stepper. */
  @Prop() steps: ChStepperStep[] = [];

  /** Active step identified by `id` string or zero-based index. */
  @Prop() current?: string | number;

  /** When `true`, completed steps render as native buttons that emit `chStepClick`. */
  @Prop() clickableCompleted = true;

  /** Accessible name applied to the `<ol>` element. */
  @Prop() label = 'Pasos';

  /**
   * Compact mobile counter template. Replaces `{current}` with the 1-based step
   * number and `{total}` with the step count.
   */
  @Prop() stepTemplate = 'Paso {current} de {total}';

  /** Emitted when a user activates a completed step while `clickableCompleted` is enabled. */
  @Event() chStepClick: EventEmitter<ChStepperClickDetail>;

  connectedCallback(): void {
    this.teardownMediaQuery();
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    this.mediaQuery = window.matchMedia(NARROW_QUERY);
    this.isNarrow = this.mediaQuery.matches;
    if (typeof this.mediaQuery.addEventListener === 'function') {
      this.mediaQuery.addEventListener('change', this.handleMediaChange);
    }
  }

  disconnectedCallback(): void {
    this.teardownMediaQuery();
  }

  private teardownMediaQuery(): void {
    if (this.mediaQuery && typeof this.mediaQuery.removeEventListener === 'function') {
      this.mediaQuery.removeEventListener('change', this.handleMediaChange);
    }
    this.mediaQuery = undefined;
  }

  private handleMediaChange = (event: MediaQueryListEvent): void => {
    this.isNarrow = event.matches;
  };

  private get safeSteps(): ChStepperStep[] {
    return Array.isArray(this.steps) ? this.steps : [];
  }

  private get currentIndex(): number {
    const steps = this.safeSteps;
    if (steps.length === 0) {
      return -1;
    }
    if (typeof this.current === 'number') {
      if (!Number.isFinite(this.current)) {
        return 0;
      }
      return Math.max(0, Math.min(steps.length - 1, Math.trunc(this.current)));
    }
    if (typeof this.current === 'string') {
      const byId = steps.findIndex(step => step.id === this.current);
      if (byId !== -1) {
        return byId;
      }
      if (/^\d+$/.test(this.current)) {
        return Math.max(0, Math.min(steps.length - 1, Number(this.current)));
      }
      return 0;
    }
    return 0;
  }

  private get summaryText(): string {
    return this.stepTemplate.replaceAll('{current}', String(this.currentIndex + 1)).replaceAll('{total}', String(this.safeSteps.length));
  }

  private handleStepClick(step: ChStepperStep, index: number): void {
    if (index < this.currentIndex && this.clickableCompleted) {
      this.chStepClick.emit({ id: step.id, index });
    }
  }

  private renderIndicator(status: ChStepperStatus, index: number) {
    return (
      <span class="step-indicator" aria-hidden="true">
        {status === 'completed' ? (
          <svg
            class="step-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            {chIcons.check.map(shape => h(shape.tag, shape.attrs))}
          </svg>
        ) : (
          <span class="step-number">{index + 1}</span>
        )}
      </span>
    );
  }

  private statusFor(index: number, activeIndex: number): ChStepperStatus {
    if (index < activeIndex) {
      return 'completed';
    }
    if (index === activeIndex) {
      return 'current';
    }
    return 'pending';
  }

  render() {
    const steps = this.safeSteps;
    const activeIndex = this.currentIndex;
    const activeStep = steps[activeIndex];
    const progressPercent = steps.length > 0 ? Math.round(((activeIndex + 1) / steps.length) * 100) : 0;

    return (
      <Host>
        {activeStep && (
          <div class="summary">
            <div class="summary-header" aria-live="polite">
              <p class="summary-counter">{this.summaryText}</p>
              <span class="summary-label">{activeStep.label}</span>
            </div>
            {activeStep.description && <p class="summary-description">{activeStep.description}</p>}
            <div class="progress-track" aria-hidden="true">
              <div class="progress-fill" style={{ width: `${progressPercent}%` }}></div>
            </div>
          </div>
        )}
        <ol class="stepper" aria-label={this.label}>
          {steps.map((step, index) => {
            const status = this.statusFor(index, activeIndex);
            const isInteractive = status === 'completed' && this.clickableCompleted;
            const body = [
              this.renderIndicator(status, index),
              <span class="step-text">
                <span class="step-label">{step.label}</span>
                {step.description && <span class="step-description">{step.description}</span>}
              </span>,
            ];

            return (
              <li
                key={`${step.id}-${index}`}
                class={{
                  step: true,
                  [`step--${status}`]: true,
                }}
                aria-current={status === 'current' ? 'step' : undefined}
              >
                {isInteractive ? (
                  <button type="button" class="step-trigger" tabIndex={this.isNarrow ? -1 : undefined} onClick={() => this.handleStepClick(step, index)}>
                    {body}
                  </button>
                ) : (
                  <div class="step-content">{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      </Host>
    );
  }
}
