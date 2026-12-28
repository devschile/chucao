import { Component, Event, type EventEmitter, Host, Prop, State, h } from '@stencil/core';

import type { ChIconShape } from '../../utils/icons';

export type ChTheme = 'light' | 'dark';
export type ChThemeSize = 'sm' | 'md' | 'lg';

export interface ChThemeChangeDetail {
  theme: ChTheme;
}

const SIZES = new Set<string>(['sm', 'md', 'lg']);

const SUN_ICON: ChIconShape[] = [
  { tag: 'circle', attrs: { cx: '12', cy: '12', r: '4' } },
  { tag: 'path', attrs: { d: 'M12 2v2' } },
  { tag: 'path', attrs: { d: 'M12 20v2' } },
  { tag: 'path', attrs: { d: 'm4.93 4.93 1.41 1.41' } },
  { tag: 'path', attrs: { d: 'm17.66 17.66 1.41 1.41' } },
  { tag: 'path', attrs: { d: 'M2 12h2' } },
  { tag: 'path', attrs: { d: 'M20 12h2' } },
  { tag: 'path', attrs: { d: 'm6.34 17.66-1.41 1.41' } },
  { tag: 'path', attrs: { d: 'm19.07 4.93-1.41 1.41' } },
];

const MOON_ICON: ChIconShape[] = [{ tag: 'path', attrs: { d: 'M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401' } }];

/**
 * Light/dark theme toggle button built on Chucao's `data-theme="light"` contract.
 *
 * Dark mode is the default (no `data-theme` attribute on `document.documentElement`);
 * light mode sets `data-theme="light"`. On mount, the active theme resolves from:
 * 1. `localStorage.getItem(storageKey)` when `persist` is enabled,
 * 2. an existing `data-theme` attribute on `document.documentElement`,
 * 3. `prefers-color-scheme: light`.
 *
 * The accessible label describes the next action (`lightLabel` in dark mode,
 * `darkLabel` in light mode) alongside the matching sun or moon glyph. Changes from
 * `prefers-color-scheme` are followed only while no explicit choice has been made.
 * Updates sync across tabs via `storage` (scoped strictly to `storageKey`) and across
 * multiple toggles on the same page via `MutationObserver` without double-emitting.
 *
 * To avoid a flash of the wrong theme before hydration, place this script in `<head>`
 * using the same key as `storage-key` (default `"ch-theme"`):
 *
 * ```html
 * <script>
 *   try {
 *     const stored = localStorage.getItem('ch-theme');
 *     const light = stored === 'light' || (!stored && window.matchMedia('(prefers-color-scheme: light)').matches);
 *     if (light) {
 *       document.documentElement.dataset.theme = 'light';
 *     }
 *   } catch {}
 * </script>
 * ```
 */
@Component({
  tag: 'ch-theme-toggle',
  styleUrl: 'ch-theme-toggle.css',
  shadow: true,
})
export class ChThemeToggle {
  /** `localStorage` key used to persist and sync the explicit theme choice. */
  @Prop() storageKey = 'ch-theme';

  /** When `true`, reads and writes the explicit choice in `localStorage` and syncs across tabs. */
  @Prop() persist = true;

  /** Accessible button label shown while dark mode is active (describes switching to light). */
  @Prop() lightLabel = 'Cambiar a tema claro';

  /** Accessible button label shown while light mode is active (describes switching to dark). */
  @Prop() darkLabel = 'Cambiar a tema oscuro';

  /** Button size matching `ch-icon-button`: `sm`, `md` (default), or `lg`. */
  @Prop({ reflect: true }) size: ChThemeSize = 'md';

  /** Emitted when the user toggles, a matching cross-tab `storage` event arrives, or system preference updates without an explicit choice. */
  @Event() chThemeChange: EventEmitter<ChThemeChangeDetail>;

  @State() private theme: ChTheme = 'dark';

  private hasExplicitChoice = false;
  private hasLoaded = false;
  private mediaQuery?: MediaQueryList;
  private observer?: MutationObserver;

  componentWillLoad() {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    const resolved = this.resolveInitialTheme();
    this.hasExplicitChoice = resolved.explicit;
    this.theme = resolved.theme;
    this.applyTheme(resolved.theme);
  }

  componentDidLoad() {
    this.hasLoaded = true;
    this.attachListeners();
  }

