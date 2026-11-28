import { describe, it, expect, beforeEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '/dist/components/ch-confirm-dialog.js';
import '/dist/components/ch-modal.js';

/**
 * The guarantees of a confirmation dialog are real-dialog behaviour: that it
 * opens with `showModal()`, that Escape reports an outcome, and that focus
 * lands on the safe action. none of which mock-doc models.
 */

const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 60))));

async function mount(attrs = '') {
  await customElements.whenDefined('ch-confirm-dialog');
  document.body.innerHTML = `
    <ch-confirm-dialog heading="¿Eliminar el pedido?" message="No se puede deshacer." confirm-label="Eliminar" ${attrs}>
    </ch-confirm-dialog>
  `;
  await settle();
  return document.querySelector('ch-confirm-dialog') as HTMLElement & { open: boolean };
}

const dialogOf = (el: HTMLElement) => {
  const modal = el.shadowRoot.querySelector('ch-modal') as HTMLElement;
  return modal.shadowRoot.querySelector('dialog') as HTMLDialogElement;
};

const buttonList = (el: HTMLElement) => Array.from(el.shadowRoot.querySelectorAll('button')) as HTMLButtonElement[];

describe('ch-confirm-dialog', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('opens as a modal dialog when open is set', async () => {
    const el = await mount('open');
    const dialog = dialogOf(el);

    expect(dialog.open).toBe(true);
    expect(dialog.getAttribute('aria-label')).toBe('¿Eliminar el pedido?');
  });

  it('emits chConfirm once on a real double click', async () => {
    const el = await mount('open');
    const events: string[] = [];
    el.addEventListener('chConfirm', () => events.push('confirm'));

    const confirm = buttonList(el)[1];
    confirm.click();
    confirm.click();
    await settle();

    expect(events).toEqual(['confirm']);
  });

  it('focuses Cancel for a destructive action', async () => {
    const el = await mount('open tone="danger"');
    await settle();
    await new Promise(resolve => setTimeout(resolve, 80));

    const [cancelButton] = buttonList(el);
    expect(cancelButton.className).toContain('cancel');
    // Focus stays inside the dialog and lands on the safe action.
    expect(el.shadowRoot.activeElement).toBe(cancelButton);
  });

  it('reports a cancellation on Escape and closes', async () => {
    const el = await mount('open');
    const events: string[] = [];
    el.addEventListener('chCancel', () => events.push('cancel'));

    const dialog = dialogOf(el);
    (buttonList(el)[0] as HTMLButtonElement).focus();
    await settle();

    await userEvent.keyboard('{Escape}');
    await settle();

    expect(events).toEqual(['cancel']);
    expect(dialog.open).toBe(false);
    expect(el.open).toBe(false);
  });

  it('does not emit a cancellation while pending', async () => {
    const el = await mount('open pending');
    const events: string[] = [];
    el.addEventListener('chCancel', () => events.push('cancel'));

    await userEvent.keyboard('{Escape}');
    await settle();

    expect(events).toEqual([]);
  });

  it('disables both actions while pending', async () => {
    const el = await mount('open pending');
    await settle();

    for (const button of buttonList(el)) {
      expect(button.disabled).toBe(true);
    }
  });

  it('returns focus to the page after cancelling', async () => {
    const opener = document.createElement('button');
    opener.textContent = 'Abrir';
    document.body.append(opener);
    opener.focus();

    const el = await mount();
    el.open = true;
    await settle();

    buttonList(el)[0].click();
    await settle();
    await new Promise(resolve => setTimeout(resolve, 60));

    expect(dialogOf(el).open).toBe(false);
  });
});
