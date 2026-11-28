import { describe, it, expect, beforeEach, vi } from 'vitest';
import '/dist/components/ch-button.js';
import '/dist/components/ch-copy-button.js';

/**
 * mock-doc does not project a <slot> that is itself assigned to another
 * component's slot, so the inner ch-button renders empty there. These specs
 * run against the real dist build to verify the forwarded content, the
 * disabled state and the copied feedback actually reach the native button.
 */

const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))));

async function mount(attrs = '', content = 'Copiar') {
  await customElements.whenDefined('ch-copy-button');
  const host = document.createElement('div');
  host.innerHTML = `<ch-copy-button value="secreto" ${attrs}>${content}</ch-copy-button>`;
  document.body.append(host);
  await settle();
  const element = host.querySelector('ch-copy-button') as HTMLElement;
  const button = element.shadowRoot!.querySelector('ch-button')!.shadowRoot!.querySelector('button') as HTMLButtonElement;
  return { host, element, button };
}

// textContent does not cross shadow boundaries, so read what the default
// slot actually renders, flattening through the forwarded inner slot.
function renderedText(button: HTMLButtonElement) {
  const slot = button.querySelector('slot:not([name])') as HTMLSlotElement;
  return slot
    .assignedNodes({ flatten: true })
    .map(node => node.textContent)
    .join('');
}

describe('ch-copy-button (browser)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('projects the slot content into the inner button', async () => {
    const { button } = await mount();

    expect(renderedText(button)).toContain('Copiar');
  });

  it('is disabled without a value', async () => {
    const host = document.createElement('div');
    host.innerHTML = '<ch-copy-button value="">Copiar</ch-copy-button>';
    document.body.append(host);
    await settle();
    const element = host.querySelector('ch-copy-button') as HTMLElement;
    const button = element.shadowRoot!.querySelector('ch-button')!.shadowRoot!.querySelector('button') as HTMLButtonElement;

    expect(button.disabled).toBe(true);
  });

  it('shows the copied label after a successful copy', async () => {
    const original = navigator.clipboard;
    Object.defineProperty(globalThis.navigator, 'clipboard', {
      value: { writeText: () => Promise.resolve() },
      configurable: true,
    });
    try {
      const { element, button } = await mount('copied-label="¡Copiado!" copied-duration="60000"');
      const spy = vi.fn();
      element.addEventListener('chCopy', spy);

      button.click();
      await settle();

      expect(spy).toHaveBeenCalledTimes(1);
      expect(renderedText(button)).toContain('¡Copiado!');
    } finally {
      Object.defineProperty(globalThis.navigator, 'clipboard', { value: original, configurable: true });
    }
  });
});
