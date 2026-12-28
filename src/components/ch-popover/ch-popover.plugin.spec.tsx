import { render, h, describe, it, expect, vi, beforeEach, afterEach } from '@stencil/vitest';
import { Build } from '@stencil/core';

import './ch-popover.tsx';

function triggerOf(root: HTMLElement) {
  return root.querySelector('[slot="trigger"]') as HTMLElement;
}

function panelOf(root: HTMLElement) {
  return root.shadowRoot.querySelector('.panel') as HTMLElement;
}

function stateOf(root: HTMLElement) {
  return root as unknown as { open: boolean; placement: string; trigger: string };
}

function click(target: Element | Document) {
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true }));
}

function fireEvent(target: Element | Document, type: string, init: Record<string, unknown> = {}) {
  const event = new Event(type, { bubbles: true, composed: true });
  Object.assign(event, init);
  target.dispatchEvent(event);
}

function fireKey(target: Element | Document, key: string, init: Record<string, unknown> = {}) {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, composed: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}

const settle = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const popover = (props: Record<string, unknown> = {}) => (
  <ch-popover label="Acciones rápidas" {...props}>
    <button slot="trigger">Abrir</button>
    <div class="content">
      <button type="button" class="inside-btn">
        Guardar
      </button>
    </div>
  </ch-popover>
);

