import { render, h, describe, it, expect, vi, beforeEach, afterEach } from '@stencil/vitest';

import '../ch-button/ch-button';
import './ch-copy-button.tsx';

const settle = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function innerButton(root: HTMLElement) {
  return root.shadowRoot.querySelector('ch-button') as HTMLElement & { shadowRoot: ShadowRoot; variant?: string; size?: string; disabled?: boolean; label?: string };
}

// mock-doc does not project a <slot> that is itself assigned to another
// component's slot, so the inner ch-button renders empty here. The real
// projection is covered in tests/browser/ch-copy-button.browser.spec.ts;
// these specs dispatch chClick on the ch-button host directly.
function click(root: HTMLElement) {
  innerButton(root).dispatchEvent(new CustomEvent('chClick'));
}

describe('ch-copy-button', () => {
  const writeText = vi.fn();

  beforeEach(() => {
    writeText.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  afterEach(() => {
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: undefined, configurable: true });
  });

  it('renders on top of ch-button', async () => {
    const { root } = await render(<ch-copy-button value="abc">Copiar</ch-copy-button>);

    expect(innerButton(root)).not.toBeNull();
    expect(innerButton(root).variant).toBe('ghost');
  });

  it('forwards variant, size, disabled and label to the inner button', async () => {
    const { root } = await render(
      <ch-copy-button value="abc" variant="secondary" size="sm" label="Copiar clave">
        Copiar
      </ch-copy-button>,
    );
    const button = innerButton(root);

    expect(button.variant).toBe('secondary');
    expect(button.size).toBe('sm');
    expect(button.label).toBe('Copiar clave');
  });

  it('is disabled when there is no value to copy', async () => {
    const { root } = await render(<ch-copy-button value="">Copiar</ch-copy-button>);

    expect(innerButton(root).disabled).toBe(true);
  });

  it('writes the value, emits chCopy and shows the copied label', async () => {
    const { root, waitForChanges } = await render(
      <ch-copy-button value="secreto" copiedLabel="¡Copiado!" copiedDuration={50}>
        Copiar
      </ch-copy-button>,
    );
    const spy = vi.fn();
    root.addEventListener('chCopy', spy as EventListener);

    click(root);
    await waitForChanges();
    await settle(10);

    expect(writeText).toHaveBeenCalledWith('secreto');
    expect(spy).toHaveBeenCalledTimes(1);
    expect(root.shadowRoot.textContent).toContain('¡Copiado!');
  });

  it('reverts to the slot after copiedDuration', async () => {
    const { root, waitForChanges } = await render(
      <ch-copy-button value="secreto" copiedLabel="¡Copiado!" copiedDuration={30}>
        Copiar
      </ch-copy-button>,
    );

    click(root);
    await waitForChanges();
    await settle(80);
    await waitForChanges();

    expect(root.shadowRoot.textContent).not.toContain('¡Copiado!');
    expect(root.shadowRoot.querySelector('slot')).not.toBeNull();
  });

  it('emits chCopyError when the clipboard is unavailable', async () => {
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: undefined, configurable: true });
    const { root, waitForChanges } = await render(<ch-copy-button value="x">Copiar</ch-copy-button>);
    const copied = vi.fn();
    const failed = vi.fn();
    root.addEventListener('chCopy', copied as EventListener);
    root.addEventListener('chCopyError', failed as EventListener);

    click(root);
    await waitForChanges();
    await settle(10);

    expect(copied).not.toHaveBeenCalled();
    expect(failed).toHaveBeenCalledTimes(1);
  });

  it('emits chCopyError when the write rejects', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    const { root, waitForChanges } = await render(<ch-copy-button value="x">Copiar</ch-copy-button>);
    const copied = vi.fn();
    const failed = vi.fn();
    root.addEventListener('chCopy', copied as EventListener);
    root.addEventListener('chCopyError', failed as EventListener);

    click(root);
    await waitForChanges();
    await settle(10);

    expect(copied).not.toHaveBeenCalled();
    expect(failed).toHaveBeenCalledTimes(1);
  });
});
