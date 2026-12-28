import { describe, it, expect, beforeEach } from 'vitest';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-search-input.js';

const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))));

async function mount(html: string): Promise<HTMLElement> {
  await customElements.whenDefined('ch-search-input');
  const host = document.createElement('div');
  host.innerHTML = html;
  document.body.append(host);
  await settle();
  return host.querySelector('ch-search-input') as HTMLElement;
}

function shadowRules(root: ShadowRoot): CSSStyleRule[] {
  const sheets: CSSStyleSheet[] = [
    ...(root.adoptedStyleSheets ?? []),
    ...Array.from(root.querySelectorAll('style'))
      .map(style => style.sheet)
      .filter((sheet): sheet is CSSStyleSheet => sheet !== null),
  ];
  return sheets.flatMap(sheet => Array.from(sheet.cssRules).filter((rule): rule is CSSStyleRule => rule instanceof CSSStyleRule));
}

describe('ch-search-input (browser)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('suppresses native WebKit cancel button and renders only one clear button when filled', async () => {
    const el = await mount('<ch-search-input value="chucao"></ch-search-input>');
    const input = el.shadowRoot!.querySelector('input[type="search"]') as HTMLInputElement;
    // Blink ignores non-standard ::-webkit-* pseudo arguments in getComputedStyle()
    // and returns the input's own display value, so verify the live shadow CSSOM rules.
    const rules = shadowRules(el.shadowRoot!);
    const cancelRule = rules.find(rule => rule.selectorText.includes('::-webkit-search-cancel-button'));
    const decorationRule = rules.find(rule => rule.selectorText.includes('::-webkit-search-decoration'));

    expect(input).not.toBeNull();
    expect(cancelRule).toBeDefined();
    expect(decorationRule).toBeDefined();
    expect(cancelRule!.style.display).toBe('none');
    expect(decorationRule!.style.display).toBe('none');
    expect(cancelRule!.style.getPropertyValue('appearance') === 'none' || cancelRule!.style.getPropertyValue('-webkit-appearance') === 'none').toBe(true);
    expect(el.shadowRoot!.querySelectorAll('button.clear')).toHaveLength(1);
    expect(el.shadowRoot!.querySelectorAll('button')).toHaveLength(1);
  });

  it('keeps focus on the input when cleared via the button or Escape', async () => {
    const el = await mount('<ch-search-input value="huemul"></ch-search-input>');
    const input = el.shadowRoot!.querySelector('input') as HTMLInputElement;
    const clearButton = el.shadowRoot!.querySelector('button.clear') as HTMLButtonElement;
    const cleared: number[] = [];
    const inputs: string[] = [];
    el.addEventListener('chClear', () => cleared.push(1));
    el.addEventListener('chInput', ev => inputs.push((ev as CustomEvent<string>).detail));

    clearButton.click();
    await settle();

    expect(input.value).toBe('');
    expect(el.shadowRoot!.activeElement).toBe(input);
    expect(el.shadowRoot!.querySelector('button.clear')).toBeNull();
    expect(cleared).toHaveLength(1);
    expect(inputs).toEqual(['']);

    input.value = 'pudú';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    await settle();

    const esc = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, composed: true });
    input.dispatchEvent(esc);
    await settle();

    expect(esc.defaultPrevented).toBe(true);
    expect(input.value).toBe('');
    expect(el.shadowRoot!.activeElement).toBe(input);
    expect(cleared).toHaveLength(2);
    expect(inputs).toEqual(['', 'pudú', '']);
  });

  it('reserves padding so text never overlaps the search icon or clear button', async () => {
    const el = await mount('<ch-search-input value="texto de búsqueda largo"></ch-search-input>');
    const input = el.shadowRoot!.querySelector('input') as HTMLInputElement;
    const searchIcon = el.shadowRoot!.querySelector('.search-icon') as HTMLElement;
    const clearButton = el.shadowRoot!.querySelector('button.clear') as HTMLButtonElement;

    const inputRect = input.getBoundingClientRect();
    const searchRect = searchIcon.getBoundingClientRect();
    const clearRect = clearButton.getBoundingClientRect();
    const styles = getComputedStyle(input);

    const borderStart = Number.parseFloat(styles.borderInlineStartWidth);
    const borderEnd = Number.parseFloat(styles.borderInlineEndWidth);
    expect(inputRect.left + borderStart + Number.parseFloat(styles.paddingInlineStart)).toBeGreaterThanOrEqual(searchRect.right);
    expect(inputRect.right - borderEnd - Number.parseFloat(styles.paddingInlineEnd)).toBeLessThanOrEqual(clearRect.left);
  });
});
