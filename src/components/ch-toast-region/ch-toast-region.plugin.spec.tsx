import { render, h, describe, it, expect } from '@stencil/vitest';

import './ch-toast-region.tsx';

describe('ch-toast-region', () => {
  it('renders a labelled region landmark', async () => {
    const { root } = await render(<ch-toast-region label="Notificaciones" />);
    const region = root.shadowRoot.querySelector('.region');

    expect(region.getAttribute('role')).toBe('region');
    expect(region.getAttribute('aria-label')).toBe('Notificaciones');
  });

  it('defaults the label and position', async () => {
    const { root } = await render(<ch-toast-region />);
    const region = root.shadowRoot.querySelector('.region');

    expect(region.getAttribute('aria-label')).toBe('Notifications');
    expect(region.className).toContain('region--top-right');
  });

  it('reflects the position prop as a corner class', async () => {
    const { root } = await render(<ch-toast-region position="bottom-left" />);

    expect(root.shadowRoot.querySelector('.region').className).toContain('region--bottom-left');
  });
});
