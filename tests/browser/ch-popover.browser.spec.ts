import { describe, it, expect, beforeEach } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-popover.js';
import '/dist/components/ch-modal.js';

type PopoverEl = HTMLElement & { open: boolean };
type ModalEl = HTMLElement & { open: boolean };

function settle() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

function settleOpen() {
  return settle().then(() => new Promise(resolve => setTimeout(resolve, 60)));
}

function mount(attrs = '', wrapperStyle = '') {
  const host = document.createElement('div');
  if (wrapperStyle) {
    host.style.cssText = wrapperStyle;
  }
  host.innerHTML = `
    <ch-popover label="Opciones" ${attrs}>
      <button slot="trigger" type="button">Abrir</button>
      <div class="content">
        <button type="button" class="action-btn">Aplicar</button>
      </div>
    </ch-popover>
  `;
  document.body.append(host);
  const popover = host.querySelector('ch-popover') as PopoverEl;
  const trigger = host.querySelector('[slot="trigger"]') as HTMLButtonElement;
  const actionBtn = host.querySelector('.action-btn') as HTMLButtonElement;
  const content = host.querySelector('.content') as HTMLElement;
  const panel = () => popover.shadowRoot!.querySelector('.panel') as HTMLElement;
  return { host, popover, trigger, actionBtn, content, panel };
}

function mountInModal() {
  const host = document.createElement('div');
  host.innerHTML = `
    <ch-modal label="Publicar" close-label="Cerrar">
      <ch-popover label="Confirmar detalles" placement="bottom">
        <button slot="trigger" type="button">Ver detalles</button>
        <div class="content">
          <button type="button" class="inside-btn">Copiar enlace</button>
        </div>
      </ch-popover>
    </ch-modal>
  `;
  document.body.append(host);
  const modal = host.querySelector('ch-modal') as ModalEl;
  const popover = host.querySelector('ch-popover') as PopoverEl;
  const trigger = host.querySelector('[slot="trigger"]') as HTMLButtonElement;
  const dialog = () => modal.shadowRoot!.querySelector('dialog') as HTMLDialogElement;
  const panel = () => popover.shadowRoot!.querySelector('.panel') as HTMLElement;
  return { host, modal, popover, trigger, dialog, panel };
}

