import { render, h, describe, it, expect } from '@stencil/vitest';
import { vi } from 'vitest';

import './ch-toast.tsx';

const settle = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

describe('ch-toast', () => {
  it('renders the message with a status role by default', async () => {
    const { root } = await render(<ch-toast>Guardado</ch-toast>);
    const toast = root.shadowRoot.querySelector('.toast');

    expect(toast.getAttribute('role')).toBe('status');
    expect(toast.className).toContain('toast--default');
  });

  it('uses role="alert" for the warning variant', async () => {
    const { root } = await render(<ch-toast variant="warning">Error</ch-toast>);

    expect(root.shadowRoot.querySelector('.toast').getAttribute('role')).toBe('alert');
    expect(root.shadowRoot.querySelector('.toast').className).toContain('toast--warning');
  });

  it('renders the variant icon', async () => {
    const { root } = await render(<ch-toast variant="positive">Listo</ch-toast>);

    expect(root.shadowRoot.querySelector('.toast-icon')).not.toBeNull();
  });

  it('shows the dismiss button by default and hides it when not dismissible', async () => {
    const { root } = await render(<ch-toast dismissible={false}>Persistente</ch-toast>);

    expect(root.shadowRoot.querySelector('.toast-dismiss')).toBeNull();
  });

  it('emits chDismiss and removes itself when the dismiss button is clicked', async () => {
    const { root } = await render(<ch-toast duration={0}>Aviso</ch-toast>);
    const spy = vi.fn();
    root.addEventListener('chDismiss', spy as EventListener);

    (root.shadowRoot.querySelector('.toast-dismiss') as HTMLButtonElement).click();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(root.isConnected).toBe(false);
  });

  it('dismisses itself after the duration elapses', async () => {
    const { root } = await render(<ch-toast duration={30}>Efímero</ch-toast>);
    const spy = vi.fn();
    root.addEventListener('chDismiss', spy as EventListener);

    await settle(80);

    expect(spy).toHaveBeenCalledTimes(1);
    expect(root.isConnected).toBe(false);
  });

  it('keeps a warning toast until dismissed when no duration is set', async () => {
    const { root } = await render(<ch-toast variant="warning">Error</ch-toast>);

    await settle(60);

    expect(root.isConnected).toBe(true);
  });

  it('keeps any variant sticky with duration="0"', async () => {
    const { root } = await render(
      <ch-toast variant="positive" duration={0}>
        Fijado
      </ch-toast>,
    );

    await settle(60);

    expect(root.isConnected).toBe(true);
  });

  it('pauses the timer while hovered and resumes on leave', async () => {
    const { root } = await render(<ch-toast duration={150}>Pausable</ch-toast>);

    await settle(50);
    root.dispatchEvent(new MouseEvent('mouseenter'));
    await settle(200);

    expect(root.isConnected).toBe(true);

    root.dispatchEvent(new MouseEvent('mouseleave'));
    await settle(200);

    expect(root.isConnected).toBe(false);
  });

  it('pauses the timer while focused', async () => {
    const { root } = await render(<ch-toast duration={150}>Enfocable</ch-toast>);

    await settle(50);
    root.dispatchEvent(new FocusEvent('focusin'));
    await settle(200);

    expect(root.isConnected).toBe(true);

    root.dispatchEvent(new FocusEvent('focusout'));
    await settle(200);

    expect(root.isConnected).toBe(false);
  });
});
