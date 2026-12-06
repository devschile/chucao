import { afterEach, describe, expect, it, vi } from 'vitest';
import { cdp } from 'vitest/browser';
import '/dist/components/ch-page-header.js';

async function mount(attributes = '') {
  const scrollport = document.createElement('div');
  scrollport.style.cssText = 'height: 240px; overflow: auto; padding-inline: 24px; --surface: #204060; --effect-blur: 10px; --spacing-2xl: 16px;';
  scrollport.innerHTML = `
    <ch-page-header title="Projects" ${attributes}></ch-page-header>
    <div style="height: 800px">Content</div>
  `;
  document.body.append(scrollport);
  const header = scrollport.querySelector('ch-page-header');
  await vi.waitFor(() => expect(header.shadowRoot.querySelector('h1')).not.toBeNull());
  return { scrollport, header };
}

describe('ch-page-header app bar', () => {
  afterEach(async () => {
    document.body.innerHTML = '';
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

  it.each(['prefers-reduced-transparency', 'prefers-reduced-motion'])('uses an opaque backdrop with %s', async name => {
    await cdp().send('Emulation.setEmulatedMedia', { features: [{ name, value: 'reduce' }] });
    expect(matchMedia(`(${name}: reduce)`).matches).toBe(true);
    const { header } = await mount('sticky');
    const style = getComputedStyle(header);

    expect(style.backgroundColor).toBe('rgb(32, 64, 96)');
    expect(style.backdropFilter).toBe('none');
  });
});
