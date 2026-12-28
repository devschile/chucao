import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-theme-toggle.js';
import '/dist/components/ch-app-bar.js';

type MediaListener = (event: MediaQueryListEvent) => void;

function createMockMatchMedia(initialLight = false) {
  let matches = initialLight;
  const listeners = new Set<MediaListener>();
  const mql = {
    media: '(prefers-color-scheme: light)',
    get matches() {
      return matches;
    },
    addEventListener(type: string, cb: MediaListener) {
      if (type === 'change') {
        listeners.add(cb);
      }
    },
    removeEventListener(type: string, cb: MediaListener) {
      if (type === 'change') {
        listeners.delete(cb);
      }
    },
  };

  return {
    matchMedia: () => mql as unknown as MediaQueryList,
    setLight(next: boolean) {
      matches = next;
      const event = { matches: next, media: mql.media } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

async function mount(html = '<ch-theme-toggle></ch-theme-toggle>') {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = html;
  document.body.append(wrapper);
  const toggles = Array.from(wrapper.querySelectorAll('ch-theme-toggle'));
  await vi.waitFor(() => {
    for (const toggle of toggles) {
      expect(toggle.shadowRoot?.querySelector('button')).not.toBeNull();
    }
  });
  return { wrapper, toggles };
}

describe('ch-theme-toggle', () => {
  let originalMatchMedia: typeof window.matchMedia;
  let mockMedia: ReturnType<typeof createMockMatchMedia>;

  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    originalMatchMedia = window.matchMedia;
    mockMedia = createMockMatchMedia(false);
    window.matchMedia = mockMedia.matchMedia;
  });

  afterEach(() => {
    document.body.innerHTML = '';
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    window.matchMedia = originalMatchMedia;
  });

  it('toggles data-theme, inverted aria-label, sun/moon glyph, and persists to localStorage', async () => {
    const {
      toggles: [toggle],
    } = await mount();
    const button = toggle.shadowRoot.querySelector('button');
    const spy = vi.fn();
    toggle.addEventListener('chThemeChange', spy);

    expect(button.getAttribute('aria-label')).toBe('Cambiar a tema claro');
    expect(button.querySelector('circle')).not.toBeNull();
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);

    button.click();
    await vi.waitFor(() => expect(button.getAttribute('aria-label')).toBe('Cambiar a tema oscuro'));

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('ch-theme')).toBe('light');
    expect(button.querySelector('circle')).toBeNull();
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toEqual({ theme: 'light' });

    button.click();
    await vi.waitFor(() => expect(button.getAttribute('aria-label')).toBe('Cambiar a tema claro'));

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(localStorage.getItem('ch-theme')).toBe('dark');
    expect(button.querySelector('circle')).not.toBeNull();
  });

  it('supports custom storage-key and persist="false"', async () => {
    localStorage.setItem('site-theme', 'light');
    const {
      toggles: [custom],
    } = await mount('<ch-theme-toggle storage-key="site-theme"></ch-theme-toggle>');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(custom.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Cambiar a tema oscuro');

    custom.shadowRoot.querySelector('button').click();
    await vi.waitFor(() => expect(localStorage.getItem('site-theme')).toBe('dark'));
    expect(localStorage.getItem('ch-theme')).toBeNull();

    document.body.innerHTML = '';
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    localStorage.setItem('ch-theme', 'light');

    const ephemeral = document.createElement('ch-theme-toggle');
    ephemeral.persist = false;
    document.body.append(ephemeral);
    await vi.waitFor(() => expect(ephemeral.shadowRoot?.querySelector('button')).not.toBeNull());
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);

    ephemeral.shadowRoot.querySelector('button').click();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));
    expect(localStorage.getItem('ch-theme')).toBe('light');

    ephemeral.shadowRoot.querySelector('button').click();
    await vi.waitFor(() => expect(document.documentElement.hasAttribute('data-theme')).toBe(false));
    expect(localStorage.getItem('ch-theme')).toBe('light');
  });

  it('syncs across tabs via synthetic StorageEvent for matching key only', async () => {
    const {
      toggles: [toggle],
    } = await mount('<ch-theme-toggle storage-key="shared-theme"></ch-theme-toggle>');
    const button = toggle.shadowRoot.querySelector('button');

    window.dispatchEvent(new StorageEvent('storage', { key: 'unrelated', newValue: 'light' }));
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);

    window.dispatchEvent(new StorageEvent('storage', { key: 'shared-theme', newValue: 'light' }));
    await vi.waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('light');
      expect(button.getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
    });

    window.dispatchEvent(new StorageEvent('storage', { key: 'shared-theme', newValue: null }));
    await vi.waitFor(() => {
      expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
      expect(button.getAttribute('aria-label')).toBe('Cambiar a tema claro');
    });
  });

  it('falls back to prefers-color-scheme and ignores system changes after an explicit choice', async () => {
    mockMedia = createMockMatchMedia(true);
    window.matchMedia = mockMedia.matchMedia;

    const {
      toggles: [toggle],
    } = await mount();
    const button = toggle.shadowRoot.querySelector('button');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('ch-theme')).toBeNull();

    mockMedia.setLight(false);
    await vi.waitFor(() => expect(document.documentElement.hasAttribute('data-theme')).toBe(false));

    button.click();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));

    mockMedia.setLight(false);
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('keeps multiple toggles synchronized without double-emitting chThemeChange', async () => {
    const {
      toggles: [first, second],
    } = await mount('<ch-theme-toggle></ch-theme-toggle><ch-theme-toggle></ch-theme-toggle>');
    const firstSpy = vi.fn();
    const secondSpy = vi.fn();
    first.addEventListener('chThemeChange', firstSpy);
    second.addEventListener('chThemeChange', secondSpy);

    first.shadowRoot.querySelector('button').click();
    await vi.waitFor(() => {
      expect(first.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
      expect(second.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
    });

    expect(firstSpy).toHaveBeenCalledTimes(1);
    expect(secondSpy).not.toHaveBeenCalled();

    mockMedia.setLight(false);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(second.shadowRoot.querySelector('button').getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
    expect(firstSpy).toHaveBeenCalledTimes(1);
    expect(secondSpy).not.toHaveBeenCalled();
  });

  it('renders square buttons across sm, md, and lg sizes', async () => {
    const {
      toggles: [sm, md, lg],
    } = await mount('<ch-theme-toggle size="sm"></ch-theme-toggle><ch-theme-toggle size="md"></ch-theme-toggle><ch-theme-toggle size="lg"></ch-theme-toggle>');
    const boxes = [sm, md, lg].map(toggle => toggle.shadowRoot.querySelector('button').getBoundingClientRect());
    for (const box of boxes) {
      expect(box.width).toBeCloseTo(box.height);
    }
    expect(boxes[0].width).toBeLessThan(boxes[1].width);
    expect(boxes[1].width).toBeLessThan(boxes[2].width);
  });

  it('renders cleanly and toggles inside ch-app-bar actions slot', async () => {
    const {
      wrapper,
      toggles: [toggle],
    } = await mount('<ch-app-bar><span slot="brand">Chucao</span><ch-theme-toggle slot="actions"></ch-theme-toggle></ch-app-bar>');
    const appBar = wrapper.querySelector('ch-app-bar');
    await vi.waitFor(() => expect(appBar.shadowRoot?.querySelector('header')).not.toBeNull());

    const button = toggle.shadowRoot.querySelector('button');
    const rect = button.getBoundingClientRect();
    expect(rect.width).toBeGreaterThan(0);
    expect(rect.height).toBeGreaterThan(0);

    button.click();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));
  });
});