  connectedCallback() {
    if (!this.hasLoaded || typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    if (!this.hasExplicitChoice) {
      const resolved = this.resolveInitialTheme();
      this.hasExplicitChoice = resolved.explicit;
      this.theme = resolved.theme;
    } else {
      const docTheme = this.readDocumentTheme();
      if (docTheme) {
        this.theme = docTheme;
      }
    }
    this.attachListeners();
  }

  disconnectedCallback() {
    this.detachListeners();
  }

  private readStoredTheme(): ChTheme | null {
    if (!this.persist || typeof window === 'undefined') {
      return null;
    }
    try {
      const value = window.localStorage.getItem(this.storageKey);
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  }

  private writeStoredTheme(theme: ChTheme): void {
    if (!this.persist || typeof window === 'undefined') {
      return;
    }
    try {
      window.localStorage.setItem(this.storageKey, theme);
    } catch {
      // Private mode or disabled storage: the toggle still updates the active document.
    }
  }

  private readDocumentTheme(): ChTheme | null {
    if (typeof document === 'undefined') {
      return null;
    }
    const attr = document.documentElement.dataset.theme;
    return attr === 'light' || attr === 'dark' ? attr : null;
  }

  private readSystemTheme(): ChTheme {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  private resolveInitialTheme(): { theme: ChTheme; explicit: boolean } {
    const stored = this.readStoredTheme();
    if (stored) {
      return { theme: stored, explicit: true };
    }
    const fromDoc = this.readDocumentTheme();
    if (fromDoc) {
      return { theme: fromDoc, explicit: false };
    }
    return { theme: this.readSystemTheme(), explicit: false };
  }

  private applyTheme(theme: ChTheme): void {
    if (typeof document === 'undefined') {
      return;
    }
    const root = document.documentElement;
    if (theme === 'light') {
      if (root.dataset.theme !== 'light') {
        root.dataset.theme = 'light';
      }
    } else if (root.hasAttribute('data-theme')) {
      root.removeAttribute('data-theme');
    }
  }

  private attachListeners(): void {
    this.detachListeners();
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return;
    }
    window.addEventListener('storage', this.handleStorage);
    if (typeof window.matchMedia === 'function') {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: light)');
      this.mediaQuery.addEventListener?.('change', this.handleMediaChange);
    }
    if (typeof MutationObserver === 'function') {
      this.observer = new MutationObserver(this.handleMutation);
      this.observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    }
  }

  private detachListeners(): void {
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', this.handleStorage);
    }
    this.mediaQuery?.removeEventListener?.('change', this.handleMediaChange);
    this.mediaQuery = undefined;
    this.observer?.disconnect();
    this.observer = undefined;
  }

  private handleMediaChange = (event: MediaQueryListEvent) => {
    if (this.hasExplicitChoice || this.readStoredTheme() !== null) {
      return;
    }
    const next: ChTheme = event.matches ? 'light' : 'dark';
    if (next === this.theme) {
      return;
    }
    this.theme = next;
    this.applyTheme(next);
    this.chThemeChange.emit({ theme: next });
  };

  private handleStorage = (event: StorageEvent) => {
    if (!this.persist || event.key !== this.storageKey) {
      return;
    }
    if (event.newValue === 'light' || event.newValue === 'dark') {
      this.hasExplicitChoice = true;
      if (this.theme !== event.newValue) {
        this.theme = event.newValue;
        this.applyTheme(event.newValue);
        this.chThemeChange.emit({ theme: event.newValue });
      }
      return;
    }
    if (event.newValue === null) {
      this.hasExplicitChoice = false;
      const next = this.readSystemTheme();
      if (this.theme !== next) {
        this.theme = next;
        this.applyTheme(next);
        this.chThemeChange.emit({ theme: next });
      }
    }
  };

  private handleMutation = () => {
    if (typeof document === 'undefined') {
      return;
    }
    const next: ChTheme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    if (next !== this.theme) {
      this.theme = next;
    }
  };

  private handleToggle = () => {
    const next: ChTheme = this.theme === 'dark' ? 'light' : 'dark';
    this.hasExplicitChoice = true;
    this.theme = next;
    this.applyTheme(next);
    this.writeStoredTheme(next);
    this.chThemeChange.emit({ theme: next });
  };

  render() {
    const resolvedSize = SIZES.has(this.size) ? this.size : 'md';
    const nextLabel = this.theme === 'dark' ? this.lightLabel : this.darkLabel;
    const shapes = this.theme === 'dark' ? SUN_ICON : MOON_ICON;

    return (
      <Host>
        <button type="button" class={`toggle toggle--${resolvedSize}`} aria-label={nextLabel} onClick={this.handleToggle}>
          <svg
            class="icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            focusable="false"
          >
            {shapes.map(shape => h(shape.tag, shape.attrs))}
          </svg>
        </button>
      </Host>
    );
  }
}
