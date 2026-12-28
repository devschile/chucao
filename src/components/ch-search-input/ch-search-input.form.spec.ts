import { describe, it, expect, beforeEach } from 'vitest';
import '/dist/components/ch-search-input.js';

const TICK = 0;

const settle = async () => {
  await customElements.whenDefined('ch-search-input');
  await new Promise(resolve => setTimeout(resolve, TICK));
};

const internals = (el: HTMLElement) => (el as unknown as { internals: ElementInternals }).internals;

describe('ch-search-input form association', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('submits its value with the form', async () => {
    document.body.innerHTML = `<form id="f"><ch-search-input name="q" value="huemul"></ch-search-input></form>`;
    await settle();
    const form = document.getElementById('f') as HTMLFormElement;
    const el = document.querySelector('ch-search-input') as HTMLElement;

    expect(form.elements.namedItem('q')).toBe(el);
    expect(internals(el).form).toBe(form);
    expect(new FormData(form).get('q')).toBe('huemul');
  });

  it('updates the submitted value on input and respects trim', async () => {
    document.body.innerHTML = `<form id="f"><ch-search-input name="q" trim></ch-search-input></form>`;
    await settle();
    const form = document.getElementById('f') as HTMLFormElement;
    const el = document.querySelector('ch-search-input') as HTMLElement;
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;

    input.value = '  chucao  ';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();

    expect(new FormData(form).get('q')).toBe('chucao');
  });

  it('does not submit a disabled search input', async () => {
    document.body.innerHTML = `<form id="f"><ch-search-input name="a" value="1"></ch-search-input><ch-search-input name="b" value="2" disabled></ch-search-input></form>`;
    await settle();
    const form = document.getElementById('f') as HTMLFormElement;
    const fd = new FormData(form);

    expect(fd.get('a')).toBe('1');
    expect(fd.has('b')).toBe(false);
  });

  it('is disabled and not submitted inside a disabled fieldset', async () => {
    document.body.innerHTML = `<form id="f"><fieldset disabled><ch-search-input name="q" value="1"></ch-search-input></fieldset></form>`;
    await settle();
    const form = document.getElementById('f') as HTMLFormElement;
    const el = document.querySelector('ch-search-input') as HTMLElement;
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;

    expect(input.disabled).toBe(true);
    expect(el.shadowRoot?.querySelector('button.clear')).toBeNull();
    expect(new FormData(form).has('q')).toBe(false);
  });

  it('validates required state and custom errors through ElementInternals', async () => {
    document.body.innerHTML = `<form id="f"><ch-search-input name="q" required></ch-search-input></form>`;
    await settle();
    const form = document.getElementById('f') as HTMLFormElement;
    const el = document.querySelector('ch-search-input') as HTMLElement;
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;

    expect(internals(el).checkValidity()).toBe(false);
    expect(el.matches(':invalid')).toBe(true);
    expect(form.checkValidity()).toBe(false);

    input.value = 'chucao';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();

    expect(internals(el).checkValidity()).toBe(true);
    expect(form.checkValidity()).toBe(true);

    document.body.innerHTML = `<form><ch-search-input name="q" value="x" invalid error-message="Consulta inválida"></ch-search-input></form>`;
    await settle();
    const customEl = document.querySelector('ch-search-input') as HTMLElement;
    expect(internals(customEl).checkValidity()).toBe(false);
    expect(internals(customEl).validationMessage).toBe('Consulta inválida');
  });

  it('marks data-touched on blur or submit rather than focus', async () => {
    document.body.innerHTML = `<form id="f"><ch-search-input name="q" required></ch-search-input></form>`;
    await settle();
    const form = document.getElementById('f') as HTMLFormElement;
    const el = document.querySelector('ch-search-input') as HTMLElement;
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;

    expect(el.hasAttribute('data-touched')).toBe(false);

    input.focus();
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
    expect(el.hasAttribute('data-touched')).toBe(false);

    input.blur();
    await settle();
    expect(el.hasAttribute('data-touched')).toBe(true);

    el.removeAttribute('data-touched');
    form.requestSubmit();
    await settle();
    expect(el.hasAttribute('data-touched')).toBe(true);
  });

  it('resets to the initial value on form reset', async () => {
    document.body.innerHTML = `<form id="f"><ch-search-input name="q" value="inicial"></ch-search-input></form>`;
    await settle();
    const form = document.getElementById('f') as HTMLFormElement;
    const el = document.querySelector('ch-search-input') as HTMLElement;
    const input = el.shadowRoot?.querySelector('input') as HTMLInputElement;

    input.value = 'modificado';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();

    form.reset();
    await settle();

    expect((el as unknown as { value: string }).value).toBe('inicial');
    expect(input.value).toBe('inicial');
    expect(new FormData(form).get('q')).toBe('inicial');
  });
});
