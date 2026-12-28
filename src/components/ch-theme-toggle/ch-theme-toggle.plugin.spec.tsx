import { render, h, describe, it, expect, vi, beforeEach, afterEach } from '@stencil/vitest';

import './ch-theme-toggle.tsx';

type MediaListener = (event: MediaQueryListEvent) => void;

function createMockMatchMedia(initialLight = false) {
  let matches = initialLight;
  const listeners = new Set<MediaListener>();
  const mql = {
    media: '(prefers-color-scheme: light)',
    get matches() {
      return matches;
    },
    addEventListener: vi.fn((type: string, cb: MediaListener) => {
      if (type === 'change') {
        listeners.add(cb);
      }
    }),
    removeEventListener: vi.fn((type: string, cb: MediaListener) => {
      if (type === 'change') {
        listeners.delete(cb);
      }
    }),
  };

  return {
    matchMedia: vi.fn(() => mql as unknown as MediaQueryList),
    setLight(next: boolean) {
      matches = next;
      const event = { matches: next, media: mql.media } as MediaQueryListEvent;
      for (const listener of listeners) {
        listener(event);
      }
    },
    listenerCount: () => listeners.size,
  };
}

function dispatchStorage(key: string, newValue: string | null) {
  const event = typeof StorageEvent === 'function' ? new StorageEvent('storage', { key, newValue }) : Object.assign(new Event('storage'), { key, newValue });
  window.dispatchEvent(event);
}

function button(root: HTMLElement) {
  return root.shadowRoot.querySelector('button');
}

function isSun(root: HTMLElement) {
  return button(root).querySelector('circle') !== null;
}

