import { describe, it, expect, beforeEach } from 'vitest';
import { cdp, userEvent } from 'vitest/browser';
import '/dist/components/ch-combobox.js';

/**
 * `ch-combobox` renders a shadow-DOM listbox whose parent chain makes mock-doc's
 * event bubbling recurse forever (`triggerEventListener` → `getNextEventTarget`
 * has no cycle guard), so even a bare `<ch-combobox />` overflows the stack
 * there. Everything the component claims — geometry, focus retention, the
 * accessibility tree — is covered here in a real browser instead.
 */

interface RawAxNode {
  role?: { value?: string };
  name?: { value?: string };
}

/** Same iframe walk as `ch-table.browser.spec.ts`: the spec runs inside the
 * vitest iframe, so a plain `getFullAXTree` inspects the wrong page. */
async function axNodes(): Promise<AxNode[]> {
  const { frameTree } = await cdp().send('Page.getFrameTree');
  const frameIds: string[] = [];
  const walk = (node: { frame: { id: string }; childFrames?: { frame: { id: string } }[] }) => {
    frameIds.push(node.frame.id);
    (node.childFrames ?? []).forEach(walk);
  };
  walk(frameTree);
  const trees = await Promise.all(frameIds.map(frameId => cdp().send('Accessibility.getFullAXTree', { frameId })));
  return trees.flatMap(({ nodes }) => (nodes as unknown as RawAxNode[]).map(node => ({ role: node.role?.value ?? '', name: node.name?.value ?? '' })));
}

const OPTIONS = [
  { label: 'Aurora SpA', value: 'aurora' },
  { label: 'Bosque Ltda', value: 'bosque' },
  { label: 'Cóndor SpA', value: 'condor' },
];

type Combo = HTMLElement & { value?: string | string[]; options?: typeof OPTIONS };

function settle() {
  return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 60))));
}

async function mount(attrs: Record<string, string> = {}, props: Record<string, unknown> = {}): Promise<Combo> {
  await customElements.whenDefined('ch-combobox');
  const el = document.createElement('ch-combobox') as Combo;
  for (const [name, value] of Object.entries(attrs)) {
    el.setAttribute(name, value);
  }
  Object.assign(el, { options: OPTIONS, ...props });
  document.body.append(el);
  await settle();
  return el;
}

const input = (el: Combo) => el.shadowRoot!.querySelector('.input') as HTMLInputElement;
const listbox = (el: Combo) => el.shadowRoot!.querySelector('.listbox') as HTMLElement;
const options = (el: Combo) => Array.from(el.shadowRoot!.querySelectorAll('[role="option"]')) as HTMLElement[];

function type(el: Combo, text: string) {
  const field = input(el);
  field.value = text;
  field.dispatchEvent(new InputEvent('input', { bubbles: true }));
}

const changes = (el: Combo) => {
  const seen: unknown[] = [];
  el.addEventListener('chChange', ev => seen.push((ev as CustomEvent).detail));
  return seen;
};

