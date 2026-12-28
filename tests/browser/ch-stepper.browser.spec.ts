import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-stepper.js';

interface Step {
  id: string;
  label: string;
  description?: string;
}

type StepperElement = HTMLElement & {
  steps: Step[];
  current?: string | number;
  clickableCompleted: boolean;
  label: string;
  stepTemplate: string;
};

const FIVE_STEPS: Step[] = [
  { id: 'cuenta', label: 'Cuenta', description: 'Datos iniciales' },
  { id: 'pago', label: 'Pago', description: 'Método de cobro' },
  { id: 'envio', label: 'Envío', description: 'Dirección' },
  { id: 'revision', label: 'Revisión', description: 'Confirmar datos' },
  { id: 'confirmacion', label: 'Confirmación', description: 'Pedido listo' },
];

async function mountStepper(options: { steps?: Step[]; current?: string | number; clickableCompleted?: boolean } = {}) {
  const stepper = document.createElement('ch-stepper') as StepperElement;
  stepper.steps = options.steps ?? FIVE_STEPS;
  stepper.current = options.current ?? 'pago';
  if (options.clickableCompleted !== undefined) {
    stepper.clickableCompleted = options.clickableCompleted;
  }
  document.body.append(stepper);

  await vi.waitFor(() => {
    expect(stepper.shadowRoot?.querySelector('ol')).not.toBeNull();
  });

  return stepper;
}

describe('ch-stepper', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('marks completed, current, and pending states and emits chStepClick only for completed steps', async () => {
    const viewport = { width: innerWidth, height: innerHeight };
    await page.viewport(1024, 800);
    try {
      const stepper = await mountStepper({ current: 'pago' });
      const events: Array<{ id: string; index: number }> = [];
      stepper.addEventListener('chStepClick', event => {
        events.push((event as CustomEvent<{ id: string; index: number }>).detail);
      });

      const items = Array.from(stepper.shadowRoot?.querySelectorAll('li') ?? []);
      expect(items).toHaveLength(5);

      const completedButton = items[0].querySelector('button[type="button"]') as HTMLButtonElement;
      expect(items[0].classList.contains('step--completed')).toBe(true);
      expect(items[0].querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
      expect(completedButton).not.toBeNull();

      expect(items[1].classList.contains('step--current')).toBe(true);
      expect(items[1].getAttribute('aria-current')).toBe('step');
      expect(items[1].querySelector('button')).toBeNull();

      for (const pending of items.slice(2)) {
        expect(pending.classList.contains('step--pending')).toBe(true);
        expect(pending.querySelector('button')).toBeNull();
      }

      const summary = stepper.shadowRoot?.querySelector('.summary') as HTMLElement;
      expect(getComputedStyle(summary).display).toBe('none');

      (items[1].querySelector('.step-content') as HTMLElement).click();
      (items[2].querySelector('.step-content') as HTMLElement).click();
      expect(events).toEqual([]);

      completedButton.click();
      expect(events).toEqual([{ id: 'cuenta', index: 0 }]);
    } finally {
      await page.viewport(viewport.width, viewport.height);
    }
  });

  it('renders completed steps without buttons when clickableCompleted is false', async () => {
    const stepper = await mountStepper({ current: 2, clickableCompleted: false });
    const events: unknown[] = [];
    stepper.addEventListener('chStepClick', event => events.push(event));

    const items = Array.from(stepper.shadowRoot?.querySelectorAll('li') ?? []);
    expect(stepper.shadowRoot?.querySelectorAll('button')).toHaveLength(0);
    expect(stepper.shadowRoot?.querySelectorAll('.step--completed')).toHaveLength(2);
    expect(items[2].getAttribute('aria-current')).toBe('step');

    const content = stepper.shadowRoot?.querySelector('.step--completed .step-content') as HTMLElement | null;
    expect(content).not.toBeNull();
    content?.click();
    expect(events).toHaveLength(0);
  });

  it('shows the compact summary with zero horizontal overflow at 390px while keeping the list accessible', async () => {
    const viewport = { width: innerWidth, height: innerHeight };
    await page.viewport(390, 800);
    try {
      const stepper = await mountStepper({ current: 'pago' });
      const summary = stepper.shadowRoot?.querySelector('.summary') as HTMLElement;
      const list = stepper.shadowRoot?.querySelector('ol') as HTMLOListElement;

      expect(getComputedStyle(summary).display).not.toBe('none');
      expect(summary.textContent).toContain('Paso 2 de 5');
      expect(summary.textContent).toContain('Pago');
      expect(getComputedStyle(list).display).not.toBe('none');
      expect(list.getAttribute('aria-label')).toBe('Pasos');
      expect(list.querySelector('li[aria-current="step"]')).not.toBeNull();
      await vi.waitFor(() => {
        const buttons = Array.from(list.querySelectorAll('button'));
        expect(buttons.length).toBeGreaterThan(0);
        expect(buttons.every(button => button.tabIndex === -1)).toBe(true);
      });
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth);

      await page.viewport(1024, 800);
      await vi.waitFor(() => {
        const buttons = Array.from(list.querySelectorAll('button'));
        expect(buttons.every(button => button.tabIndex === 0)).toBe(true);
      });
    } finally {
      await page.viewport(viewport.width, viewport.height);
    }
  });
});
