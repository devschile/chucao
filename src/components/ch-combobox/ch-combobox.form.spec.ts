import { describe, it, expect, beforeEach } from 'vitest';
import '/dist/components/ch-combobox.js';

/**
 * Form association needs a real `ElementInternals`: mock-doc cannot model it,
 * and `ch-combobox` additionally cannot run under mock-doc at all (its shadow
 * listbox sends `triggerEventListener` into infinite recursion), so this lives
 * in the browser project next to the other `*.form.spec.ts` files.
 */

const TICK = 0;

const settle = async () => {
  await customElements.whenDefined('ch-combobox');
  await new Promise(resolve => setTimeout(resolve, TICK));
};

const internals = (el: HTMLElement) => (el as unknown as { internals: ElementInternals }).internals;

const OPTIONS = [
  { label: 'Aurora SpA', value: 'aurora' },
  { label: 'Bosque Ltda', value: 'bosque' },
];

const makeForm = (props: Record<string, unknown> = {}, attrs: Record<string, string> = {}) => {
  const form = document.createElement('form');
  form.id = 'f';
  const combo = document.createElement('ch-combobox') as HTMLElement & { value?: string | string[]; options?: typeof OPTIONS };
  Object.assign(combo, { name: 'cliente', options: OPTIONS, ...props });
  for (const [name, value] of Object.entries(attrs)) {
    combo.setAttribute(name, value);
  }
  form.appendChild(combo);
  document.body.appendChild(form);
  return { form, combo };
};

describe('ch-combobox form association', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('submits a single committed value', async () => {
    const { form, combo } = makeForm({ value: 'aurora' });
    await settle();

    expect(form.elements.namedItem('cliente')).toBe(combo);
    expect(internals(combo).form).toBe(form);
    expect(new FormData(form).get('cliente')).toBe('aurora');
  });

  it('submits an empty string when nothing is chosen', async () => {
    const { form } = makeForm();
    await settle();

    expect(new FormData(form).get('cliente')).toBe('');
  });

  it('submits one entry per value when multiple', async () => {
    const { form } = makeForm({ multiple: true, value: ['aurora', 'bosque'] }, { multiple: '' });
    await settle();

    expect(new FormData(form).getAll('cliente')).toEqual(['aurora', 'bosque']);
  });

  it('submits nothing when multiple and empty', async () => {
    const { form } = makeForm({ multiple: true }, { multiple: '' });
    await settle();

    expect(new FormData(form).has('cliente')).toBe(false);
  });

  it('updates the submitted value when the selection changes', async () => {
    const { form, combo } = makeForm({ value: 'aurora' });
    await settle();

    combo.value = 'bosque';
    await settle();

    expect(new FormData(form).get('cliente')).toBe('bosque');
  });

  it('does not submit a disabled combobox', async () => {
    const { form } = makeForm({ value: 'aurora', disabled: true });
    await settle();

    expect(new FormData(form).has('cliente')).toBe(false);
  });

  it('is disabled inside a disabled fieldset', async () => {
    const fieldset = document.createElement('fieldset');
    fieldset.disabled = true;
    const combo = document.createElement('ch-combobox') as HTMLElement & { options?: typeof OPTIONS };
    Object.assign(combo, { name: 'cliente', options: OPTIONS });
    fieldset.appendChild(combo);
    document.body.appendChild(fieldset);
    await settle();

    const field = combo.shadowRoot!.querySelector('.input') as HTMLInputElement;
    expect(field.disabled).toBe(true);
  });

  it('is invalid when required and empty and valid once chosen', async () => {
    const { form, combo } = makeForm({ required: true }, { required: '' });
    await settle();

    expect(internals(combo).checkValidity()).toBe(false);
    expect(form.checkValidity()).toBe(false);

    combo.value = 'aurora';
    await settle();

    expect(internals(combo).checkValidity()).toBe(true);
    expect(form.checkValidity()).toBe(true);
  });

  it('resets to the initial value on form reset', async () => {
    const { form, combo } = makeForm({ value: 'aurora' });
    await settle();

    combo.value = 'bosque';
    await settle();

    form.reset();
    await settle();

    expect(combo.value).toBe('aurora');
    expect(new FormData(form).get('cliente')).toBe('aurora');
  });
});
