import { afterEach, describe, expect, it, vi } from 'vitest';
import { page, userEvent } from 'vitest/browser';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-filter-bar.js';

type FilterBarEl = HTMLElement & { advancedOpen: boolean; activeCount: number; resultCount?: number };

function settle() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}

async function mount(attrs = '') {
  const host = document.createElement('div');
  host.innerHTML = `
    <ch-filter-bar ${attrs}>
      <input type="search" placeholder="Buscar proyectos" style="min-width:0; max-width:100%;" />
      <select slot="advanced" aria-label="Estado">
        <option value="all">Todos</option>
        <option value="active">Activos</option>
      </select>
      <button slot="actions" type="button">Aplicar</button>
    </ch-filter-bar>
  `;
  document.body.append(host);
  const filterBar = host.querySelector('ch-filter-bar') as FilterBarEl;
  await vi.waitFor(() => expect(filterBar.shadowRoot?.querySelector('.toggle')).not.toBeNull());
  await settle();
  const toggle = filterBar.shadowRoot!.querySelector('.toggle') as HTMLButtonElement;
  const reset = filterBar.shadowRoot!.querySelector('.reset') as HTMLButtonElement;
  const status = filterBar.shadowRoot!.querySelector('.status') as HTMLElement;
  const advanced = filterBar.shadowRoot!.querySelector('.advanced') as HTMLElement;
  const inner = filterBar.shadowRoot!.querySelector('.advanced-inner') as HTMLElement;
  return { host, filterBar, toggle, reset, status, advanced, inner };
}

describe('ch-filter-bar', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('keeps overflow hidden while collapsed, switches to visible after expanding, and resets immediately on collapse', async () => {
    const { filterBar, toggle, advanced, inner } = await mount();
    const events: boolean[] = [];
    filterBar.addEventListener('chToggleAdvanced', event => {
      events.push((event as CustomEvent<boolean>).detail);
    });

    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe(advanced.id);
    expect(getComputedStyle(inner).overflow).toBe('hidden');

    await userEvent.click(toggle);
    await vi.waitFor(() => expect(getComputedStyle(inner).overflow).toBe('visible'), { timeout: 1000 });

    expect(filterBar.advancedOpen).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(events).toEqual([true]);

    await userEvent.click(toggle);
    await settle();

    expect(filterBar.advancedOpen).toBe(false);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(getComputedStyle(inner).overflow).toBe('hidden');
    expect(events).toEqual([true, false]);
  });

  it('wraps cleanly with zero horizontal overflow at 390px', async () => {
    const viewport = { width: innerWidth, height: innerHeight };
    await page.viewport(390, 800);
    try {
      const { filterBar } = await mount('active-count="2" result-count="12"');
      await settle();

      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(globalThis.innerWidth + 1);
      expect(filterBar.getBoundingClientRect().right).toBeLessThanOrEqual(globalThis.innerWidth + 1);
    } finally {
      await page.viewport(viewport.width, viewport.height);
    }
  });

  it('updates the polite live region and reset button state, emitting chReset when active', async () => {
    const { filterBar, reset, status } = await mount('active-count="0" result-count="18"');
    let resetCalls = 0;
    filterBar.addEventListener('chReset', () => {
      resetCalls += 1;
    });

    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toContain('18 resultados');
    expect(reset.disabled).toBe(true);

    filterBar.activeCount = 2;
    await settle();
    await vi.waitFor(() => expect(reset.disabled).toBe(false));

    expect(status.textContent).toContain('2 activos');
    await userEvent.click(reset);
    await settle();

    expect(resetCalls).toBe(1);
  });
});
