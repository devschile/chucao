import { render, h, describe, it, expect } from '@stencil/vitest';

import './ch-site-footer.tsx';

describe('ch-site-footer', () => {
  it('renders a semantic footer landmark with no hardcoded content', async () => {
    const { root } = await render(<ch-site-footer />);
    const footer = root.shadowRoot.querySelector('footer');

    expect(footer).not.toBeNull();
    expect(footer.hasAttribute('aria-label')).toBe(false);
    expect(footer.textContent).toBe('');
    expect(root.style.getPropertyValue('--ch-site-footer-columns')).toBe('1');
  });

  it('applies aria-label from the label prop and omits an empty label', async () => {
    const named = await render(<ch-site-footer label="Site footer" />);
    expect(named.root.shadowRoot.querySelector('footer').getAttribute('aria-label')).toBe('Site footer');

    const empty = await render(<ch-site-footer label="" />);
    expect(empty.root.shadowRoot.querySelector('footer').hasAttribute('aria-label')).toBe(false);
  });

  it('clamps columns to an integer between 1 and 6 and updates dynamically', async () => {
    const low = await render(<ch-site-footer columns={0} />);
    expect(low.root.style.getPropertyValue('--ch-site-footer-columns')).toBe('1');

    const negative = await render(<ch-site-footer columns={-4} />);
    expect(negative.root.style.getPropertyValue('--ch-site-footer-columns')).toBe('1');

    const high = await render(<ch-site-footer columns={12} />);
    expect(high.root.style.getPropertyValue('--ch-site-footer-columns')).toBe('6');

    const fractional = await render(<ch-site-footer columns={3.9} />);
    expect(fractional.root.style.getPropertyValue('--ch-site-footer-columns')).toBe('3');

    const invalid = await render(<ch-site-footer columns={Number.NaN} />);
    expect(invalid.root.style.getPropertyValue('--ch-site-footer-columns')).toBe('1');

    const host = fractional.root as unknown as { columns: number };
    host.columns = 4;
    await fractional.waitForChanges();
    expect(fractional.root.style.getPropertyValue('--ch-site-footer-columns')).toBe('4');
  });

  it('hides empty slot wrappers, separates legal only when upper slots exist, and reacts to slotchange', async () => {
    const { root, waitForChanges } = await render(
      <ch-site-footer>
        <p slot="legal">MIT License</p>
      </ch-site-footer>,
    );

    const brandWrap = root.shadowRoot.querySelector('.footer-brand');
    const linksWrap = root.shadowRoot.querySelector('.footer-links');
    const legalWrap = root.shadowRoot.querySelector('.footer-legal');

    expect(brandWrap.className).toContain('footer-slot--empty');
    expect(linksWrap.className).toContain('footer-slot--empty');
    expect(legalWrap.className).not.toContain('footer-slot--empty');
    expect(legalWrap.className).not.toContain('footer-legal--separated');

    const linksSlot = root.shadowRoot.querySelector('slot[name="links"]') as HTMLSlotElement;
    const navEl = document.createElement('nav');
    Object.defineProperty(linksSlot, 'assignedNodes', { value: () => [navEl], configurable: true });
    linksSlot.dispatchEvent(new Event('slotchange'));
    await waitForChanges();

    expect(linksWrap.className).not.toContain('footer-slot--empty');
    expect(legalWrap.className).toContain('footer-legal--separated');
  });

  it('exposes brand, links, and legal slots', async () => {
    const { root } = await render(
      <ch-site-footer columns={3}>
        <div slot="brand">Chucao</div>
        <nav slot="links">Docs</nav>
        <p slot="legal">MIT</p>
      </ch-site-footer>,
    );

    expect(root.shadowRoot.querySelector('slot[name="brand"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('slot[name="links"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('slot[name="legal"]')).not.toBeNull();
    expect(root.shadowRoot.querySelector('.footer-brand').className).not.toContain('footer-slot--empty');
    expect(root.shadowRoot.querySelector('.footer-links').className).not.toContain('footer-slot--empty');
    expect(root.shadowRoot.querySelector('.footer-legal').className).toContain('footer-legal--separated');
  });
});
