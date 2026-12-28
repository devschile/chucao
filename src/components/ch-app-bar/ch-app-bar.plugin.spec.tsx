import { render, h, describe, it, expect, vi, afterEach } from '@stencil/vitest';

import './ch-app-bar.tsx';

function rectWithHeight(height: number): DOMRect {
  return {
    height,
    width: 0,
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    right: 0,
    bottom: height,
    toJSON: () => ({}),
  };
}

class FakeResizeObserver {
  callback: ResizeObserverCallback;
  observed: Element[] = [];
  disconnected = false;

  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
    observers.push(this);
  }

  observe(target: Element) {
    this.observed.push(target);
  }

  unobserve(target: Element) {
    this.observed = this.observed.filter(entry => entry !== target);
  }

  disconnect() {
    this.disconnected = true;
  }

  trigger() {
    this.callback([], this);
  }
}

const observers: FakeResizeObserver[] = [];

describe('ch-app-bar', () => {
  afterEach(() => {
    for (const bar of Array.from(document.querySelectorAll('ch-app-bar'))) {
      bar.remove();
    }
    document.documentElement.style.removeProperty('--ch-app-bar-height');
    observers.length = 0;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('renders a semantic header landmark with reflected sticky and blurred defaults', async () => {
    const { root } = await render(<ch-app-bar />);
    const header = root.shadowRoot.querySelector('header');

    expect(header).not.toBeNull();
    expect(header.hasAttribute('aria-label')).toBe(false);
    expect(root.hasAttribute('sticky')).toBe(true);
    expect(root.hasAttribute('blurred')).toBe(true);
  });

  it('sets aria-label on the header from the label prop and omits an empty label', async () => {
    const named = await render(<ch-app-bar label="Primary header" />);
    expect(named.root.shadowRoot.querySelector('header').getAttribute('aria-label')).toBe('Primary header');

    const empty = await render(<ch-app-bar label="" />);
    expect(empty.root.shadowRoot.querySelector('header').hasAttribute('aria-label')).toBe(false);
  });

  it('reflects sticky and blurred when disabled', async () => {
    const { root, waitForChanges } = await render(<ch-app-bar sticky={false} blurred={false} />);

    expect(root.hasAttribute('sticky')).toBe(false);
    expect(root.hasAttribute('blurred')).toBe(false);

    const bar = root as unknown as { sticky: boolean; blurred: boolean };
    bar.sticky = true;
    bar.blurred = true;
    await waitForChanges();

    expect(root.hasAttribute('sticky')).toBe(true);
    expect(root.hasAttribute('blurred')).toBe(true);
  });

  it('hides empty slot wrappers and reveals populated slots', async () => {
    const { root, waitForChanges } = await render(
      <ch-app-bar>
        <a slot="brand" href="/">
          Chucao
        </a>
      </ch-app-bar>,
    );

    const brandWrap = root.shadowRoot.querySelector('.app-bar-brand');
    const navWrap = root.shadowRoot.querySelector('.app-bar-nav');
    const actionsWrap = root.shadowRoot.querySelector('.app-bar-actions');

    expect(root.shadowRoot.querySelector('slot[name="brand"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('slot[name="nav"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('slot[name="actions"]')).not.toBeNull();
    expect(brandWrap.className).not.toContain('app-bar-slot--empty');
    expect(navWrap.className).toContain('app-bar-slot--empty');
    expect(actionsWrap.className).toContain('app-bar-slot--empty');

    const navSlot = root.shadowRoot.querySelector('slot[name="nav"]') as HTMLSlotElement;
    const navEl = document.createElement('nav');
    Object.defineProperty(navSlot, 'assignedNodes', { value: () => [navEl], configurable: true });
    navSlot.dispatchEvent(new Event('slotchange'));
    await waitForChanges();

    expect(navWrap.className).not.toContain('app-bar-slot--empty');
  });

  it('publishes --ch-app-bar-height on host and documentElement and updates on resize', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const { root } = await render(<ch-app-bar />);

    expect(observers).toHaveLength(1);
    expect(observers[0].observed.includes(root)).toBe(true);

    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(rectWithHeight(56));
    observers[0].trigger();

    expect(root.style.getPropertyValue('--ch-app-bar-height')).toBe('56px');
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('56px');

    root.remove();
    expect(observers[0].disconnected).toBe(true);
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('');
  });

  it('ref-counts multiple sticky bars and falls back when one is removed or unpinned', async () => {
    vi.stubGlobal('ResizeObserver', FakeResizeObserver);
    const { root: first, waitForChanges } = await render(<ch-app-bar />);
    const second = document.createElement('ch-app-bar');
    (first.parentElement ?? document.body).append(second);
    await waitForChanges();

    expect(observers).toHaveLength(2);
    vi.spyOn(first, 'getBoundingClientRect').mockReturnValue(rectWithHeight(56));
    vi.spyOn(second, 'getBoundingClientRect').mockReturnValue(rectWithHeight(84));
    observers[0].trigger();
    observers[1].trigger();

    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('84px');

    (second as unknown as { sticky: boolean }).sticky = false;
    await waitForChanges();
    expect(second.style.getPropertyValue('--ch-app-bar-height')).toBe('84px');
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('56px');

    (second as unknown as { sticky: boolean }).sticky = true;
    await waitForChanges();
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('84px');

    second.remove();
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('56px');

    first.remove();
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('');
  });

  it('publishes --ch-app-bar-height only on host when sticky is false and falls back without ResizeObserver', async () => {
    vi.stubGlobal('ResizeObserver', undefined);
    const { root } = await render(<ch-app-bar sticky={false} />);

    expect(root.style.getPropertyValue('--ch-app-bar-height')).toBe('0px');
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('');
  });
});
