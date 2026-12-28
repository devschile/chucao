import { render, h, describe, it, expect, vi, afterEach } from '@stencil/vitest';

import './ch-filter-bar.tsx';

function toggleOf(root: HTMLElement) {
  return root.shadowRoot.querySelector('.toggle') as HTMLButtonElement | null;
}

function resetOf(root: HTMLElement) {
  return root.shadowRoot.querySelector('.reset') as HTMLButtonElement;
}

function statusOf(root: HTMLElement) {
  return root.shadowRoot.querySelector('.status') as HTMLElement;
}

function advancedOf(root: HTMLElement) {
  return root.shadowRoot.querySelector('.advanced') as HTMLElement;
}

function advancedInnerOf(root: HTMLElement) {
  return root.shadowRoot.querySelector('.advanced-inner') as HTMLElement;
}

function stateOf(root: HTMLElement) {
  return root as unknown as { advancedOpen: boolean; activeCount: number; resultCount?: number };
}

const settle = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

function fireTransitionEnd(target: HTMLElement, propertyName: string) {
  const event = new Event('transitionend', { bubbles: true });
  Object.assign(event, { propertyName });
  target.dispatchEvent(event);
}

describe('ch-filter-bar', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('hides the advanced toggle when no advanced slot content is provided', async () => {
    const { root } = await render(
      <ch-filter-bar>
        <input type="search" placeholder="Buscar" />
      </ch-filter-bar>,
    );

    expect(toggleOf(root)).toBeNull();
    expect(statusOf(root).getAttribute('aria-live')).toBe('polite');
  });

  it('renders the toggle button with ARIA wiring when advanced content exists', async () => {
    const { root } = await render(
      <ch-filter-bar advancedLabel="Filtros extra">
        <input type="search" />
        <select slot="advanced">
          <option value="all">Todos</option>
        </select>
      </ch-filter-bar>,
    );

    const toggle = toggleOf(root);
    const advanced = advancedOf(root);
    expect(toggle).not.toBeNull();
    expect(toggle.textContent).toContain('Filtros extra');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(toggle.getAttribute('aria-controls')).toBe(advanced.id);
    expect(toggle.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(advanced.getAttribute('aria-hidden')).toBe('true');
    expect(advancedInnerOf(root).className).not.toContain('advanced-inner--overflow-visible');
  });

  it('toggles advancedOpen and emits chToggleAdvanced on click', async () => {
    const { root, waitForChanges } = await render(
      <ch-filter-bar>
        <input type="search" />
        <div slot="advanced">
          <select>
            <option>A</option>
          </select>
        </div>
      </ch-filter-bar>,
    );
    const toggled = vi.fn();
    root.addEventListener('chToggleAdvanced', toggled as EventListener);

    toggleOf(root).click();
    await waitForChanges();

    expect(stateOf(root).advancedOpen).toBe(true);
    expect(toggleOf(root).getAttribute('aria-expanded')).toBe('true');
    expect(advancedOf(root).hasAttribute('aria-hidden')).toBe(false);
    expect(toggled).toHaveBeenCalledTimes(1);
    expect((toggled.mock.calls[0][0] as CustomEvent<boolean>).detail).toBe(true);

    toggleOf(root).click();
    await waitForChanges();

    expect(stateOf(root).advancedOpen).toBe(false);
    expect(toggleOf(root).getAttribute('aria-expanded')).toBe('false');
    expect(toggled).toHaveBeenCalledTimes(2);
    expect((toggled.mock.calls[1][0] as CustomEvent<boolean>).detail).toBe(false);
  });

  it('switches advanced-inner overflow to visible on grid-template-rows transitionend and resets immediately on collapse', async () => {
    const { root, waitForChanges } = await render(
      <ch-filter-bar>
        <input type="search" />
        <div slot="advanced">Extra</div>
      </ch-filter-bar>,
    );

    toggleOf(root).click();
    await waitForChanges();
    expect(advancedInnerOf(root).className).not.toContain('advanced-inner--overflow-visible');

    fireTransitionEnd(advancedOf(root), 'opacity');
    await waitForChanges();
    expect(advancedInnerOf(root).className).not.toContain('advanced-inner--overflow-visible');

    fireTransitionEnd(advancedOf(root), 'grid-template-rows');
    await waitForChanges();
    expect(advancedInnerOf(root).className).toContain('advanced-inner--overflow-visible');

    toggleOf(root).click();
    await waitForChanges();
    expect(advancedInnerOf(root).className).not.toContain('advanced-inner--overflow-visible');
  });

  it('enables overflow visible via fallback timer when transitionend does not fire', async () => {
    const { root, waitForChanges } = await render(
      <ch-filter-bar>
        <input type="search" />
        <div slot="advanced">Extra</div>
      </ch-filter-bar>,
    );

    toggleOf(root).click();
    await waitForChanges();
    expect(advancedInnerOf(root).className).not.toContain('advanced-inner--overflow-visible');

    await settle(340);
    await waitForChanges();
    expect(advancedInnerOf(root).className).toContain('advanced-inner--overflow-visible');
  });

  it('enables overflow visible immediately when mounted open or under prefers-reduced-motion', async () => {
    const mountedOpen = await render(
      <ch-filter-bar advancedOpen={true}>
        <input type="search" />
        <div slot="advanced">Extra</div>
      </ch-filter-bar>,
    );
    await mountedOpen.waitForChanges();
    expect(advancedInnerOf(mountedOpen.root).className).toContain('advanced-inner--overflow-visible');

    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockReturnValue({ matches: true }) as unknown as typeof window.matchMedia;
    try {
      const reduced = await render(
        <ch-filter-bar>
          <input type="search" />
          <div slot="advanced">Extra</div>
        </ch-filter-bar>,
      );
      toggleOf(reduced.root).click();
      await reduced.waitForChanges();
      expect(advancedInnerOf(reduced.root).className).toContain('advanced-inner--overflow-visible');
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });

  it('renders non-colour active pill and formatted result count inside the polite live region', async () => {
    const { root, waitForChanges } = await render(<ch-filter-bar activeCount={1} resultCount={24} />);
    expect(statusOf(root).querySelector('.active-pill')?.textContent).toBe('1 activo');
    expect(statusOf(root).querySelector('.result-count')?.textContent).toBe('24 resultados');

    stateOf(root).activeCount = 3;
    await waitForChanges();
    expect(statusOf(root).querySelector('.active-pill')?.textContent).toBe('3 activos');

    const custom = await render(<ch-filter-bar resultCount={5} resultsTemplate="{n} coincidencias" />);
    expect(statusOf(custom.root).querySelector('.active-pill')).toBeNull();
    expect(statusOf(custom.root).querySelector('.result-count')?.textContent).toBe('5 coincidencias');
  });

  it('disables reset when activeCount is 0 and emits chReset when active', async () => {
    const { root, waitForChanges } = await render(<ch-filter-bar activeCount={0} resetLabel="Restablecer" />);
    const resetSpy = vi.fn();
    root.addEventListener('chReset', resetSpy as EventListener);

    expect(resetOf(root).hasAttribute('disabled')).toBe(true);
    expect(resetOf(root).textContent).toBe('Restablecer');
    resetOf(root).click();
    await waitForChanges();
    expect(resetSpy).toHaveBeenCalledTimes(0);

    stateOf(root).activeCount = 2;
    await waitForChanges();
    expect(resetOf(root).hasAttribute('disabled')).toBe(false);
    resetOf(root).click();
    await waitForChanges();
    expect(resetSpy).toHaveBeenCalledTimes(1);
  });

  it('toggles actions--empty based on whether actions slot content is provided', async () => {
    const empty = await render(<ch-filter-bar />);
    await empty.waitForChanges();
    expect(empty.root.shadowRoot.querySelector('.actions')?.className).toContain('actions--empty');

    const slotted = await render(
      <ch-filter-bar>
        <button slot="actions" type="button">
          Aplicar
        </button>
      </ch-filter-bar>,
    );
    await slotted.waitForChanges();
    expect(slotted.root.shadowRoot.querySelector('.actions')?.className).not.toContain('actions--empty');
  });
});
