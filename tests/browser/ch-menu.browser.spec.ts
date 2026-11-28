import { describe, it, expect, beforeEach } from 'vitest';
import { userEvent } from 'vitest/browser';
import '/dist/components/ch-menu.js';

/**
 * Focus movement and geometry only exist in a real browser: mock-doc does
 * not track document.activeElement and reports every box as 0x0.
 */
function mount(placement = '') {
  const host = document.createElement('div');
  host.innerHTML = `
    <ch-menu ${placement}>
      <button slot="trigger">Opciones</button>
      <button class="item-a">Editar</button>
      <button class="item-b">Eliminar</button>
    </ch-menu>
  `;
  document.body.append(host);
  const element = host.querySelector('ch-menu') as HTMLElement & { open: boolean };
  const trigger = host.querySelector('[slot="trigger"]') as HTMLElement;
  const items = () => Array.from(host.querySelectorAll('button:not([slot])')) as HTMLElement[];
  const panel = () => element.shadowRoot!.querySelector('.panel') as HTMLElement;
  return { host, element, trigger, items, panel };
}

function settle() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

/**
 * Opening goes through Stencil's async render flush and then a rAF before
 * the panel is visible and focusable, so two frames are not enough.
 */
function settleOpen() {
  return settle().then(() => new Promise(resolve => setTimeout(resolve, 50)));
}

describe('ch-menu', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('opens on trigger click and wires the menu-button ARIA', async () => {
    const { element, trigger, panel } = mount();
    await settle();

    await userEvent.click(trigger);
    await settleOpen();

    expect(element.open).toBe(true);
    expect(panel().className).toContain('panel--open');
    expect(trigger.getAttribute('aria-haspopup')).toBe('menu');
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(panel().id);
    expect(panel().getAttribute('role')).toBe('menu');
    expect(panel().contains(document.activeElement)).toBe(false);
    expect(document.activeElement).toBe(element.querySelector('.item-a'));
  });

  it('moves focus with the arrow keys and jumps with Home/End', async () => {
    const { trigger, items } = mount();
    await settle();

    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    await settleOpen();
    expect(document.activeElement).toBe(items()[0]);

    await userEvent.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(items()[1]);

    await userEvent.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(items()[0]);

    await userEvent.keyboard('{End}');
    expect(document.activeElement).toBe(items()[1]);

    await userEvent.keyboard('{Home}');
    expect(document.activeElement).toBe(items()[0]);
  });

  it('opens with ArrowUp focused on the last item', async () => {
    const { trigger, items } = mount();
    await settle();

    trigger.focus();
    await userEvent.keyboard('{ArrowUp}');
    await settleOpen();

    expect(document.activeElement).toBe(items()[1]);
  });

  it('closes on Escape and returns focus to the trigger', async () => {
    const { element, trigger, items } = mount();
    await settle();

    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    await settleOpen();
    items()[0].focus();

    await userEvent.keyboard('{Escape}');
    await settle();

    expect(element.open).toBe(false);
    expect(document.activeElement).toBe(trigger);
  });

  it('closes on Tab without trapping focus', async () => {
    const { element, items } = mount();
    await settle();

    element.open = true;
    await settleOpen();
    items()[0].focus();

    await userEvent.keyboard('{Tab}');
    await settle();

    expect(element.open).toBe(false);
  });

  it('positions the panel next to the trigger and flips when needed', async () => {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;top:4px;left:4px;';
    host.innerHTML = `
      <ch-menu placement="top-start">
        <button slot="trigger">Opciones</button>
        <button>Editar</button>
        <button>Eliminar</button>
      </ch-menu>
    `;
    document.body.append(host);
    const element = host.querySelector('ch-menu') as HTMLElement & { open: boolean };
    const trigger = host.querySelector('[slot="trigger"]') as HTMLElement;
    const panel = () => element.shadowRoot!.querySelector('.panel') as HTMLElement;
    await settle();

    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    await settleOpen();

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel().getBoundingClientRect();
    expect(panel().className).toContain('panel--positioned');
    // Not enough room above: the panel flips below the trigger.
    expect(panelRect.top).toBeGreaterThanOrEqual(triggerRect.bottom - 1);
    expect(panelRect.left).toBeLessThanOrEqual(triggerRect.left + 1);
  });
});
