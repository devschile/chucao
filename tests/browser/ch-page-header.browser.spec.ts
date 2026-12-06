import { afterEach, describe, expect, it, vi } from 'vitest';
import { cdp, page } from 'vitest/browser';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-page-header.js';

async function mount(attributes = '') {
  const scrollport = document.createElement('div');
  scrollport.style.cssText = 'height: 240px; overflow: auto; padding-inline: 24px;';
  scrollport.innerHTML = `
    <ch-page-header title="Projects" ${attributes}></ch-page-header>
    <div style="height: 800px">Content</div>
  `;
  document.body.append(scrollport);
  const header = scrollport.querySelector('ch-page-header');
  await vi.waitFor(() => expect(header.shadowRoot.querySelector('h1')).not.toBeNull());
  return { scrollport, header };
}

function alphaOf(color: string) {
  const context = document.createElement('canvas').getContext('2d');
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return context.getImageData(0, 0, 1, 1).data[3] / 255;
}

describe('ch-page-header app bar', () => {
  afterEach(async () => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
    await cdp().send('Emulation.setEmulatedMedia', { features: [] });
  });

  it('pins the opt-in header at the top of the scroll container with a translucent blur', async () => {
    const { scrollport, header } = await mount('sticky');
    const style = getComputedStyle(header);

    expect(style.position).toBe('sticky');
    expect(style.top).toBe('0px');
    expect(style.backdropFilter).toBe('blur(10px)');
    scrollport.style.backgroundColor = 'color-mix(in oklab, var(--surface) 80%, transparent)';
    expect(style.backgroundColor).toBe(getComputedStyle(scrollport).backgroundColor);

    scrollport.scrollTop = 120;
    expect(scrollport.scrollTop).toBe(120);
    expect(header.getBoundingClientRect().top).toBeCloseTo(scrollport.getBoundingClientRect().top);
  });

  it('does not pin or bleed the default header', async () => {
    const { header } = await mount();
    header.style.setProperty('--ch-page-header-bleed', '24px');

    const style = getComputedStyle(header);
    expect(style.position).toBe('static');
    expect(style.marginInlineStart).toBe('0px');
    expect(style.backdropFilter).toBe('none');
  });

  it('preserves the default header geometry with sticky alone', async () => {
    const { header: defaultHeader } = await mount();
    const { header: stickyHeader } = await mount('sticky');
    const defaultBox = defaultHeader.getBoundingClientRect();
    const stickyBox = stickyHeader.getBoundingClientRect();
    const stickyTitle = stickyHeader.shadowRoot.querySelector('h1').getBoundingClientRect();

    expect(stickyTitle.left).toBe(stickyBox.left);
    expect(stickyTitle.top).toBe(stickyBox.top);
    expect(stickyBox.width).toBeCloseTo(defaultBox.width);
    expect(stickyBox.height).toBeCloseTo(defaultBox.height);
  });

  it('sizes the default and sticky headers to their content at 390px', async () => {
    const viewport = { width: innerWidth, height: innerHeight };
    await page.viewport(390, 800);
    try {
      const headers = await Promise.all(['', 'sticky'].map(attributes => mount(`description="Recently updated" ${attributes}`)));
      for (const { header } of headers) {
        const text = header.shadowRoot.querySelector('.header-text');
        const linesHeight = Array.from(text.children).reduce((height, line) => height + line.getBoundingClientRect().height, 0);

        expect(text.getBoundingClientRect().height).toBeCloseTo(linesHeight + parseFloat(getComputedStyle(text).rowGap));
        expect(header.getBoundingClientRect().height).toBeLessThan(120);
      }
    } finally {
      await page.viewport(viewport.width, viewport.height);
    }
  });

  it('keeps the title aligned with the content when sticky bleed has no override', async () => {
    const { scrollport, header } = await mount('sticky bleed');

    expect(header.shadowRoot.querySelector('h1').getBoundingClientRect().left).toBeCloseTo(scrollport.lastElementChild.getBoundingClientRect().left);
  });

  it('uses a local stacking order with an optional override', async () => {
    const { scrollport, header } = await mount('sticky');
    scrollport.style.setProperty('--z-index-base', '1000');

    const style = getComputedStyle(header);
    expect(style.zIndex).toBe('1');
    header.style.setProperty('--ch-page-header-z-index', '12');
    expect(style.zIndex).toBe('12');
  });

  it('accepts top and bleed overrides while aligning header content with the scroll content', async () => {
    const { scrollport, header } = await mount('sticky bleed');
    const style = getComputedStyle(header);
    expect(style.marginInlineStart).toBe('0px');

    header.style.setProperty('--ch-page-header-top', '12px');
    header.style.setProperty('--ch-page-header-bleed', '24px');
    expect(style.top).toBe('12px');
    expect(style.marginInlineStart).toBe('-24px');
    expect(style.marginInlineEnd).toBe('-24px');

    scrollport.scrollTop = 120;
    const bounds = scrollport.getBoundingClientRect();
    expect(header.getBoundingClientRect().top).toBeCloseTo(bounds.top + 12);
    expect(header.getBoundingClientRect().left).toBeCloseTo(bounds.left);
    expect(header.shadowRoot.querySelector('h1').getBoundingClientRect().left).toBeCloseTo(scrollport.lastElementChild.getBoundingClientRect().left);
  });

  it.each(['dark', 'light'])('uses an opaque backdrop with reduced transparency in the %s theme', async theme => {
    document.documentElement.dataset.theme = theme;
    await cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-transparency', value: 'reduce' }] });
    expect(matchMedia('(prefers-reduced-transparency: reduce)').matches).toBe(true);
    const { header } = await mount('sticky');
    const style = getComputedStyle(header);

    expect(alphaOf(style.getPropertyValue('--surface'))).toBeLessThan(1);
    expect(alphaOf(style.backgroundColor)).toBe(1);
    expect(style.backdropFilter).toBe('none');
  });

  it('keeps the translucent blur with reduced motion alone', async () => {
    await cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
    expect(matchMedia('(prefers-reduced-motion: reduce)').matches).toBe(true);
    const { scrollport, header } = await mount('sticky');
    scrollport.style.backgroundColor = 'color-mix(in oklab, var(--surface) 80%, transparent)';

    const style = getComputedStyle(header);
    expect(style.backgroundColor).toBe(getComputedStyle(scrollport).backgroundColor);
    expect(style.backdropFilter).toBe('blur(10px)');
  });
});
