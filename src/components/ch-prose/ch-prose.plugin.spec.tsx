import { render, h, describe, it, expect } from '@stencil/vitest';

import './ch-prose.tsx';

describe('ch-prose', () => {
  it('renders in light DOM without a shadow root and applies default classes', async () => {
    const { root } = await render(
      <ch-prose>
        <p>Contenido editorial</p>
      </ch-prose>,
    );

    expect(root.shadowRoot).toBeNull();
    expect(root.className).toContain('ch-prose');
    expect(root.className).toContain('ch-prose--default');
    expect(root.querySelector('p')?.textContent).toBe('Contenido editorial');
  });

  it('applies and reflects measure and tone props', async () => {
    const { root } = await render(
      <ch-prose measure="narrow" tone="muted">
        <p>Nota legal</p>
      </ch-prose>,
    );

    expect(root.getAttribute('measure')).toBe('narrow');
    expect(root.getAttribute('tone')).toBe('muted');
    expect(root.className).toContain('ch-prose--narrow');
    expect(root.className).toContain('ch-prose--muted');
  });

  it('supports wide measure', async () => {
    const { root } = await render(
      <ch-prose measure="wide">
        <p>Bloque amplio</p>
      </ch-prose>,
    );

    expect(root.getAttribute('measure')).toBe('wide');
    expect(root.className).toContain('ch-prose--wide');
  });

  it('falls back to default measure and tone for unknown values', async () => {
    const { root } = await render(
      <ch-prose measure={'full' as 'default'} tone={'loud' as 'muted'}>
        <p>Contenido</p>
      </ch-prose>,
    );

    expect(root.className).toContain('ch-prose--default');
    expect(root.className).not.toContain('ch-prose--full');
    expect(root.className).not.toContain('ch-prose--loud');
    expect(root.className).not.toContain('ch-prose--muted');
  });

  it('preserves consumer markup without inserting headings', async () => {
    const { root } = await render(
      <ch-prose>
        <p>Sin encabezados</p>
        <ul>
          <li>Uno</li>
          <li>Dos</li>
        </ul>
      </ch-prose>,
    );

    expect(root.querySelectorAll('h1, h2, h3, h4, h5, h6')).toHaveLength(0);
    expect(root.querySelectorAll('li')).toHaveLength(2);
  });
});
