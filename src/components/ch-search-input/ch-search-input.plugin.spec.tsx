import { render, h, describe, it, expect, vi, afterEach } from '@stencil/vitest';

import './ch-search-input.tsx';

describe('ch-search-input', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders a search input with leading search icon and no clear button when empty', async () => {
    const { root } = await render(<ch-search-input placeholder="Buscar..." />);
    const input = root.shadowRoot!.querySelector('input') as HTMLInputElement;
    const icon = root.shadowRoot!.querySelector('.search-icon svg');

    expect(input.getAttribute('type')).toBe('search');
    expect(input.getAttribute('placeholder')).toBe('Buscar...');
    expect(icon).not.toBeNull();
    expect(icon!.getAttribute('aria-hidden')).toBe('true');
    expect(root.shadowRoot!.querySelector('button.clear')).toBeNull();
    expect(root.shadowRoot!.querySelector('label')).toBeNull();
  });

  it('renders an associated label when the label prop is set', async () => {
    const { root } = await render(<ch-search-input label="Buscar componentes" />);
    const label = root.shadowRoot!.querySelector('label');
    const input = root.shadowRoot!.querySelector('input');

    expect(label?.textContent).toBe('Buscar componentes');
    expect(input?.id).toBeTruthy();
    expect(label?.getAttribute('for')).toBe(input?.id);
  });

  it('shows the clear button only when non-empty and enabled', async () => {
    const withValue = await render(<ch-search-input value="chucao" clearLabel="Borrar filtro" />);
    const clearButton = withValue.root.shadowRoot!.querySelector('button.clear') as HTMLButtonElement;

    expect(clearButton).not.toBeNull();
    expect(clearButton.getAttribute('type')).toBe('button');
    expect(clearButton.getAttribute('aria-label')).toBe('Borrar filtro');

    const disabled = await render(<ch-search-input value="chucao" disabled />);
    expect(disabled.root.shadowRoot!.querySelector('button.clear')).toBeNull();
    expect(disabled.root.shadowRoot!.querySelector('input')!.hasAttribute('disabled')).toBe(true);
  });

  it('emits chInput and chChange immediately and respects trim', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(<ch-search-input trim />);
    const inputSpy = spyOnEvent('chInput');
    const changeSpy = spyOnEvent('chChange');
    const input = root.shadowRoot!.querySelector('input') as HTMLInputElement;

    input.value = '  huemul  ';
    input.dispatchEvent(new Event('input'));
    await waitForChanges();

    expect((root as unknown as { value: string }).value).toBe('  huemul  ');
    expect(inputSpy).toHaveReceivedEventDetail('huemul');

    input.dispatchEvent(new Event('change'));
    await waitForChanges();

    expect(changeSpy).toHaveReceivedEventDetail('huemul');
  });

  it('debounces chInput emissions and collapses rapid keystrokes', async () => {
    const { root, spyOnEvent } = await render(<ch-search-input debounce={200} />);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const inputSpy = spyOnEvent('chInput');
    const input = root.shadowRoot!.querySelector('input') as HTMLInputElement;

    input.value = 'c';
    input.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(100);
    input.value = 'ch';
    input.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(199);

    expect((root as unknown as { value: string }).value).toBe('ch');
    expect(inputSpy).not.toHaveReceivedEvent();

    vi.advanceTimersByTime(1);

    expect(inputSpy).toHaveReceivedEventTimes(1);
    expect(inputSpy).toHaveReceivedEventDetail('ch');
  });

  it('clears value, cancels pending debounce, emits chInput and chClear, and refocuses on clear button click', async () => {
    const { root, spyOnEvent } = await render(<ch-search-input value="chucao" debounce={300} />);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const inputSpy = spyOnEvent('chInput');
    const clearSpy = spyOnEvent('chClear');
    const input = root.shadowRoot!.querySelector('input') as HTMLInputElement;
    const focusSpy = vi.spyOn(input, 'focus');
    const clearButton = root.shadowRoot!.querySelector('button.clear') as HTMLButtonElement;

    input.value = 'pendiente';
    input.dispatchEvent(new Event('input'));
    clearButton.click();
    vi.advanceTimersByTime(500);

    expect((root as unknown as { value: string }).value).toBe('');
    expect(input.value).toBe('');
    expect(inputSpy).toHaveReceivedEventTimes(1);
    expect(inputSpy).toHaveReceivedEventDetail('');
    expect(clearSpy).toHaveReceivedEventTimes(1);
    expect(focusSpy).toHaveBeenCalledTimes(1);
  });

  it('clears on Escape when non-empty and enabled, preventing default', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(<ch-search-input value="filtro" />);
    const inputSpy = spyOnEvent('chInput');
    const clearSpy = spyOnEvent('chClear');
    const input = root.shadowRoot!.querySelector('input') as HTMLInputElement;
    const focusSpy = vi.spyOn(input, 'focus');

    const escEvent = new KeyboardEvent('keyDown', { key: 'Escape', bubbles: true, cancelable: true, composed: true });
    input.dispatchEvent(escEvent);
    await waitForChanges();

    expect(escEvent.defaultPrevented).toBe(true);
    expect((root as unknown as { value: string }).value).toBe('');
    expect(inputSpy).toHaveReceivedEventDetail('');
    expect(clearSpy).toHaveReceivedEventTimes(1);
    expect(focusSpy).toHaveBeenCalledTimes(1);

    const emptyEsc = new KeyboardEvent('keyDown', { key: 'Escape', bubbles: true, cancelable: true, composed: true });
    input.dispatchEvent(emptyEsc);
    await waitForChanges();

    expect(emptyEsc.defaultPrevented).toBe(false);
    expect(clearSpy).toHaveReceivedEventTimes(1);

    const disabled = await render(<ch-search-input value="fijo" disabled />);
    const disabledClearSpy = disabled.spyOnEvent('chClear');
    const disabledInput = disabled.root.shadowRoot!.querySelector('input') as HTMLInputElement;
    const disabledEsc = new KeyboardEvent('keyDown', { key: 'Escape', bubbles: true, cancelable: true, composed: true });
    disabledInput.dispatchEvent(disabledEsc);
    await disabled.waitForChanges();

    expect(disabledEsc.defaultPrevented).toBe(false);
    expect((disabled.root as unknown as { value: string }).value).toBe('fijo');
    expect(disabledClearSpy).not.toHaveReceivedEvent();
  });

  it('cancels pending debounce timer on disconnect', async () => {
    const { root, spyOnEvent } = await render(<ch-search-input debounce={200} />);
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    const inputSpy = spyOnEvent('chInput');
    const input = root.shadowRoot!.querySelector('input') as HTMLInputElement;

    input.value = 'colibri';
    input.dispatchEvent(new Event('input'));
    root.remove();
    vi.advanceTimersByTime(300);

    expect(inputSpy).not.toHaveReceivedEvent();
  });

  it('wires hint and errorMessage via aria-describedby and toggles aria-invalid', async () => {
    const withHint = await render(<ch-search-input hint="Mínimo 2 caracteres" />);
    const hintInput = withHint.root.shadowRoot!.querySelector('input')!;
    const hint = withHint.root.shadowRoot!.querySelector('p.hint')!;

    expect(hint.textContent).toBe('Mínimo 2 caracteres');
    expect(hintInput.getAttribute('aria-describedby')).toBe(hint.id);
    expect(hintInput.hasAttribute('aria-invalid')).toBe(false);

    const withError = await render(<ch-search-input hint="Ayuda" invalid errorMessage="Búsqueda inválida" />);
    const errorInput = withError.root.shadowRoot!.querySelector('input')!;
    const error = withError.root.shadowRoot!.querySelector('p.error')!;

    expect(withError.root.shadowRoot!.querySelector('p.hint')).toBeNull();
    expect(error.textContent).toBe('Búsqueda inválida');
    expect(error.getAttribute('role')).toBe('alert');
    expect(errorInput.getAttribute('aria-invalid')).toBe('true');
    expect(errorInput.classList.contains('input--invalid')).toBe(true);
    expect(errorInput.getAttribute('aria-describedby')).toBe(error.id);
  });
});
