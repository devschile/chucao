import { afterEach, describe, expect, it, vi } from 'vitest';
import { page } from 'vitest/browser';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-site-footer.js';

async function mountFooter(markup: string) {
  const host = document.createElement('div');
  host.innerHTML = markup;
  const footer = host.firstElementChild as HTMLElement;
  document.body.append(footer);
  await vi.waitFor(() => expect(footer.shadowRoot.querySelector('footer')).not.toBeNull());
  return footer;
}

function settle() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))));
}

function columnCount(footer: HTMLElement) {
  const links = footer.shadowRoot.querySelector('.footer-links');
  return getComputedStyle(links).gridTemplateColumns.split(' ').length;
}

describe('ch-site-footer', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('renders an empty semantic footer landmark with collapsed slot wrappers', async () => {
    const footer = await mountFooter('<ch-site-footer></ch-site-footer>');
    const landmark = footer.shadowRoot.querySelector('footer');

    expect(landmark).not.toBeNull();
    expect(landmark.hasAttribute('aria-label')).toBe(false);
    expect(getComputedStyle(footer.shadowRoot.querySelector('.footer-brand')).display).toBe('none');
    expect(getComputedStyle(footer.shadowRoot.querySelector('.footer-links')).display).toBe('none');
    expect(getComputedStyle(footer.shadowRoot.querySelector('.footer-legal')).display).toBe('none');
  });

  it('renders multi-column links on desktop and collapses to a single column at 390px without overflow', async () => {
    const viewport = { width: innerWidth, height: innerHeight };
    try {
      await page.viewport(1024, 800);
      await settle();
      const footer = await mountFooter(`
        <ch-site-footer columns="3" label="Site footer">
          <div slot="brand">
            <strong>Chucao</strong>
            <p>devsChile design system</p>
          </div>
          <nav slot="links" aria-label="Docs"><a href="/docs">Documentation</a></nav>
          <nav slot="links" aria-label="Community"><a href="/community">Community</a></nav>
          <nav slot="links" aria-label="Source"><a href="/github">GitHub</a></nav>
          <p slot="legal">MIT License</p>
        </ch-site-footer>
      `);

      expect(footer.shadowRoot.querySelector('footer').getAttribute('aria-label')).toBe('Site footer');
      expect(columnCount(footer)).toBe(3);

      await page.viewport(390, 800);
      await settle();
      expect(columnCount(footer)).toBe(1);
      expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(innerWidth);
    } finally {
      await page.viewport(viewport.width, viewport.height);
    }
  });

  it('clamps columns below 1 and above 6 in the rendered grid', async () => {
    const viewport = { width: innerWidth, height: innerHeight };
    try {
      await page.viewport(1024, 800);
      await settle();
      const low = await mountFooter(`
        <ch-site-footer columns="0">
          <nav slot="links"><a href="/a">A</a></nav>
        </ch-site-footer>
      `);
      const high = await mountFooter(`
        <ch-site-footer columns="10">
          <nav slot="links"><a href="/a">A</a></nav>
        </ch-site-footer>
      `);

      expect(columnCount(low)).toBe(1);
      expect(columnCount(high)).toBe(6);
    } finally {
      await page.viewport(viewport.width, viewport.height);
    }
  });

  it('reacts when slotted link content is appended dynamically', async () => {
    const footer = await mountFooter('<ch-site-footer columns="2"></ch-site-footer>');
    const linksWrap = footer.shadowRoot.querySelector('.footer-links');
    expect(getComputedStyle(linksWrap).display).toBe('none');

    const nav = document.createElement('nav');
    nav.setAttribute('slot', 'links');
    nav.innerHTML = '<a href="/docs">Docs</a>';
    footer.append(nav);

    await vi.waitFor(() => expect(getComputedStyle(linksWrap).display).toBe('grid'));
  });
});
