import { describe, it, expect, beforeEach } from 'vitest';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-chip.js';

const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))));

async function mount(html: string): Promise<HTMLElement> {
  await customElements.whenDefined('ch-chip');
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  await settle();
  return host.querySelector('ch-chip') as HTMLElement;
}

describe('ch-chip (browser)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('toggles selected state with a non-colour cue and emits chToggle', async () => {
    const el = await mount('<ch-chip mode="toggle">Activos</ch-chip>');
    const button = el.shadowRoot!.querySelector('button.chip') as HTMLButtonElement;
    const seen: boolean[] = [];
    el.addEventListener('chToggle', ev => seen.push((ev as CustomEvent<boolean>).detail));

    const restingWeight = getComputedStyle(button).fontWeight;
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.querySelector('.chip-check')).toBeNull();

    button.click();
    await settle();

    const selectedWeight = getComputedStyle(button).fontWeight;
    expect(seen).toEqual([true]);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.querySelector('.chip-check')).not.toBeNull();
    expect(Number(selectedWeight)).toBeGreaterThan(Number(restingWeight));
  });

  it('renders link mode as a real anchor with safe rel and swaps to span when disabled', async () => {
    const link = await mount('<ch-chip mode="link" href="https://devschile.cl" target="_blank">Sitio</ch-chip>');
    const anchor = link.shadowRoot!.querySelector('a.chip') as HTMLAnchorElement;
    expect(anchor.getAttribute('href')).toBe('https://devschile.cl');
    expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link.shadowRoot!.querySelectorAll('button')).toHaveLength(0);

    const disabled = await mount('<ch-chip mode="link" href="https://devschile.cl" disabled>Sitio</ch-chip>');
    expect(disabled.shadowRoot!.querySelector('a')).toBeNull();
    expect(disabled.shadowRoot!.querySelector('.chip')!.getAttribute('aria-disabled')).toBe('true');
  });

  it('emits chRemove on click, Delete, and Backspace from the focused remove button', async () => {
    const el = await mount('<ch-chip mode="removable">TypeScript</ch-chip>');
    const removeButton = el.shadowRoot!.querySelector('button.chip-remove') as HTMLButtonElement;
    let count = 0;
    el.addEventListener('chRemove', () => {
      count += 1;
    });

    expect(removeButton.getAttribute('aria-label')).toBe('Quitar TypeScript');
    expect(el.shadowRoot!.querySelectorAll('a')).toHaveLength(0);
    expect(el.shadowRoot!.querySelectorAll('button')).toHaveLength(1);

    removeButton.click();
    removeButton.focus();
    removeButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true, composed: true }));
    removeButton.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true, composed: true }));
    await settle();

    expect(count).toBe(3);
  });

  it('scales cleanly between sm and md sizes and projects the icon slot', async () => {
    const small = await mount('<ch-chip size="sm"><span slot="icon">+</span>Etiqueta</ch-chip>');
    const medium = await mount('<ch-chip size="md">Etiqueta</ch-chip>');

    expect(medium.shadowRoot!.querySelector('.chip')!.getBoundingClientRect().height).toBeGreaterThan(small.shadowRoot!.querySelector('.chip')!.getBoundingClientRect().height);

    const iconSlot = small.shadowRoot!.querySelector('slot[name="icon"]') as HTMLSlotElement;
    expect(iconSlot.assignedElements()).toHaveLength(1);
  });
});
