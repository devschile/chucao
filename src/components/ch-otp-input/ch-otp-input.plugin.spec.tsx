import { render, h, describe, it, expect } from '@stencil/vitest';
import { vi } from 'vitest';

import './ch-otp-input.tsx';

const type = async (root: HTMLElement & { value: string }, text: string) => {
  const input = root.shadowRoot.querySelector('input') as HTMLInputElement;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
};

describe('ch-otp-input', () => {
  it('renders a single native input with one-time-code autofill', async () => {
    const { root } = await render(<ch-otp-input label="Código" />);

    const inputs = root.shadowRoot.querySelectorAll('input');
    expect(inputs.length).toBe(1);
    expect(inputs[0].getAttribute('autocomplete')).toBe('one-time-code');
    expect(inputs[0].getAttribute('inputmode')).toBe('numeric');
  });

  it('does not render one input per digit', async () => {
    const { root } = await render(<ch-otp-input label="Código" length={8} />);
    expect(root.shadowRoot.querySelectorAll('input').length).toBe(1);
  });

  it('strips non-digits in numeric mode', async () => {
    const { root } = await render(<ch-otp-input label="Código" />);
    await type(root as HTMLElement & { value: string }, '12a3-4');

    const input = root.shadowRoot.querySelector('input') as HTMLInputElement;
    expect(input.value).toBe('1234');
  });

  it('caps the value at the configured length', async () => {
    const { root } = await render(<ch-otp-input label="Código" length={4} />);
    await type(root as HTMLElement & { value: string }, '123456789');

    expect((root.shadowRoot.querySelector('input') as HTMLInputElement).value).toBe('1234');
  });

  it('allows letters when the input mode is text', async () => {
    const { root } = await render(<ch-otp-input label="Código" inputMode="text" />);
    await type(root as HTMLElement & { value: string }, 'ab-12');

    expect((root.shadowRoot.querySelector('input') as HTMLInputElement).value).toBe('ab12');
  });

  it('emits chComplete once, on the transition into a complete code', async () => {
    const { root } = await render(<ch-otp-input label="Código" length={4} />);
    const complete = vi.fn();
    root.addEventListener('chComplete', complete as EventListener);

    await type(root as HTMLElement & { value: string }, '12');
    expect(complete).not.toHaveBeenCalled();

    await type(root as HTMLElement & { value: string }, '1234');
    expect(complete).toHaveBeenCalledTimes(1);

    // Still complete: no second emission.
    await type(root as HTMLElement & { value: string }, '1234');
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it('emits again after the code becomes incomplete and complete again', async () => {
    const { root } = await render(<ch-otp-input label="Código" length={4} />);
    const complete = vi.fn();
    root.addEventListener('chComplete', complete as EventListener);

    await type(root as HTMLElement & { value: string }, '1234');
    await type(root as HTMLElement & { value: string }, '123');
    await type(root as HTMLElement & { value: string }, '1235');

    expect(complete).toHaveBeenCalledTimes(2);
  });

  it('masks the code when secret', async () => {
    const { root } = await render(<ch-otp-input label="Código" secret />);
    expect((root.shadowRoot.querySelector('input') as HTMLInputElement).type).toBe('password');
  });
});
