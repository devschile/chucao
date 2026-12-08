import { describe, it, expect, beforeEach, vi } from 'vitest';
// The component stylesheets read the design tokens as custom properties, and
// only chucao.css defines them on the page.
import '/dist/chucao/chucao.css';
import '/dist/components/ch-button.js';
import '/dist/components/ch-code-block.js';
import '/dist/components/ch-copy-button.js';

/**
 * These specs run against the real dist build. mock-doc cannot measure
 * overflow, selection or computed styles, so the layout claims of
 * ch-code-block — horizontal scroll, the unselectable gutter, the keyboard
 * reachable region and the themed surface — are verified here.
 */

const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))));

const LONG_LINE = 'const respuesta = await fetch("https://api.devschile.cl/v1/contribuyentes?limit=100&order=desc&sort=recientes");';

async function mount(attrs = '', content = '', width = '') {
  await customElements.whenDefined('ch-code-block');
  // The owned font may still be loading on a cold run, which changes metrics.
  await document.fonts.ready;
  const host = document.createElement('div');
  if (width) {
    host.style.width = width;
  }
  host.innerHTML = `<ch-code-block ${attrs}>${content}</ch-code-block>`;
  document.body.append(host);
  await settle();
  const element = host.querySelector('ch-code-block') as HTMLElement;
  return { host, element, shadow: element.shadowRoot! };
}

function copyButton(element: HTMLElement) {
  return element.shadowRoot!.querySelector('ch-copy-button') as HTMLElement;
}

function region(element: HTMLElement) {
  return element.shadowRoot!.querySelector('pre') as HTMLPreElement;
}

describe('ch-code-block (browser)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('scrolls horizontally instead of overflowing its container', async () => {
    const { element } = await mount(`code="${LONG_LINE}"`, '', '15rem');
    const scroll = element.shadowRoot!.querySelector('.code-scroll') as HTMLElement;

    await settle();
    expect(scroll.clientWidth).toBeLessThan(250);
    expect(scroll.scrollWidth).toBeGreaterThan(scroll.clientWidth);
    expect(scroll.getBoundingClientRect().width).toBeLessThanOrEqual(288);
  });

  it('wraps the same code with the wrap attribute', async () => {
    const { element } = await mount(`code="${LONG_LINE}" wrap`, '', '18rem');
    const scroll = element.shadowRoot!.querySelector('.code-scroll') as HTMLElement;

    await settle();
    expect(scroll.scrollWidth).toBeLessThanOrEqual(scroll.clientWidth + 1);
    expect(getComputedStyle(region(element)).whiteSpace).toBe('pre-wrap');
  });

  it('keeps line numbers out of the text selection', async () => {
    const { element } = await mount(`code="const a = 1;&#10;const b = 2;" show-line-numbers`);
    const gutter = element.shadowRoot!.querySelector('.code-gutter') as HTMLElement;

    expect(getComputedStyle(gutter).userSelect).toBe('none');
    expect(gutter.getAttribute('aria-hidden')).toBe('true');
  });

  it('focuses the pre and keeps the visible focus ring', async () => {
    const { element } = await mount(`code="${LONG_LINE}"`, '', '18rem');
    const pre = region(element);

    pre.focus();
    expect(element.shadowRoot!.activeElement).toBe(pre);
    // Chromium reports the used value, so the token is read back from the host.
    expect(getComputedStyle(document.documentElement).getPropertyValue('--focus-outline-width').trim()).toBe('2px');
    expect(getComputedStyle(pre).outlineOffset).toBe('-2px');
    expect(getComputedStyle(pre).outlineStyle).toBe('solid');
  });

  it('constrains the height with max-height', async () => {
    const code = Array.from({ length: 40 }, (_, index) => `const linea${index} = ${index};`).join('&#10;');
    const { element } = await mount(`code="${code}" max-height="120px"`);
    const scroll = element.shadowRoot!.querySelector('.code-scroll') as HTMLElement;

    expect(scroll.clientHeight).toBeLessThanOrEqual(120);
    expect(scroll.scrollHeight).toBeGreaterThan(scroll.clientHeight);
  });

  it('copies the code prop through the composed copy button', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const original = navigator.clipboard;
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
    try {
      const { element } = await mount('code="pnpm install @devschile/chucao"');
      const inner = copyButton(element).shadowRoot!.querySelector('ch-button')!.shadowRoot!.querySelector('button') as HTMLButtonElement;

      inner.click();
      await settle();

      expect(writeText).toHaveBeenCalledWith('pnpm install @devschile/chucao');
    } finally {
      Object.defineProperty(globalThis.navigator, 'clipboard', { value: original, configurable: true });
    }
  });

  it('copies clean text from slotted highlighted markup', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const original = navigator.clipboard;
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
    try {
      const { element } = await mount('language="html"', '<code><span style="color: red">&lt;ch-button</span> variant="primary"&gt;Guardar&lt;/ch-button&gt;</code>');
      await settle();
      const inner = copyButton(element).shadowRoot!.querySelector('ch-button')!.shadowRoot!.querySelector('button') as HTMLButtonElement;

      inner.click();
      await settle();

      expect(writeText).toHaveBeenCalledWith('<ch-button variant="primary">Guardar</ch-button>');
    } finally {
      Object.defineProperty(globalThis.navigator, 'clipboard', { value: original, configurable: true });
    }
  });

  it('paints the surface from the theme tokens in both themes', async () => {
    const { element } = await mount('code="x" filename="a.ts"');
    const figure = element.shadowRoot!.querySelector('.code-figure') as HTMLElement;
    const dark = getComputedStyle(figure).backgroundColor;

    document.documentElement.setAttribute('data-theme', 'light');
    try {
      const light = getComputedStyle(figure).backgroundColor;
      const text = getComputedStyle(document.documentElement).getPropertyValue('--color-text-primary').trim();

      expect(dark).not.toBe('rgba(0, 0, 0, 0)');
      expect(dark).not.toBe(light);
      // The light theme only lands on the page if chucao.css is loaded.
      expect(text).toBe('#1c1433');
    } finally {
      document.documentElement.removeAttribute('data-theme');
    }
  });

  it('throws the caption into the header bar next to the copy button', async () => {
    const { element } = await mount('code="x" filename="src/index.ts" language="ts"', '<ch-button slot="actions" size="sm" variant="ghost">Abrir</ch-button>');
    await settle();
    const caption = element.shadowRoot!.querySelector('figcaption') as HTMLElement;
    const floating = copyButton(element).classList.contains('code-copy--floating');

    expect(floating).toBe(false);
    expect(caption.getBoundingClientRect().width).toBeGreaterThan(0);
    // The actions slot is rendered once outside the caption, so its consumer
    // buttons land in the caption row by `display: contents` rather than by
    // living inside the figcaption.
    const actions = element.shadowRoot!.querySelector('.code-probe') as HTMLElement;
    expect(getComputedStyle(actions).display).toBe('contents');
    expect(actions.querySelector('slot[name="actions"]')).not.toBeNull();
  });
});
