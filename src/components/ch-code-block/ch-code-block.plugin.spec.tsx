import { render, h, describe, it, expect } from '@stencil/vitest';

import '../ch-copy-button/ch-copy-button';
import { parseLines } from './parse-lines';
import './ch-code-block.tsx';

function copyButton(root: HTMLElement) {
  return root.shadowRoot.querySelector('ch-copy-button') as HTMLElement & { value?: string };
}

// mock-doc does not write the `value` attribute back, and a primitive prop
// is only an attribute the first time; the property is the contract anyway.
function copyValue(root: HTMLElement) {
  return (copyButton(root) as unknown as { value: string }).value;
}

function highlightedLines(root: HTMLElement) {
  return Array.from(root.shadowRoot.querySelectorAll('.code-line')).map(line => line.className.includes('code-row--highlight'));
}

describe('ch-code-block', () => {
  it('renders the code prop line by line and keeps indentation', async () => {
    const { root } = await render(<ch-code-block code={'const a = 1;\n  const b = 2;'} />);
    const lines = Array.from(root.shadowRoot.querySelectorAll('.code-line'));

    expect(lines).toHaveLength(2);
    expect(lines[1].textContent.startsWith('  const b = 2;')).toBe(true);
  });

  it('keeps a trailing newline out of a phantom extra line', async () => {
    const { root } = await render(<ch-code-block code={'a\n'} />);

    expect(root.shadowRoot.querySelectorAll('.code-line')).toHaveLength(2);
  });

  it('parses the highlightLines selection', async () => {
    const { root } = await render(<ch-code-block code={'1\n2\n3\n4\n5'} highlightLines="1,3-4" />);

    expect(highlightedLines(root)).toEqual([true, false, true, true, false]);
  });

  it('ignores invalid highlight selections', async () => {
    const { root } = await render(<ch-code-block code={'1\n2\n3'} highlightLines="0,2-1,x,4-9" />);

    expect(highlightedLines(root)).toEqual([false, false, false]);
  });

  it('renders an aria-hidden, non-selectable gutter', async () => {
    const { root } = await render(<ch-code-block code={'a\nb'} showLineNumbers />);
    const gutter = root.shadowRoot.querySelector('.code-gutter');

    expect(gutter.getAttribute('aria-hidden')).toBe('true');
    expect(Array.from(gutter.querySelectorAll('.code-number')).map(number => number.textContent)).toEqual(['1', '2']);
  });

  it('renders no gutter by default', async () => {
    const { root } = await render(<ch-code-block code={'a\nb'} />);

    expect(root.shadowRoot.querySelector('.code-gutter')).toBeNull();
  });

  it('forwards the code string to the copy button', async () => {
    const { root } = await render(<ch-code-block code="npm i @devschile/chucao" />);

    expect(copyValue(root)).toBe('npm i @devschile/chucao');
  });

  it('floats the copy button without a header and captions it with one', async () => {
    const plain = await render(<ch-code-block code="x" />);
    const titled = await render(<ch-code-block code="x" filename="src/index.ts" language="ts" />);

    expect(plain.root.shadowRoot.querySelector('.code-plain')).not.toBeNull();
    expect(copyButton(plain.root).getAttribute('class')).toContain('code-copy--floating');
    expect(titled.root.shadowRoot.querySelector('figure')).not.toBeNull();
    expect(titled.root.shadowRoot.querySelector('figcaption').textContent).toContain('src/index.ts');
    expect(titled.root.shadowRoot.querySelector('.code-language').textContent).toBe('ts');
    expect(copyButton(titled.root).getAttribute('class')).not.toContain('code-copy--floating');
  });

  it('shows the language in a header even without a filename', async () => {
    const { root } = await render(<ch-code-block code="x" language="bash" />);

    expect(root.shadowRoot.querySelector('figure')).not.toBeNull();
  });

  it('omits the copy button when copyable is false', async () => {
    const { root } = await render(<ch-code-block code="x" copyable={false} />);

    expect(copyButton(root)).toBeNull();
  });

  it('makes the pre keyboard reachable and names it', async () => {
    const { root } = await render(<ch-code-block code="x" filename="src/a.ts" />);
    const pre = root.shadowRoot.querySelector('pre');

    expect(pre.getAttribute('tabindex')).toBe('0');
    expect(pre.getAttribute('role')).toBe('region');
    expect(pre.getAttribute('aria-label')).toBe('src/a.ts');
  });

  it('falls back to a generic name for the region', async () => {
    const { root } = await render(<ch-code-block code="x" />);

    expect(root.shadowRoot.querySelector('pre').getAttribute('aria-label')).toBe('Code snippet');
  });

  it('applies maxHeight and wrap', async () => {
    const { root } = await render(<ch-code-block code="x" maxHeight="320px" wrap />);
    const scroll = root.shadowRoot.querySelector('.code-scroll') as HTMLElement;

    expect(scroll.style.maxHeight).toBe('320px');
    expect(scroll.classList.contains('code-scroll--wrap')).toBe(true);
  });

  it('offers the default slot in code-less mode and reads its text for copying', async () => {
    const { root, waitForChanges } = await render(
      <ch-code-block language="html">
        <code>
          <span class="tok">&lt;ch-kbd keys="Ctrl+K"&gt;</span>
        </code>
      </ch-code-block>,
    );
    const slot = root.shadowRoot.querySelector('pre > code > slot') as HTMLSlotElement;

    // mock-doc never fires `slotchange`, so the handler is driven directly
    // with a slot whose assigned nodes carry the highlighted markup.
    const highlighted = root.querySelector('code > span') as HTMLElement;
    Object.defineProperty(slot, 'assignedNodes', { value: () => [highlighted], configurable: true });
    slot.dispatchEvent(new Event('slotchange'));
    await waitForChanges();

    expect(copyValue(root)).toBe('<ch-kbd keys="Ctrl+K">');
  });

  it('offers the actions slot in the header scaffolding', async () => {
    const { root } = await render(
      <ch-code-block code="x">
        <span slot="actions">acciones</span>
      </ch-code-block>,
    );

    expect(root.shadowRoot.querySelector('slot[name="actions"]')).not.toBeNull();
    expect(root.shadowRoot.innerHTML).toContain('code-probe');
  });
});

describe('parseLines', () => {
  it('expands ranges and single lines', () => {
    expect(Array.from(parseLines('2,5-7'))).toEqual([2, 5, 6, 7]);
  });

  it('dedupes overlapping selections', () => {
    expect(Array.from(parseLines('1-3,2'))).toEqual([1, 2, 3]);
  });

  it('returns nothing for an empty selection', () => {
    expect(parseLines(undefined).size).toBe(0);
    expect(parseLines('').size).toBe(0);
  });

  it('drops reversed ranges, zero and non-numeric segments', () => {
    expect(parseLines('5-2,0,-1,a').size).toBe(0);
  });
});