describe('ch-combobox', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('renders a native input with the combobox role and exposes listbox/options to the AX tree', async () => {
    const el = await mount({ label: 'Cliente' });

    const field = input(el);
    expect(field.tagName).toBe('INPUT');
    expect(field.getAttribute('role')).toBe('combobox');
    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(el.shadowRoot!.querySelector('ch-input')).toBeNull();

    field.focus();
    await settle();

    const tree = await axNodes();
    // The vitest UI contributes its own combobox/options, so match on names.
    expect(tree.some(node => node.role === 'combobox' && node.name === 'Cliente')).toBe(true);
    expect(tree.some(node => node.role === 'listbox')).toBe(true);
    const optionNames = tree.filter(node => node.role === 'option').map(node => node.name);
    expect(optionNames).toEqual(expect.arrayContaining(OPTIONS.map(option => option.label)));
  });

  it('opens the listbox under the field on focus and flips aria-expanded', async () => {
    const el = await mount({ label: 'Cliente' });
    const field = input(el);

    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(listbox(el).hidden).toBe(true);

    field.focus();
    await settle();

    expect(field.getAttribute('aria-expanded')).toBe('true');
    expect(listbox(el).hidden).toBe(false);

    const listRect = listbox(el).getBoundingClientRect();
    const fieldRect = field.getBoundingClientRect();
    expect(listRect.top).toBeGreaterThanOrEqual(fieldRect.bottom - 1);
    expect(listRect.top).toBeLessThanOrEqual(fieldRect.bottom + 24);
    expect(Math.abs(listRect.left - fieldRect.left)).toBeLessThanOrEqual(1);
  });

  it('moves aria-activedescendant as the keyboard cursor moves', async () => {
    const el = await mount({ label: 'Cliente' });
    const field = input(el);
    field.focus();
    await settle();

    await userEvent.keyboard('{ArrowDown}');
    await settle();

    const activeId = field.getAttribute('aria-activedescendant');
    expect(activeId).toBe(`${field.id}-option-0`);
    expect(el.shadowRoot!.getElementById(activeId!)).toBe(options(el)[0]);

    await userEvent.keyboard('{ArrowUp}');
    await settle();

    // ArrowUp from the first option wraps to the last.
    expect(field.getAttribute('aria-activedescendant')).toBe(`${field.id}-option-${OPTIONS.length - 1}`);
    expect(options(el).at(-1)!.className).toContain('listbox__option--active');
  });

  it('filters the list as the user types and reports the raw query', async () => {
    const el = await mount({ label: 'Cliente' });
    const filters: string[] = [];
    el.addEventListener('chFilter', ev => filters.push((ev as CustomEvent).detail));

    input(el).focus();
    await settle();
    type(el, 'bos');
    await settle();

    expect(options(el).map(option => option.textContent)).toEqual(['Bosque Ltda']);
    expect(filters).toEqual(['bos']);
  });

  it('commits the option under the cursor with Enter', async () => {
    const el = await mount({ label: 'Cliente' });
    const seen = changes(el);

    input(el).focus();
    await settle();
    await userEvent.keyboard('{ArrowDown}');
    await userEvent.keyboard('{Enter}');
    await settle();

    expect(seen).toEqual(['aurora']);
    expect(el.value).toBe('aurora');
    expect(input(el).value).toBe('Aurora SpA');
    expect(listbox(el).hidden).toBe(true);
  });

  it('commits on pointer-down before the input blur can close the list, and keeps focus', async () => {
    const el = await mount({ label: 'Cliente' });
    const seen = changes(el);

    const field = input(el);
    field.focus();
    await settle();
    expect(listbox(el).hidden).toBe(false);

    const target = options(el).find(option => option.textContent === 'Bosque Ltda')!;
    await userEvent.click(target);
    await settle();

    expect(seen).toEqual(['bosque']);
    expect(el.value).toBe('bosque');
    expect(listbox(el).hidden).toBe(true);
    // The option's mousedown is prevented, so picking never blurs the field.
    expect(el.shadowRoot!.activeElement).toBe(field);
    expect(field.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes the list on Escape without clearing the value', async () => {
    const el = await mount({ label: 'Cliente' }, { value: 'bosque' });

    const field = input(el);
    field.focus();
    await settle();
    await userEvent.keyboard('{Escape}');
    await settle();

    expect(field.getAttribute('aria-expanded')).toBe('false');
    expect(el.value).toBe('bosque');
  });

  it('marks an invalid required field once touched', async () => {
    const el = await mount({ label: 'Cliente', required: '', invalid: '' }, { errorMessage: 'Elige un cliente' });
    await settle();

    expect(input(el).getAttribute('aria-invalid')).toBe('true');
    expect(el.shadowRoot!.querySelector('.error')!.textContent).toBe('Elige un cliente');
  });

  describe('multiple', () => {
    it('adds each pick, keeps the value an array and leaves the list open', async () => {
      const el = await mount({ label: 'Clientes', multiple: '' });
      const seen = changes(el);

      const field = input(el);
      field.focus();
      await settle();
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{Enter}');
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.keyboard('{Enter}');
      await settle();

      expect(el.value).toEqual(['aurora', 'bosque']);
      expect(seen).toEqual([['aurora'], ['aurora', 'bosque']]);
      expect(listbox(el).hidden).toBe(false);
      expect(listbox(el).getAttribute('aria-multiselectable')).toBe('true');
    });

    it('renders a removable chip per chosen value', async () => {
      const el = await mount({ label: 'Clientes', multiple: '' }, { value: ['aurora', 'condor'] });

      const labels = Array.from(el.shadowRoot!.querySelectorAll('.chip__label')).map(chip => chip.textContent);
      expect(labels).toEqual(['Aurora SpA', 'Cóndor SpA']);
      expect(el.shadowRoot!.querySelectorAll('.chip__remove')).toHaveLength(2);
    });

    it('removes a value when its chip is dismissed', async () => {
      const el = await mount({ label: 'Clientes', multiple: '' }, { value: ['aurora', 'condor'] });
      const seen = changes(el);

      (el.shadowRoot!.querySelector('.chip__remove') as HTMLButtonElement).click();
      await settle();

      expect(el.value).toEqual(['condor']);
      expect(seen).toEqual([['condor']]);
    });

    it('removes the last chip on Backspace when the query is empty', async () => {
      const el = await mount({ label: 'Clientes', multiple: '' }, { value: ['aurora', 'bosque'] });

      input(el).focus();
      await settle();
      await userEvent.keyboard('{Backspace}');
      await settle();

      expect(el.value).toEqual(['aurora']);
    });

    it('drops already-chosen options from the list', async () => {
      const el = await mount({ label: 'Clientes', multiple: '' }, { value: ['aurora'] });

      input(el).focus();
      await settle();

      expect(options(el).map(option => option.textContent)).toEqual(['Bosque Ltda', 'Cóndor SpA']);
    });
  });
});