describe('ch-popover', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    document.documentElement.style.overflow = '';
  });

  it('toggles on trigger click, keeps focus on trigger, keeps open on internal clicks, and closes outside', async () => {
    const { popover, trigger, actionBtn, content, panel } = mount();
    await settle();

    let actionClicks = 0;
    actionBtn.addEventListener('click', () => {
      actionClicks += 1;
    });

    await userEvent.click(trigger);
    await settleOpen();

    expect(popover.open).toBe(true);
    expect(panel().matches(':popover-open')).toBe(true);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
    expect(trigger.getAttribute('aria-controls')).toBe(content.id);
    expect(document.activeElement).toBe(trigger);

    await userEvent.click(actionBtn);
    await settle();

    expect(actionClicks).toBe(1);
    expect(popover.open).toBe(true);

    const outside = document.createElement('button');
    outside.type = 'button';
    outside.textContent = 'Fuera';
    outside.style.cssText = 'position:fixed; bottom:16px; right:16px;';
    document.body.append(outside);
    await userEvent.click(outside);
    await settle();

    expect(popover.open).toBe(false);
    expect(panel().matches(':popover-open')).toBe(false);
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
  });

  it('opens on hover, stays open across the gap into the panel, supports focus, and toggles on touch tap', async () => {
    const { popover, trigger, actionBtn, panel } = mount('trigger="hover"', 'position:fixed; top:120px; left:120px;');
    await settle();

    popover.dispatchEvent(new MouseEvent('mouseenter'));
    await settleOpen();
    expect(popover.open).toBe(true);

    popover.dispatchEvent(new MouseEvent('mouseleave'));
    await new Promise(resolve => setTimeout(resolve, 40));
    panel().dispatchEvent(new MouseEvent('mouseenter'));
    await new Promise(resolve => setTimeout(resolve, 160));
    expect(popover.open).toBe(true);

    panel().dispatchEvent(new MouseEvent('mouseleave'));
    await new Promise(resolve => setTimeout(resolve, 180));
    expect(popover.open).toBe(false);

    trigger.focus();
    await settleOpen();
    expect(popover.open).toBe(true);

    actionBtn.focus();
    await settle();
    expect(popover.open).toBe(true);

    const outside = document.createElement('button');
    outside.textContent = 'Fuera';
    document.body.append(outside);
    outside.focus();
    await settle();
    expect(popover.open).toBe(false);

    trigger.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true, composed: true }));
    await settleOpen();
    expect(popover.open).toBe(true);

    trigger.dispatchEvent(new PointerEvent('pointerup', { pointerType: 'touch', bubbles: true, composed: true }));
    await settle();
    expect(popover.open).toBe(false);
  });

  it('flips to the opposite side when the preferred edge lacks room', async () => {
    const { trigger, panel } = mount('placement="top"', 'position:fixed; top:0; left:120px;');
    await settle();

    await userEvent.click(trigger);
    await settleOpen();

    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel().getBoundingClientRect();
    expect(panel().className).toContain('panel--bottom');
    expect(panelRect.top).toBeGreaterThanOrEqual(triggerRect.bottom + 7);
  });

  it('keeps the panel inside the right viewport edge and honours RTL start placement', async () => {
    const edge = mount('placement="bottom"', 'position:fixed; top:120px; right:4px;');
    await settle();

    await userEvent.click(edge.trigger);
    await settleOpen();
    expect(edge.panel().getBoundingClientRect().right).toBeLessThanOrEqual(globalThis.innerWidth + 1);

    document.body.innerHTML = '';
    const originalViewport = { width: innerWidth, height: innerHeight };
    await page.viewport(900, 800);
    try {
      const rtl = mount('placement="start" dir="rtl"', 'position:fixed; top:180px; left:360px;');
      await settle();

      await userEvent.click(rtl.trigger);
      await settleOpen();
      expect(rtl.panel().className).toContain('panel--right');
      expect(rtl.panel().getBoundingClientRect().left).toBeGreaterThanOrEqual(rtl.trigger.getBoundingClientRect().right + 7);
    } finally {
      await page.viewport(originalViewport.width, originalViewport.height);
    }
  });

  it('escapes overflow:hidden ancestors and stays hit-testable', async () => {
    const clip = document.createElement('div');
    clip.style.cssText = 'overflow:hidden; width:120px; height:40px; position:fixed; top:140px; left:120px;';
    clip.innerHTML = `
      <ch-popover label="Sin recorte" placement="bottom">
        <button slot="trigger" type="button">Abrir</button>
        <div class="content"><button type="button">Acción</button></div>
      </ch-popover>
    `;
    document.body.append(clip);
    const popover = clip.querySelector('ch-popover') as PopoverEl;
    const trigger = clip.querySelector('[slot="trigger"]') as HTMLButtonElement;
    await customElements.whenDefined('ch-popover');
    await settle();

    await userEvent.click(trigger);
    await settleOpen();

    const panel = popover.shadowRoot!.querySelector('.panel') as HTMLElement;
    expect(panel).not.toBeNull();
    const rect = panel.getBoundingClientRect();
    const clipRect = clip.getBoundingClientRect();
    expect(rect.bottom).toBeGreaterThan(clipRect.bottom);
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    expect(hit === popover || popover.contains(hit)).toBe(true);
  });

  it('paints above an open ch-modal and Escape closes only the popover while the modal stays open', async () => {
    const { modal, popover, trigger, dialog, panel } = mountInModal();
    modal.open = true;
    await settleOpen();

    await userEvent.click(trigger);
    await settleOpen();

    expect(dialog().open).toBe(true);
    expect(popover.open).toBe(true);
    expect(panel().matches(':popover-open')).toBe(true);

    const rect = panel().getBoundingClientRect();
    const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
    expect(hit === popover || popover.contains(hit)).toBe(true);

    await userEvent.keyboard('{Escape}');
    await settle();

    expect(popover.open).toBe(false);
    expect(dialog().open).toBe(true);
    expect(document.activeElement).toBe(trigger);

    await userEvent.keyboard('{Escape}');
    await settle();

    expect(dialog().open).toBe(false);
  });
});
