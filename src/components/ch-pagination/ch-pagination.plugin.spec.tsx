import { render, h, describe, it, expect } from '@stencil/vitest';
import { vi } from 'vitest';

import './ch-pagination.tsx';

describe('ch-pagination', () => {
  it('summarises the visible range', async () => {
    const { root } = await render(<ch-pagination page={2} pageSize={10} total={45} />);

    expect(root.shadowRoot.querySelector('.pager__summary').textContent).toBe('11–20 of 45');
  });

  it('shortens the last page', async () => {
    const { root } = await render(<ch-pagination page={5} pageSize={10} total={45} />);

    expect(root.shadowRoot.querySelector('.pager__summary').textContent).toBe('41–45 of 45');
  });

  it('disables previous on the first page and next on the last', async () => {
    const first = await render(<ch-pagination page={1} pageSize={10} total={45} />);
    // mock-doc does not reflect a boolean attribute onto the property.
    const buttons = first.root.shadowRoot.querySelectorAll('button');
    expect(buttons[0].hasAttribute('disabled')).toBe(true);
    expect(buttons[1].hasAttribute('disabled')).toBe(false);

    const last = await render(<ch-pagination page={5} pageSize={10} total={45} />);
    const lastButtons = last.root.shadowRoot.querySelectorAll('button');
    expect(lastButtons[0].hasAttribute('disabled')).toBe(false);
    expect(lastButtons[1].hasAttribute('disabled')).toBe(true);
  });

  it('emits the requested page without moving itself', async () => {
    const { root } = await render(<ch-pagination page={1} pageSize={10} total={45} />);
    const spy = vi.fn();
    root.addEventListener('chPageChange', spy as EventListener);

    (root.shadowRoot.querySelectorAll('button')[1] as HTMLButtonElement).click();

    expect(spy).toHaveBeenCalledTimes(1);
    expect((spy.mock.calls[0][0] as CustomEvent).detail).toEqual({ page: 2, pageSize: 10 });
  });

  it('emits nothing at the boundaries', async () => {
    const { root } = await render(<ch-pagination page={1} pageSize={10} total={10} />);
    const spy = vi.fn();
    root.addEventListener('chPageChange', spy as EventListener);

    const buttons = root.shadowRoot.querySelectorAll('button');
    (buttons[0] as HTMLButtonElement).click();
    (buttons[1] as HTMLButtonElement).click();

    expect(spy).not.toHaveBeenCalled();
  });

  it('renders an empty, disabled pager when there is no data', async () => {
    const { root } = await render(<ch-pagination page={1} pageSize={10} total={0} />);

    expect(root.shadowRoot.querySelector('.pager__summary').textContent).toBe('No results');
    const buttons = root.shadowRoot.querySelectorAll('button');
    expect(buttons[0].hasAttribute('disabled')).toBe(true);
    expect(buttons[1].hasAttribute('disabled')).toBe(true);
  });

  it('names the navigation landmark', async () => {
    const { root } = await render(<ch-pagination page={1} total={5} label="Resultados" />);

    expect(root.shadowRoot.querySelector('nav').getAttribute('aria-label')).toBe('Resultados');
  });

  it('localizes the summary and the button names', async () => {
    const { root } = await render(
      <ch-pagination
        page={2}
        pageSize={10}
        total={45}
        prevLabel="Página anterior"
        nextLabel="Página siguiente"
        summaryTemplate="{first} a {last} de {total} facturas"
      />,
    );

    expect(root.shadowRoot.querySelector('.pager__summary').textContent).toBe('11 a 20 de 45 facturas');
    const buttons = root.shadowRoot.querySelectorAll('button');
    expect(buttons[0].getAttribute('aria-label')).toBe('Página anterior');
    expect(buttons[1].getAttribute('aria-label')).toBe('Página siguiente');
  });

  it('uses emptyLabel when there are no rows', async () => {
    const { root } = await render(<ch-pagination page={1} pageSize={10} total={0} emptyLabel="Sin resultados" />);

    expect(root.shadowRoot.querySelector('.pager__summary').textContent).toBe('Sin resultados');
  });
});
