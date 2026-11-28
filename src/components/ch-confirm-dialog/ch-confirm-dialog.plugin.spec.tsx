import { render, h, describe, it, expect } from '@stencil/vitest';
import { vi } from 'vitest';

import './ch-confirm-dialog.tsx';

const buttons = (root: HTMLElement & { shadowRoot: ShadowRoot }) => Array.from(root.shadowRoot.querySelectorAll('button'));

describe('ch-confirm-dialog', () => {
  it('renders the heading, message and both actions', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Eliminar el pedido?" message="No se puede deshacer." />);

    expect(root.shadowRoot.querySelector('.confirm__heading').textContent).toBe('¿Eliminar el pedido?');
    expect(root.shadowRoot.querySelector('.confirm__message').textContent).toBe('No se puede deshacer.');
    expect(buttons(root).length).toBe(2);
  });

  it('uses the supplied action labels', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Seguir?" confirmLabel="Sí" cancelLabel="No" />);

    const [cancel, confirm] = buttons(root);
    expect(cancel.textContent).toBe('No');
    expect(confirm.textContent).toBe('Sí');
  });

  it('emits chConfirm exactly once, even on a double click', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Seguir?" open />);
    const spy = vi.fn();
    root.addEventListener('chConfirm', spy as EventListener);

    const confirm = buttons(root)[1] as HTMLButtonElement;
    confirm.click();
    confirm.click();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('emits chCancel once when cancelled', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Seguir?" open />);
    const spy = vi.fn();
    root.addEventListener('chCancel', spy as EventListener);

    (buttons(root)[0] as HTMLButtonElement).click();

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('emits chCancel when the underlying modal closes without confirming', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Seguir?" open />);
    const cancelled = vi.fn();
    root.addEventListener('chCancel', cancelled as EventListener);

    const modal = root.shadowRoot.querySelector('ch-modal') as HTMLElement;
    modal.dispatchEvent(new CustomEvent('chClose'));

    expect(cancelled).toHaveBeenCalledTimes(1);
  });

  it('does not report a cancellation while pending', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Seguir?" open pending />);
    const cancelled = vi.fn();
    root.addEventListener('chCancel', cancelled as EventListener);

    const modal = root.shadowRoot.querySelector('ch-modal') as HTMLElement;
    modal.dispatchEvent(new CustomEvent('chClose'));

    expect(cancelled).not.toHaveBeenCalled();
  });

  it('ignores confirmation while pending', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Seguir?" open pending />);
    const spy = vi.fn();
    root.addEventListener('chConfirm', spy as EventListener);

    buttons(root)[1].click();

    expect(spy).not.toHaveBeenCalled();
  });

  it('marks the destructive action with more than colour', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Eliminar?" tone="danger" />);

    const confirm = buttons(root)[1] as HTMLButtonElement;
    expect(confirm.className).toContain('confirm__button--danger');
  });

  it('renders the content inside a ch-modal', async () => {
    const { root } = await render(<ch-confirm-dialog heading="¿Seguir?" open />);

    // The open state itself is a real-<dialog> concern covered in the browser
    // project; mock-doc has no dialog implementation and no `<ch-modal>` upgrade.
    const modal = root.shadowRoot.querySelector('ch-modal');
    expect(modal).not.toBeNull();
    expect(modal.getAttribute('label')).toBe('¿Seguir?');
  });
});
