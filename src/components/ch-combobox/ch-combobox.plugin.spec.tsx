import { render, h, describe, it, expect } from '@stencil/vitest';
import { vi } from 'vitest';

import './ch-combobox.tsx';

const options = [
  { label: 'Aurora SpA', value: 'aurora' },
  { label: 'Bosque Ltda', value: 'bosque' },
  { label: 'Cóndor SpA', value: 'condor' },
];

const type = (root: HTMLElement & { shadowRoot: ShadowRoot }, text: string) => {
  const input = root.shadowRoot.querySelector('.input') as HTMLInputElement;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

const key = (root: HTMLElement & { shadowRoot: ShadowRoot }, k: string) => {
  (root.shadowRoot.querySelector('.input') as HTMLInputElement).dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
};

describe('ch-combobox', () => {
  it('renders a native input with the combobox role, not a wrapper', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} />);

    const input = root.shadowRoot.querySelector('.input') as HTMLInputElement;
    expect(input.tagName).toBe('INPUT');
    expect(input.getAttribute('role')).toBe('combobox');
    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect(input.getAttribute('aria-controls')).not.toBeNull();
  });

  it('does not render ch-input', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} />);
    expect(root.shadowRoot.querySelector('ch-input')).toBeNull();
  });

  it('filters the list as the user types', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} />);
    type(root as HTMLElement & { shadowRoot: ShadowRoot }, 'bos');

    const shown = Array.from(root.shadowRoot.querySelectorAll('[role="option"]')).map(o => o.textContent);
    expect(shown).toEqual(['Bosque Ltda']);
  });

  it('reports the raw query to the consumer', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} />);
    const spy = vi.fn();
    root.addEventListener('chFilter', spy as EventListener);

    type(root as HTMLElement & { shadowRoot: ShadowRoot }, 'con');

    expect(spy).toHaveBeenCalledWith(expect.objectContaining({ detail: 'con' }));
  });

  it('commits the option under the keyboard cursor with Enter', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} />);
    const spy = vi.fn();
    root.addEventListener('chChange', spy as EventListener);

    (root.shadowRoot.querySelector('.input') as HTMLInputElement).dispatchEvent(new Event('focus', { bubbles: true }));
    key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'ArrowDown');
    key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'Enter');

    expect((spy.mock.calls[0][0] as CustomEvent).detail).toBe('aurora');
  });

  it('wraps the active option at both ends', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} />);
    (root.shadowRoot.querySelector('.input') as HTMLInputElement).dispatchEvent(new Event('focus', { bubbles: true }));
    key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'ArrowUp');

    const active = root.shadowRoot.querySelector('.listbox__option--active');
    expect(active.textContent).toBe('Cóndor SpA');
  });

  it('closes the list on Escape without clearing the value', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} value="bosque" />);
    const input = root.shadowRoot.querySelector('.input') as HTMLInputElement;
    input.dispatchEvent(new Event('focus', { bubbles: true }));

    key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'Escape');

    expect(input.getAttribute('aria-expanded')).toBe('false');
    expect((root as unknown as { value: string }).value).toBe('bosque');
  });

  it('marks an empty required field invalid', async () => {
    const { root } = await render(<ch-combobox label="Cliente" options={options} required invalid errorMessage="Elige un cliente" />);
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(root.shadowRoot.querySelector('.input').getAttribute('aria-invalid')).toBe('true');
    expect(root.shadowRoot.querySelector('.error').textContent).toBe('Elige un cliente');
  });

  describe('multiple', () => {
    it('adds each pick and keeps the value an array', async () => {
      const { root } = await render(<ch-combobox label="Clientes" options={options} multiple />);
      const spy = vi.fn();
      root.addEventListener('chChange', spy as EventListener);

      (root.shadowRoot.querySelector('.input') as HTMLInputElement).dispatchEvent(new Event('focus', { bubbles: true }));
      key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'ArrowDown');
      key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'Enter');
      key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'Enter');

      expect((root as unknown as { value: string[] }).value).toEqual(['aurora', 'bosque']);
    });

    it('renders a removable chip per chosen value', async () => {
      const { root } = await render(<ch-combobox label="Clientes" options={options} multiple value={['aurora', 'condor']} />);

      const chips = Array.from(root.shadowRoot.querySelectorAll('.chip__label')).map(c => c.textContent);
      expect(chips).toEqual(['Aurora SpA', 'Cóndor SpA']);
      expect(root.shadowRoot.querySelectorAll('.chip__remove').length).toBe(2);
    });

    it('removes a value when its chip is dismissed', async () => {
      const { root } = await render(<ch-combobox label="Clientes" options={options} multiple value={['aurora', 'condor']} />);

      (root.shadowRoot.querySelector('.chip__remove') as HTMLButtonElement).click();

      expect((root as unknown as { value: string[] }).value).toEqual(['condor']);
    });

    it('removes the last value on Backspace when the query is empty', async () => {
      const { root } = await render(<ch-combobox label="Clientes" options={options} multiple value={['aurora', 'bosque']} />);
      (root.shadowRoot.querySelector('.input') as HTMLInputElement).dispatchEvent(new Event('focus', { bubbles: true }));

      key(root as HTMLElement & { shadowRoot: ShadowRoot }, 'Backspace');

      expect((root as unknown as { value: string[] }).value).toEqual(['aurora']);
    });

    it('drops already-chosen options from the list', async () => {
      const { root } = await render(<ch-combobox label="Clientes" options={options} multiple value={['aurora']} />);
      (root.shadowRoot.querySelector('.input') as HTMLInputElement).dispatchEvent(new Event('focus', { bubbles: true }));

      const shown = Array.from(root.shadowRoot.querySelectorAll('[role="option"]')).map(o => o.textContent);
      expect(shown).toEqual(['Bosque Ltda', 'Cóndor SpA']);
    });

    it('marks the list as multi-selectable', async () => {
      const { root } = await render(<ch-combobox label="Clientes" options={options} multiple />);
      expect(root.shadowRoot.querySelector('[role="listbox"]').getAttribute('aria-multiselectable')).toBe('true');
    });
  });
});
