import { describe, it, expect, beforeEach } from 'vitest';
import '/dist/components/ch-combobox.js';

/**
 * `allowCustom` is about what Enter and blur commit, which needs a real
 * `<input>` and a real focus cycle. Like the form spec, this runs in the
 * browser project: the component cannot run under mock-doc at all.
 */

const TICK = 0;

const settle = async () => {
  await customElements.whenDefined('ch-combobox');
  await new Promise(resolve => setTimeout(resolve, TICK));
};

const OPTIONS = [
  { label: 'Aurora SpA', value: 'aurora' },
  { label: 'Bosque Ltda', value: 'bosque' },
  { label: 'Cerrado SpA', value: 'cerrado', disabled: true } as { label: string; value: string; disabled?: boolean },
];

type Combo = HTMLElement & { value?: string | string[]; options?: typeof OPTIONS; query?: string };

const makeCombo = async (props: Record<string, unknown> = {}, attrs: Record<string, string> = {}) => {
  const combo = document.createElement('ch-combobox') as Combo;
  Object.assign(combo, { name: 'proveedor', options: OPTIONS, ...props });
  for (const [name, value] of Object.entries(attrs)) {
    combo.setAttribute(name, value);
  }
  document.body.appendChild(combo);
  await settle();

  const changes: unknown[] = [];
  const customs: string[] = [];
  combo.addEventListener('chChange', (event: Event) => changes.push((event as CustomEvent).detail));
  combo.addEventListener('chCustom', (event: Event) => customs.push((event as CustomEvent).detail));

  const input = () => combo.shadowRoot!.querySelector('.input') as HTMLInputElement;
  const type = async (text: string) => {
    input().focus();
    input().value = text;
    input().dispatchEvent(new Event('input', { bubbles: true }));
    await settle();
  };
  const enter = async () => {
    input().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await settle();
  };
  const blur = async () => {
    input().blur();
    await settle();
  };

  return { combo, changes, customs, input, type, enter, blur };
};

describe('ch-combobox allowCustom', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('commits typed text on Enter only when allowCustom is set', async () => {
    const locked = await makeCombo();
    await locked.type('Proveedor Nuevo');
    await locked.enter();
    expect(locked.combo.value).toBeUndefined();
    expect(locked.changes).toEqual([]);

    const open = await makeCombo({ allowCustom: true }, { 'allow-custom': '' });
    await open.type('Proveedor Nuevo');
    await open.enter();
    expect(open.combo.value).toBe('Proveedor Nuevo');
    expect(open.changes).toEqual(['Proveedor Nuevo']);
    expect(open.customs).toEqual(['Proveedor Nuevo']);
  });

  it('commits typed text on blur in single mode and redisplay it', async () => {
    const { combo, changes, customs, input, type, blur } = await makeCombo({ allowCustom: true }, { 'allow-custom': '' });
    await type('Ferretería Sur');
    await blur();

    expect(combo.value).toBe('Ferretería Sur');
    expect(changes).toEqual(['Ferretería Sur']);
    expect(customs).toEqual(['Ferretería Sur']);
    expect(input().value).toBe('Ferretería Sur');
  });

  it('does not commit an empty or blank query', async () => {
    const { combo, changes, type, blur } = await makeCombo({ allowCustom: true }, { 'allow-custom': '' });
    await type('   ');
    await blur();
    expect(combo.value).toBeUndefined();
    expect(changes).toEqual([]);
  });

  it('commits the matching option instead of a custom value', async () => {
    const { combo, customs, type, enter } = await makeCombo({ allowCustom: true }, { 'allow-custom': '' });
    await type('aurora');
    await enter();

    expect(combo.value).toBe('aurora');
    expect(customs).toEqual([]);
  });

  it('matches an option label case-insensitively', async () => {
    const { combo, customs, type, enter } = await makeCombo({ allowCustom: true }, { 'allow-custom': '' });
    await type('  BOSQUE LTDA ');
    await enter();

    expect(combo.value).toBe('bosque');
    expect(customs).toEqual([]);
  });

  it('never commits a disabled option through the typed path', async () => {
    const { combo, changes, customs, type, enter, blur } = await makeCombo({ allowCustom: true }, { 'allow-custom': '' });
    await type('Cerrado SpA');
    await enter();
    await blur();

    expect(combo.value).toBeUndefined();
    expect(changes).toEqual([]);
    expect(customs).toEqual([]);
  });

  it('does not re-emit chCustom when blur follows an Enter commit', async () => {
    const { combo, changes, customs, type, enter, blur } = await makeCombo({ allowCustom: true }, { 'allow-custom': '' });
    await type('Proveedor Nuevo');
    await enter();
    await blur();

    expect(combo.value).toBe('Proveedor Nuevo');
    expect(changes).toEqual(['Proveedor Nuevo']);
    expect(customs).toEqual(['Proveedor Nuevo']);
  });

  it('appends a typed value as a chip in multiple mode without closing', async () => {
    const { combo, changes, customs, type, enter } = await makeCombo({ allowCustom: true, multiple: true }, { 'allow-custom': '', 'multiple': '' });
    await type('Proveedor Nuevo');
    await enter();

    expect(combo.value).toEqual(['Proveedor Nuevo']);
    expect(changes).toEqual([['Proveedor Nuevo']]);
    expect(customs).toEqual(['Proveedor Nuevo']);
    const chips = Array.from(combo.shadowRoot!.querySelectorAll('.chip__label')).map(node => node.textContent);
    expect(chips).toEqual(['Proveedor Nuevo']);
  });

  it('drops a duplicate typed entry in multiple mode', async () => {
    const { combo, changes, type, enter } = await makeCombo({ allowCustom: true, multiple: true, value: ['Proveedor Nuevo'] }, { 'allow-custom': '', 'multiple': '' });
    await type('Proveedor Nuevo');
    await enter();

    expect(combo.value).toEqual(['Proveedor Nuevo']);
    expect(changes).toEqual([]);
  });

  it('does not commit on blur in multiple mode', async () => {
    const { combo, changes, type, blur } = await makeCombo({ allowCustom: true, multiple: true }, { 'allow-custom': '', 'multiple': '' });
    await type('Proveedor Nuevo');
    await blur();

    expect(combo.value).toEqual([]);
    expect(changes).toEqual([]);
  });
});