describe('ch-theme-toggle', () => {
  let originalMatchMedia: typeof window.matchMedia;
  let originalStorageDescriptor: PropertyDescriptor | undefined;
  let store: Map<string, string>;
  let mockMedia: ReturnType<typeof createMockMatchMedia>;

  beforeEach(() => {
    document.documentElement.removeAttribute('data-theme');
    originalMatchMedia = window.matchMedia;
    originalStorageDescriptor = Object.getOwnPropertyDescriptor(window, 'localStorage');
    store = new Map<string, string>();

    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: vi.fn((key: string) => store.get(key) ?? null),
        setItem: vi.fn((key: string, value: string) => {
          store.set(key, value);
        }),
        removeItem: vi.fn((key: string) => {
          store.delete(key);
        }),
        clear: vi.fn(() => {
          store.clear();
        }),
      },
    });

    mockMedia = createMockMatchMedia(false);
    window.matchMedia = mockMedia.matchMedia;
  });

  afterEach(() => {
    document.documentElement.removeAttribute('data-theme');
    window.matchMedia = originalMatchMedia;
    if (originalStorageDescriptor) {
      Object.defineProperty(window, 'localStorage', originalStorageDescriptor);
    } else {
      delete (window as { localStorage?: Storage }).localStorage;
    }
  });

  it('defaults to dark mode with sun icon and inverted action label', async () => {
    const { root } = await render(<ch-theme-toggle></ch-theme-toggle>);

    expect(button(root).getAttribute('type')).toBe('button');
    expect(button(root).getAttribute('aria-label')).toBe('Cambiar a tema claro');
    expect(button(root).querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(isSun(root)).toBe(true);
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
  });

  it('toggles between dark and light, updates data-theme, persists, and emits chThemeChange', async () => {
    const { root } = await render(<ch-theme-toggle></ch-theme-toggle>);
    const spy = vi.fn();
    root.addEventListener('chThemeChange', spy);

    button(root).click();
    await vi.waitFor(() => expect(button(root).getAttribute('aria-label')).toBe('Cambiar a tema oscuro'));

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(store.get('ch-theme')).toBe('light');
    expect(isSun(root)).toBe(false);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toEqual({ theme: 'light' });

    button(root).click();
    await vi.waitFor(() => expect(button(root).getAttribute('aria-label')).toBe('Cambiar a tema claro'));

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(store.get('ch-theme')).toBe('dark');
    expect(isSun(root)).toBe(true);
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls[1][0].detail).toEqual({ theme: 'dark' });
  });

  it('reads and writes only the configured storageKey', async () => {
    store.set('custom-theme', 'light');
    store.set('ch-theme', 'dark');
    const { root } = await render(<ch-theme-toggle storageKey="custom-theme"></ch-theme-toggle>);

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(button(root).getAttribute('aria-label')).toBe('Cambiar a tema oscuro');

    button(root).click();
    await vi.waitFor(() => expect(store.get('custom-theme')).toBe('dark'));

    expect(window.localStorage.getItem).toHaveBeenCalledWith('custom-theme');
    expect(window.localStorage.getItem).not.toHaveBeenCalledWith('ch-theme');
    expect(store.get('ch-theme')).toBe('dark');
  });

  it('skips localStorage reads and writes when persist is false', async () => {
    store.set('ch-theme', 'light');
    const { root } = await render(<ch-theme-toggle persist={false}></ch-theme-toggle>);

    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(window.localStorage.getItem).not.toHaveBeenCalled();

    button(root).click();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));

    expect(window.localStorage.setItem).not.toHaveBeenCalled();
  });

  it('keeps working when localStorage throws', async () => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: vi.fn(() => {
          throw new Error('denied');
        }),
        setItem: vi.fn(() => {
          throw new Error('quota');
        }),
      },
    });

    const { root } = await render(<ch-theme-toggle></ch-theme-toggle>);
    button(root).click();
    await vi.waitFor(() => {
      expect(document.documentElement.dataset.theme).toBe('light');
      expect(button(root).getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
    });
  });

  it('respects existing data-theme when nothing is stored', async () => {
    document.documentElement.dataset.theme = 'light';
    const { root } = await render(<ch-theme-toggle></ch-theme-toggle>);

    expect(button(root).getAttribute('aria-label')).toBe('Cambiar a tema oscuro');
    expect(isSun(root)).toBe(false);
  });

  it('supports custom labels and size with fallback on unknown size', async () => {
    const { root } = await render(<ch-theme-toggle lightLabel="Use light" darkLabel="Use dark" size="lg"></ch-theme-toggle>);
    expect(button(root).getAttribute('aria-label')).toBe('Use light');
    expect(button(root).getAttribute('class')).toContain('toggle--lg');

    const { root: fallbackRoot } = await render(<ch-theme-toggle size={'xl' as 'md'}></ch-theme-toggle>);
    expect(button(fallbackRoot).getAttribute('class')).toContain('toggle--md');
  });

  it('follows prefers-color-scheme only until an explicit choice is made', async () => {
    mockMedia = createMockMatchMedia(true);
    window.matchMedia = mockMedia.matchMedia;

    const { root } = await render(<ch-theme-toggle></ch-theme-toggle>);
    const spy = vi.fn();
    root.addEventListener('chThemeChange', spy);

    expect(document.documentElement.dataset.theme).toBe('light');
    expect(window.localStorage.setItem).not.toHaveBeenCalled();

    mockMedia.setLight(false);
    await vi.waitFor(() => expect(document.documentElement.hasAttribute('data-theme')).toBe(false));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toEqual({ theme: 'dark' });
    expect(window.localStorage.setItem).not.toHaveBeenCalled();

    button(root).click();
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));

    mockMedia.setLight(false);
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it('syncs across tabs via storage events scoped to storageKey', async () => {
    const { root } = await render(<ch-theme-toggle storageKey="app-theme"></ch-theme-toggle>);
    const spy = vi.fn();
    root.addEventListener('chThemeChange', spy);

    dispatchStorage('other-key', 'light');
    expect(document.documentElement.hasAttribute('data-theme')).toBe(false);
    expect(spy).not.toHaveBeenCalled();

    dispatchStorage('app-theme', 'light');
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail).toEqual({ theme: 'light' });

    mockMedia.setLight(false);
    expect(document.documentElement.dataset.theme).toBe('light');

    dispatchStorage('app-theme', null);
    await vi.waitFor(() => expect(document.documentElement.hasAttribute('data-theme')).toBe(false));
    expect(spy).toHaveBeenCalledTimes(2);
    expect(spy.mock.calls[1][0].detail).toEqual({ theme: 'dark' });

    mockMedia.setLight(true);
    await vi.waitFor(() => expect(document.documentElement.dataset.theme).toBe('light'));
    expect(spy).toHaveBeenCalledTimes(3);
    expect(spy.mock.calls[2][0].detail).toEqual({ theme: 'light' });
  });
});
