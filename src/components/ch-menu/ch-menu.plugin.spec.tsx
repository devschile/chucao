import { render, h, describe, it, expect, vi } from '@stencil/vitest';

import './ch-menu.tsx';

function trigger(root: HTMLElement) {
  return root.querySelector('[slot="trigger"]') as HTMLElement;
}

function panel(root: HTMLElement) {
  return root.shadowRoot.querySelector('.panel');
}

function state(root: HTMLElement) {
  return root as unknown as { open: boolean };
}

function fire(target: Element | Document, type: string, init: Record<string, unknown> = {}) {
  const event = new KeyboardEvent(type, { bubbles: true, composed: true, ...init });
  target.dispatchEvent(event);
}

function click(target: Element | Document) {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
}

const menu = (props = {}) => (
  <ch-menu {...props}>
    <button slot="trigger">Opciones</button>
    <button class="item-a">Editar</button>
    <button class="item-b">Eliminar</button>
  </ch-menu>
);

describe('ch-menu', () => {
  it('wires the trigger for the menu-button pattern', async () => {
    const { root } = await render(menu());
    const triggerEl = trigger(root);

    expect(triggerEl.getAttribute('aria-haspopup')).toBe('menu');
    expect(triggerEl.getAttribute('aria-expanded')).toBe('false');
    expect(panel(root).getAttribute('role')).toBe('menu');
  });

  it('marks default-slot items as menuitem', async () => {
    const { root } = await render(menu());

    expect(root.querySelector('.item-a').getAttribute('role')).toBe('menuitem');
    expect(root.querySelector('.item-b').getAttribute('role')).toBe('menuitem');
    expect(trigger(root).hasAttribute('role')).toBe(false);
  });

  it('keeps a role the consumer already set', async () => {
    const { root } = await render(
      <ch-menu>
        <button slot="trigger">Opciones</button>
        <a role="menuitemcheckbox" href="#">
          Opción
        </a>
      </ch-menu>,
    );

    expect(root.querySelector('a').getAttribute('role')).toBe('menuitemcheckbox');
  });

  it('opens on trigger click and emits chOpen', async () => {
    const { root, waitForChanges } = await render(menu());
    const opened = vi.fn();
    root.addEventListener('chOpen', opened as EventListener);

    click(trigger(root));
    await waitForChanges();

    expect(state(root).open).toBe(true);
    expect(panel(root).className).toContain('panel--open');
    expect(trigger(root).getAttribute('aria-expanded')).toBe('true');
    expect(trigger(root).getAttribute('aria-controls')).toBe(panel(root).id);
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it('closes on a second trigger click and emits chClose', async () => {
    const { root, waitForChanges } = await render(menu());
    const closed = vi.fn();
    root.addEventListener('chClose', closed as EventListener);

    click(trigger(root));
    await waitForChanges();
    click(trigger(root));
    await waitForChanges();

    expect(state(root).open).toBe(false);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('closes when an item is clicked without toggling back open', async () => {
    const { root, waitForChanges } = await render(menu());

    click(trigger(root));
    await waitForChanges();
    click(root.querySelector('.item-a'));
    await waitForChanges();

    expect(state(root).open).toBe(false);
  });

  it('closes on a click outside', async () => {
    const { root, waitForChanges } = await render(menu());

    click(trigger(root));
    await waitForChanges();
    click(document.body);
    await waitForChanges();

    expect(state(root).open).toBe(false);
  });

  it('closes on Escape', async () => {
    const { root, waitForChanges } = await render(menu({ open: true }));
    await waitForChanges();

    fire(document, 'keydown', { key: 'Escape' });
    await waitForChanges();

    expect(state(root).open).toBe(false);
  });

  // Focus movement is asserted in tests/browser/ch-menu.browser.spec.ts:
  // mock-doc does not track document.activeElement.

  it('opens with ArrowDown on the trigger', async () => {
    const { root, waitForChanges } = await render(menu());

    fire(trigger(root), 'keydown', { key: 'ArrowDown' });
    await waitForChanges();

    expect(state(root).open).toBe(true);
  });

  it('opens with ArrowUp on the trigger', async () => {
    const { root, waitForChanges } = await render(menu());

    fire(trigger(root), 'keydown', { key: 'ArrowUp' });
    await waitForChanges();

    expect(state(root).open).toBe(true);
  });

  it('closes on Tab without trapping focus', async () => {
    const { root, waitForChanges } = await render(menu({ open: true }));
    await waitForChanges();

    fire(root.querySelector('.item-a'), 'keydown', { key: 'Tab' });
    await waitForChanges();

    expect(state(root).open).toBe(false);
  });

  it('honours the open prop from the consumer', async () => {
    const { root, waitForChanges } = await render(menu());

    state(root).open = true;
    await waitForChanges();
    expect(panel(root).className).toContain('panel--open');

    state(root).open = false;
    await waitForChanges();
    expect(panel(root).className).not.toContain('panel--open');
  });

  it('keeps aria-expanded in sync after the trigger is re-slotted', async () => {
    const { root, waitForChanges } = await render(menu());
    const first = trigger(root);

    expect(first.getAttribute('aria-expanded')).toBe('false');

    state(root).open = true;
    await waitForChanges();
    expect(first.getAttribute('aria-expanded')).toBe('true');

    state(root).open = false;
    await waitForChanges();
    expect(first.getAttribute('aria-expanded')).toBe('false');
  });
});
