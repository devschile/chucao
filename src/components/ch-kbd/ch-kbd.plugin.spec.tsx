import { render, h, describe, it, expect } from '@stencil/vitest';

import './ch-kbd.tsx';

function keys(root: HTMLElement) {
  return Array.from(root.shadowRoot.querySelectorAll('.kbd-key')) as HTMLElement[];
}

describe('ch-kbd', () => {
  it('renders the slotted key inside a single kbd', async () => {
    const { root } = await render(<ch-kbd>Esc</ch-kbd>);
    const rendered = keys(root);

    expect(rendered).toHaveLength(1);
    expect(rendered[0].tagName).toBe('KBD');
    expect(rendered[0].querySelector('slot')).not.toBeNull();
  });

  it('splits keys into nested kbd elements with aria-hidden separators', async () => {
    const { root } = await render(<ch-kbd keys="Ctrl+Shift+K"></ch-kbd>);
    const combo = root.shadowRoot.querySelector('.kbd-combo');

    expect(combo.tagName).toBe('KBD');
    expect(keys(root).map(key => key.textContent)).toEqual(['Ctrl', 'Shift', 'K']);
    const separators = Array.from(root.shadowRoot.querySelectorAll('.kbd-sep'));
    expect(separators).toHaveLength(2);
    for (const separator of separators) {
      expect(separator.getAttribute('aria-hidden')).toBe('true');
      expect(separator.textContent).toBe('+');
    }
  });

  it('renders a single key without a combo wrapper', async () => {
    const { root } = await render(<ch-kbd keys="⌘K"></ch-kbd>);

    expect(root.shadowRoot.querySelector('.kbd-combo')).toBeNull();
    expect(keys(root).map(key => key.textContent)).toEqual(['⌘K']);
  });

  it('treats a trailing plus as the plus key', async () => {
    const { root } = await render(<ch-kbd keys="⌘++"></ch-kbd>);

    expect(keys(root).map(key => key.textContent)).toEqual(['⌘', '+']);
    expect(root.shadowRoot.querySelectorAll('.kbd-sep')).toHaveLength(1);
  });

  it('drops empty segments from a malformed shorthand', async () => {
    const { root } = await render(<ch-kbd keys=" Ctrl + K "></ch-kbd>);

    expect(keys(root).map(key => key.textContent)).toEqual(['Ctrl', 'K']);
  });

  it('applies size and variant classes on the host and every key', async () => {
    const { root } = await render(<ch-kbd keys="Ctrl+K" size="sm" variant="subtle"></ch-kbd>);

    expect(root.className).toContain('kbd--sm');
    expect(root.className).toContain('kbd--subtle');
    expect(root.getAttribute('size')).toBe('sm');
    expect(root.getAttribute('variant')).toBe('subtle');
    // mock-doc does not interpolate class strings, so the key's own copy of
    // the modifier is asserted in the browser spec instead.
    expect(keys(root)).toHaveLength(2);
  });

  it('defaults to md and default', async () => {
    const { root } = await render(<ch-kbd>Enter</ch-kbd>);

    expect(root.className).toContain('kbd--md');
    expect(root.className).toContain('kbd--default');
  });

  it('falls back to md and default on an unknown value', async () => {
    const { root } = await render(
      <ch-kbd size={'huge' as 'md'} variant={'loud' as 'subtle'}>
        Enter
      </ch-kbd>,
    );

    expect(root.className).toContain('kbd--md');
    expect(root.className).toContain('kbd--default');
  });
});
