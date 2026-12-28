import { afterEach, describe, expect, it, vi } from 'vitest';
import { cdp } from 'vitest/browser';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-prose.js';

const SAMPLE_HTML = `
  <h1>Heading 1</h1>
  <h2>Heading 2</h2>
  <h3>Heading 3</h3>
  <h4>Heading 4</h4>
  <p>Paragraph with <a href="https://devschile.cl">a prose link</a> and <code>inline code</code>.</p>
  <ul><li>Unordered item</li></ul>
  <ol><li>Ordered item</li></ol>
  <blockquote>Quoted text</blockquote>
  <pre><code>const answer = 42;</code></pre>
  <hr />
  <table>
    <thead><tr><th>Token</th><th>Value</th></tr></thead>
    <tbody><tr><td>measure</td><td>65ch</td></tr></tbody>
  </table>
`;

async function mount(attributes = '', content = SAMPLE_HTML) {
  const prose = document.createElement('ch-prose');
  if (attributes) {
    for (const pair of attributes.split(' ')) {
      const [name, value] = pair.split('=');
      prose.setAttribute(name, value.replace(/^"|"$/g, ''));
    }
  }
  prose.innerHTML = content;
  document.body.append(prose);
  await vi.waitFor(() => expect(prose.classList.contains('ch-prose')).toBe(true));
  return prose;
}

describe('ch-prose', () => {
  afterEach(async () => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
    await cdp().send('Emulation.setEmulatedMedia', { features: [] });
  });

  it('renders nested semantic HTML in light DOM with token-based styles', async () => {
    const prose = await mount();

    expect(prose.shadowRoot).toBeNull();
    expect(getComputedStyle(prose).display).toBe('block');
    expect(getComputedStyle(prose).fontFamily).toContain('Fira Sans');

    for (const tag of ['h1', 'h2', 'h3', 'h4']) {
      const heading = prose.querySelector(tag);
      expect(getComputedStyle(heading).fontFamily).toContain('Inconsolata');
      expect(getComputedStyle(heading).fontWeight).toBe('700');
    }

    const firstHeading = prose.querySelector('h1');
    const paragraph = prose.querySelector('p');
    const link = prose.querySelector('a');
    const inlineCode = prose.querySelector('p code');
    const pre = prose.querySelector('pre');
    const preCode = prose.querySelector('pre code');
    const quote = prose.querySelector('blockquote');
    const divider = prose.querySelector('hr');
    const list = prose.querySelector('ul');
    const ordered = prose.querySelector('ol');
    const table = prose.querySelector('table');
    const th = prose.querySelector('th');
    const td = prose.querySelector('td');

    expect(getComputedStyle(firstHeading).marginTop).toBe('0px');
    expect(parseFloat(getComputedStyle(paragraph).marginTop)).toBeGreaterThan(0);
    expect(getComputedStyle(link).textDecorationLine).toBe('underline');
    expect(getComputedStyle(link).fontWeight).toBe('600');
    expect(getComputedStyle(inlineCode).fontFamily).toContain('Inconsolata');
    expect(getComputedStyle(inlineCode).borderTopWidth).toBe('1px');
    expect(getComputedStyle(pre).overflowX).toBe('auto');
    expect(getComputedStyle(preCode).backgroundColor).toBe('rgba(0, 0, 0, 0)');
    expect(getComputedStyle(preCode).borderTopWidth).toBe('0px');
    expect(getComputedStyle(preCode).paddingTop).toBe('0px');
    expect(getComputedStyle(quote).borderInlineStartWidth).toBe('3px');
    expect(getComputedStyle(divider).borderTopWidth).toBe('1px');
    expect(parseFloat(getComputedStyle(list).paddingInlineStart)).toBeGreaterThan(0);
    expect(parseFloat(getComputedStyle(ordered).paddingInlineStart)).toBeGreaterThan(0);
    expect(getComputedStyle(table).borderCollapse).toBe('collapse');
    expect(getComputedStyle(th).fontWeight).toBe('600');
    expect(getComputedStyle(th).textAlign).toBe('left');
    expect(getComputedStyle(td).borderBottomWidth).toBe('1px');
  });

  it('scales max-width across narrow, default, and wide measures', async () => {
    const narrow = await mount('measure="narrow"', '<p>Narrow</p>');
    const standard = await mount('measure="default"', '<p>Default</p>');
    const wide = await mount('measure="wide"', '<p>Wide</p>');

    const narrowWidth = parseFloat(getComputedStyle(narrow).maxWidth);
    const defaultWidth = parseFloat(getComputedStyle(standard).maxWidth);
    const wideWidth = parseFloat(getComputedStyle(wide).maxWidth);

    expect(narrowWidth).toBeLessThan(defaultWidth);
    expect(defaultWidth).toBeLessThan(wideWidth);
  });

  it('applies muted tone and adapts colors across dark and light themes', async () => {
    const prose = await mount('tone="muted"', '<h2>Heading</h2><p>Muted body</p><a href="https://devschile.cl">Link</a>');
    const darkMutedColor = getComputedStyle(prose).color;
    const darkLinkColor = getComputedStyle(prose.querySelector('a')).color;
    expect(getComputedStyle(prose.querySelector('h2')).color).toBe(darkMutedColor);

    document.documentElement.dataset.theme = 'light';
    const lightMutedColor = getComputedStyle(prose).color;
    const lightLinkColor = getComputedStyle(prose.querySelector('a')).color;

    expect(lightMutedColor).not.toBe(darkMutedColor);
    expect(lightLinkColor).not.toBe(darkLinkColor);
  });

  it('never inserts headings when consumer HTML has none', async () => {
    const prose = await mount('', '<p>Solo párrafo.</p>');
    expect(prose.querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(0);
  });

  it('keeps prose styles intact under forced-colors mode', async () => {
    await cdp().send('Emulation.setEmulatedMedia', { features: [{ name: 'forced-colors', value: 'active' }] });
    const prose = await mount();
    const quote = prose.querySelector('blockquote');
    const divider = prose.querySelector('hr');

    expect(getComputedStyle(quote).borderInlineStartWidth).toBe('3px');
    expect(getComputedStyle(divider).borderTopWidth).toBe('1px');
  });
});