describe('ch-popover', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('wires trigger ARIA to the first light-DOM content element and marks the panel as a manual popover dialog', async () => {
    const { root } = await render(popover());
    const trigger = triggerOf(root);
    const panel = panelOf(root);
    const content = root.querySelector('.content') as HTMLElement;

    expect(content.id).not.toBe('');
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    expect(trigger.getAttribute('aria-controls')).toBe(content.id);
    expect(panel.getAttribute('role')).toBe('dialog');
    expect(panel.getAttribute('aria-label')).toBe('Acciones rápidas');
    expect(panel.getAttribute('aria-hidden')).toBe('true');
    expect(panel.getAttribute('popover')).toBe('manual');
  });

  it('preserves an existing id on the first light-DOM content element', async () => {
    const { root } = await render(
      <ch-popover label="Detalles">
        <button slot="trigger">Abrir</button>
        <div id="custom-popover-body">Contenido</div>
      </ch-popover>,
    );

    expect(root.querySelector('#custom-popover-body')).not.toBeNull();
    expect(triggerOf(root).getAttribute('aria-controls')).toBe('custom-popover-body');
  });

  it('falls back to the shadow panel id when there is no light-DOM content element', async () => {
    const { root } = await render(
      <ch-popover label="Vacío">
        <button slot="trigger">Abrir</button>
      </ch-popover>,
    );

    expect(triggerOf(root).getAttribute('aria-controls')).toBe(panelOf(root).id);
  });

  it('toggles open and closed on trigger click and emits chOpen and chClose once each', async () => {
    const { root, waitForChanges } = await render(popover());
    const opened = vi.fn();
    const closed = vi.fn();
    root.addEventListener('chOpen', opened as EventListener);
    root.addEventListener('chClose', closed as EventListener);

    click(triggerOf(root));
    await waitForChanges();

    expect(stateOf(root).open).toBe(true);
    expect(panelOf(root).className).toContain('panel--open');
    expect(panelOf(root).hasAttribute('aria-hidden')).toBe(false);
    expect(triggerOf(root).getAttribute('aria-expanded')).toBe('true');
    expect(opened).toHaveBeenCalledTimes(1);
    expect(closed).toHaveBeenCalledTimes(0);

    click(triggerOf(root));
    await waitForChanges();

    expect(stateOf(root).open).toBe(false);
    expect(panelOf(root).className).not.toContain('panel--open');
    expect(panelOf(root).getAttribute('aria-hidden')).toBe('true');
    expect(triggerOf(root).getAttribute('aria-expanded')).toBe('false');
    expect(opened).toHaveBeenCalledTimes(1);
    expect(closed).toHaveBeenCalledTimes(1);
  });

  it('keeps the popover open when clicking interactive content inside the panel', async () => {
    const { root, waitForChanges } = await render(popover());

    click(triggerOf(root));
    await waitForChanges();
    click(root.querySelector('.inside-btn') as HTMLElement);
    await waitForChanges();

    expect(stateOf(root).open).toBe(true);
  });

  it('closes when clicking outside the host and panel', async () => {
    const { root, waitForChanges } = await render(popover());

    click(triggerOf(root));
    await waitForChanges();
    click(document.body);
    await waitForChanges();

    expect(stateOf(root).open).toBe(false);
  });

  it('closes on Escape, cancels default, and refocuses the trigger', async () => {
    const { root, waitForChanges } = await render(popover({ open: true }));
    await waitForChanges();
    const focus = vi.spyOn(triggerOf(root), 'focus');

    const event = fireKey(document, 'Escape');
    await waitForChanges();

    expect(event.defaultPrevented).toBe(true);
    expect(stateOf(root).open).toBe(false);
    expect(focus).toHaveBeenCalledTimes(1);
  });

  it('does not swallow Escape when another handler already prevented default', async () => {
    const { root, waitForChanges } = await render(popover({ open: true }));
    await waitForChanges();

    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, composed: true, cancelable: true });
    event.preventDefault();
    document.dispatchEvent(event);
    await waitForChanges();

    expect(stateOf(root).open).toBe(true);
  });

  it('opens on hover immediately and closes after the grace delay unless re-entered', async () => {
    const { root, waitForChanges } = await render(popover({ trigger: 'hover' }));

    fireEvent(root, 'mouseenter');
    await waitForChanges();
    expect(stateOf(root).open).toBe(true);

    fireEvent(root, 'mouseleave');
    await settle(20);
    await waitForChanges();
    expect(stateOf(root).open).toBe(true);

    fireEvent(panelOf(root), 'mouseenter');
    await settle(180);
    await waitForChanges();
    expect(stateOf(root).open).toBe(true);

    fireEvent(panelOf(root), 'mouseleave');
    await settle(200);
    await waitForChanges();
    expect(stateOf(root).open).toBe(false);
  });

  it('ignores click toggling on the trigger in hover mode', async () => {
    const { root, waitForChanges } = await render(popover({ trigger: 'hover' }));

    click(triggerOf(root));
    await waitForChanges();

    expect(stateOf(root).open).toBe(false);
  });

  it('opens on focusin and closes on focusout only when focus leaves the host in hover mode', async () => {
    const { root, waitForChanges } = await render(popover({ trigger: 'hover' }));
    const trigger = triggerOf(root);
    const insideBtn = root.querySelector('.inside-btn') as HTMLElement;

    fireEvent(trigger, 'focusin');
    await waitForChanges();
    expect(stateOf(root).open).toBe(true);

    fireEvent(trigger, 'focusout', { relatedTarget: insideBtn });
    await waitForChanges();
    expect(stateOf(root).open).toBe(true);

    fireEvent(insideBtn, 'focusout', { relatedTarget: document.body });
    await waitForChanges();
    expect(stateOf(root).open).toBe(false);
  });

  it('toggles on touch pointerup in hover mode without closing on panel taps', async () => {
    const { root, waitForChanges } = await render(popover({ trigger: 'hover' }));

    fireEvent(triggerOf(root), 'pointerup', { pointerType: 'mouse' });
    await waitForChanges();
    expect(stateOf(root).open).toBe(false);

    fireEvent(triggerOf(root), 'pointerup', { pointerType: 'touch' });
    await waitForChanges();
    expect(stateOf(root).open).toBe(true);

    fireEvent(root.querySelector('.inside-btn') as HTMLElement, 'pointerup', { pointerType: 'touch' });
    await waitForChanges();
    expect(stateOf(root).open).toBe(true);

    fireEvent(triggerOf(root), 'pointerup', { pointerType: 'touch' });
    await waitForChanges();
    expect(stateOf(root).open).toBe(false);
  });

  it('maps placement values to physical fallback classes', async () => {
    const cases: Array<[string, string]> = [
      ['top', 'panel--top'],
      ['bottom', 'panel--bottom'],
      ['start', 'panel--left'],
      ['end', 'panel--right'],
    ];

    for (const [placement, expectedClass] of cases) {
      const { root } = await render(popover({ placement }));
      expect(panelOf(root).className).toContain(expectedClass);
    }
  });

  it('honours controlled open prop updates without double-emitting events', async () => {
    const { root, waitForChanges } = await render(popover());
    const opened = vi.fn();
    const closed = vi.fn();
    root.addEventListener('chOpen', opened as EventListener);
    root.addEventListener('chClose', closed as EventListener);

    stateOf(root).open = true;
    await waitForChanges();
    expect(panelOf(root).className).toContain('panel--open');
    expect(opened).toHaveBeenCalledTimes(1);

    stateOf(root).open = false;
    await waitForChanges();
    expect(panelOf(root).className).not.toContain('panel--open');
    expect(closed).toHaveBeenCalledTimes(1);
  });
});

describe('ch-popover accessible-name diagnostics', () => {
  const wasDev = Build.isDev;
  beforeEach(() => {
    (Build as { isDev: boolean }).isDev = true;
  });
  afterEach(() => {
    (Build as { isDev: boolean }).isDev = wasDev;
    vi.restoreAllMocks();
  });

  it('warns once when label is omitted', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await render(
      <ch-popover>
        <button slot="trigger">Abrir</button>
        <div>Contenido</div>
      </ch-popover>,
    );

    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('<ch-popover>');
  });

  it('does not warn when label is provided', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await render(popover());

    expect(warn).not.toHaveBeenCalled();
  });
});
