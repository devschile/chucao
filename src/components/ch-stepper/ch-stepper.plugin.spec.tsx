import { render, h, describe, it, expect } from '@stencil/vitest';

import './ch-stepper.tsx';
import type { ChStepperStep } from './ch-stepper.tsx';

const STEPS: ChStepperStep[] = [
  { id: 'cuenta', label: 'Cuenta', description: 'Datos de acceso' },
  { id: 'pago', label: 'Pago', description: 'Método de cobro' },
  { id: 'envio', label: 'Envío' },
  { id: 'revision', label: 'Revisión' },
  { id: 'confirmacion', label: 'Confirmación' },
];

describe('ch-stepper', () => {
  it('renders an ordered list with aria-label and step states', async () => {
    const { root } = await render(<ch-stepper steps={STEPS} current="pago" label="Checkout" />);

    const list = root.shadowRoot?.querySelector('ol');
    const items = Array.from(root.shadowRoot?.querySelectorAll('li') ?? []);

    expect(list?.getAttribute('aria-label')).toBe('Checkout');
    expect(items).toHaveLength(5);
    expect(items[0].classList.contains('step--completed')).toBe(true);
    expect(items[0].querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(items[0].querySelector('button[type="button"]')).not.toBeNull();

    expect(items[1].classList.contains('step--current')).toBe(true);
    expect(items[1].getAttribute('aria-current')).toBe('step');
    expect(items[1].querySelector('button')).toBeNull();
    expect(items[1].querySelector('.step-number')?.textContent).toBe('2');

    expect(items[2].classList.contains('step--pending')).toBe(true);
    expect(items[2].hasAttribute('aria-current')).toBe(false);
    expect(items[2].querySelector('button')).toBeNull();
    expect(items[2].querySelector('.step-number')?.textContent).toBe('3');
  });

  it('renders the formatted mobile summary counter and current step details', async () => {
    const { root } = await render(<ch-stepper steps={STEPS} current="pago" stepTemplate="Step {current}/{total}" />);

    expect(root.shadowRoot?.querySelector('.summary-header')?.getAttribute('aria-live')).toBe('polite');
    expect(root.shadowRoot?.querySelector('.summary-counter')?.textContent).toBe('Step 2/5');
    expect(root.shadowRoot?.querySelector('.summary-label')?.textContent).toBe('Pago');
    expect(root.shadowRoot?.querySelector('.summary-description')?.textContent).toBe('Método de cobro');
  });

  it('resolves numeric, numeric-string, clamped, and unknown current values', async () => {
    const { root: byNumber } = await render(<ch-stepper steps={STEPS} current={2} />);
    expect(byNumber.shadowRoot?.querySelectorAll('li')[2].getAttribute('aria-current')).toBe('step');

    const { root: byNumericString } = await render(<ch-stepper steps={STEPS} current="3" />);
    expect(byNumericString.shadowRoot?.querySelectorAll('li')[3].getAttribute('aria-current')).toBe('step');

    const { root: clampedHigh } = await render(<ch-stepper steps={STEPS} current={99} />);
    expect(clampedHigh.shadowRoot?.querySelectorAll('li')[4].getAttribute('aria-current')).toBe('step');

    const { root: clampedLow } = await render(<ch-stepper steps={STEPS} current={-3} />);
    expect(clampedLow.shadowRoot?.querySelectorAll('li')[0].getAttribute('aria-current')).toBe('step');

    const { root: unknownId } = await render(<ch-stepper steps={STEPS} current="inexistente" />);
    expect(unknownId.shadowRoot?.querySelectorAll('li')[0].getAttribute('aria-current')).toBe('step');
  });

  it('emits chStepClick only for completed steps when clickableCompleted is true', async () => {
    const { root, spyOnEvent } = await render(<ch-stepper steps={STEPS} current={2} />);
    const spy = spyOnEvent('chStepClick');
    const buttons = Array.from(root.shadowRoot?.querySelectorAll('button') ?? []);

    expect(buttons).toHaveLength(2);
    buttons[1].click();

    expect(spy).toHaveReceivedEvent();
    expect(spy).toHaveReceivedEventDetail({ id: 'pago', index: 1 });
  });

  it('disables completed step buttons when clickableCompleted is false', async () => {
    const { root } = await render(<ch-stepper steps={STEPS} current={2} clickableCompleted={false} />);

    expect(root.shadowRoot?.querySelectorAll('button')).toHaveLength(0);
    expect(root.shadowRoot?.querySelectorAll('.step--completed .step-content')).toHaveLength(2);
  });

  it('handles an empty steps array without rendering a summary', async () => {
    const { root } = await render(<ch-stepper steps={[]} />);

    expect(root.shadowRoot?.querySelector('ol')?.children).toHaveLength(0);
    expect(root.shadowRoot?.querySelector('.summary')).toBeNull();
  });
});
