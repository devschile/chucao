import { afterEach, describe, expect, it, vi } from 'vitest';
import { cdp, page } from 'vitest/browser';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-app-bar.js';
import '/dist/components/ch-page-header.js';

async function mountAppBar(attributes = '', content = '<a slot="brand" href="#top">Chucao</a>') {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `<ch-app-bar ${attributes}>${content}</ch-app-bar>`;
  const bar = wrapper.firstElementChild as HTMLElement;
  document.body.append(bar);
  await vi.waitFor(() => expect(bar.shadowRoot.querySelector('header')).not.toBeNull());
  return bar;
}

function alphaOf(color: string) {
  const context = document.createElement('canvas').getContext('2d');
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3] / 255;
}

describe('ch-app-bar', () => {
  afterEach(async () => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.removeProperty('--ch-app-bar-height');
    await cdp().send('Emulation.setEmulatedMedia', { features: [] });
  });

  it('sticks to the top with a translucent blurred surface by default', async () => {
    const bar = await mountAppBar();
    const probe = document.createElement('div');
    probe.style.backgroundColor = 'color-mix(in oklab, var(--surface) 80%, transparent)';
    document.body.append(probe);

    const style = getComputedStyle(bar);
    expect(style.position).toBe('sticky');
    expect(style.top).toBe('0px');
    expect(style.zIndex).toBe('10');
    expect(style.backdropFilter).toBe('blur(10px)');
    expect(style.backgroundColor).toBe(getComputedStyle(probe).backgroundColor);
  });

  it('uses an opaque surface without blur when blurred is disabled', async () => {
    const bar = await mountAppBar('blurred="false"');
    await vi.waitFor(() => expect(bar.hasAttribute('blurred')).toBe(false));
    const style = getComputedStyle(bar);

    expect(alphaOf(style.backgroundColor)).toBe(1);
    expect(style.backdropFilter).toBe('none');
  });

  it('disables sticky positioning and leaves documentElement height unset when sticky is false', async () => {
    const bar = await mountAppBar('sticky="false"');
    await vi.waitFor(() => {
      expect(bar.hasAttribute('sticky')).toBe(false);
      expect(bar.style.getPropertyValue('--ch-app-bar-height')).not.toBe('');
    });

    expect(getComputedStyle(bar).position).toBe('static');
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('');
  });

  it('exposes brand, nav, and actions slots with aria-label on the header landmark', async () => {
    const bar = await mountAppBar(
      'label="Site header"',
      `
        <a slot="brand" href="/">Chucao</a>
        <nav slot="nav" aria-label="Primary"><a href="/docs">Docs</a></nav>
        <button slot="actions" type="button">Sign in</button>
      `,
    );
    const header = bar.shadowRoot.querySelector('header');
    expect(header.getAttribute('aria-label')).toBe('Site header');
    expect(bar.shadowRoot.querySelector('.app-bar-brand').className).not.toContain('app-bar-slot--empty');
    expect(bar.shadowRoot.querySelector('.app-bar-nav').className).not.toContain('app-bar-slot--empty');
    expect(bar.shadowRoot.querySelector('.app-bar-actions').className).not.toContain('app-bar-slot--empty');
  });

  it.each(['dark', 'light'])('uses an opaque surface with reduced transparency in the %s theme', async theme => {
    document.documentElement.dataset.theme = theme;
    await cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
    expect(matchMedia('(prefers-reduced-transparency: reduce)').matches).toBe(true);

    const bar = await mountAppBar();
    const style = getComputedStyle(bar);
    expect(alphaOf(style.getPropertyValue('--surface'))).toBeLessThan(1);
    expect(alphaOf(style.backgroundColor)).toBe(1);
    expect(style.backdropFilter).toBe('none');
  });

  it('publishes and ref-counts --ch-app-bar-height across two sticky bars', async () => {
    const first = await mountAppBar();
    await vi.waitFor(() => expect(parseFloat(document.documentElement.style.getPropertyValue('--ch-app-bar-height'))).toBeCloseTo(first.getBoundingClientRect().height));
    const firstHeight = first.getBoundingClientRect().height;

    const second = await mountAppBar('style="min-height: 96px"');
    await vi.waitFor(() => expect(parseFloat(document.documentElement.style.getPropertyValue('--ch-app-bar-height'))).toBeCloseTo(second.getBoundingClientRect().height));
    expect(second.getBoundingClientRect().height).toBeGreaterThan(firstHeight);

    second.remove();
    await vi.waitFor(() => expect(parseFloat(document.documentElement.style.getPropertyValue('--ch-app-bar-height'))).toBeCloseTo(firstHeight));

    first.remove();
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('');
  });

  it('coordinates sticky ch-page-header offset beneath ch-app-bar and cleans up on removal', async () => {
    const scrollport = document.createElement('div');
    scrollport.style.cssText = 'height: 280px; overflow: auto;';
    scrollport.innerHTML = `
      <ch-app-bar sticky>
        <a slot="brand" href="#top">Chucao</a>
      </ch-app-bar>
      <ch-page-header sticky title="Documentation"></ch-page-header>
      <div style="height: 900px">Content</div>
    `;
    document.body.append(scrollport);

    const bar = scrollport.querySelector('ch-app-bar');
    const pageHeader = scrollport.querySelector('ch-page-header');
    await vi.waitFor(() => {
      expect(bar.shadowRoot.querySelector('header')).not.toBeNull();
      expect(pageHeader.shadowRoot.querySelector('h1')).not.toBeNull();
    });

    await vi.waitFor(() => expect(parseFloat(document.documentElement.style.getPropertyValue('--ch-app-bar-height'))).toBeCloseTo(bar.getBoundingClientRect().height));
    const barHeight = bar.getBoundingClientRect().height;

    expect(parseFloat(getComputedStyle(pageHeader).top)).toBeCloseTo(barHeight);

    scrollport.scrollTop = 180;
    expect(pageHeader.getBoundingClientRect().top).toBeCloseTo(bar.getBoundingClientRect().bottom, 0);

    pageHeader.style.setProperty('--ch-page-header-top', '12px');
    expect(getComputedStyle(pageHeader).top).toBe('12px');

    pageHeader.style.removeProperty('--ch-page-header-top');
    bar.remove();
    expect(document.documentElement.style.getPropertyValue('--ch-app-bar-height')).toBe('');
    expect(getComputedStyle(pageHeader).top).toBe('0px');
  });

  it('wraps cleanly without horizontal overflow at 390px', async () => {
    const viewport = { width: innerWidth, height: innerHeight };
    await page.viewport(390, 800);
    try {
      await mountAppBar(
        'label="Mobile header"',
        `
          <a slot="brand" href="/">Chucao</a>
          <nav slot="nav" aria-label="Main"><a href="/docs">Docs</a> <a href="/tokens">Tokens</a> <a href="/components">Components</a></nav>
          <button slot="actions" type="button">Account</button>
        `,
      );
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(innerWidth);
    } finally {
      await page.viewport(viewport.width, viewport.height);
    }
  });
});
