import { render, h, describe, it, expect } from '@stencil/vitest';

import './ch-chip.tsx';

describe('ch-chip', () => {
  it('renders a static non-interactive span by default with icon and default slots', async () => {
    const { root } = await render(
      <ch-chip>
        <span slot="icon">*</span>
        TypeScript
      </ch-chip>,
    );
    const chip = root.shadowRoot!.querySelector('.chip')!;

    expect(chip.tagName).toBe('SPAN');
    expect(chip.classList.contains('chip--md')).toBe(true);
    expect(root.getAttribute('mode')).toBe('static');
    expect(root.getAttribute('size')).toBe('md');
    expect(root.shadowRoot!.querySelectorAll('button')).toHaveLength(0);
    expect(root.shadowRoot!.querySelectorAll('a')).toHaveLength(0);
    expect(root.shadowRoot!.querySelectorAll('slot[name="icon"]')).toHaveLength(1);
    expect(root.shadowRoot!.querySelectorAll('slot:not([name])')).toHaveLength(1);
  });

  it('falls back to static and md on unknown mode and size values', async () => {
    const { root } = await render(
      <ch-chip mode={'unknown' as 'static'} size={'xl' as 'md'}>
        Fallback
      </ch-chip>,
    );
    const chip = root.shadowRoot!.querySelector('.chip')!;

    expect(chip.tagName).toBe('SPAN');
    expect(chip.classList.contains('chip--md')).toBe(true);
    expect(root.shadowRoot!.querySelectorAll('button, a')).toHaveLength(0);
  });

  it('applies the sm size modifier', async () => {
    const { root } = await render(<ch-chip size="sm">Pequeño</ch-chip>);
    const chip = root.shadowRoot!.querySelector('.chip')!;

    expect(chip.classList.contains('chip--sm')).toBe(true);
    expect(root.getAttribute('size')).toBe('sm');
  });

  it('renders toggle mode as a button, flips selected with check cue and emits chToggle', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(<ch-chip mode="toggle">Activos</ch-chip>);
    const toggleSpy = spyOnEvent('chToggle');
    const button = root.shadowRoot!.querySelector('button.chip') as HTMLButtonElement;

    expect(button).not.toBeNull();
    expect(button.getAttribute('type')).toBe('button');
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.querySelector('.chip-check')).toBeNull();
    expect(root.shadowRoot!.querySelectorAll('a')).toHaveLength(0);
    expect(root.shadowRoot!.querySelectorAll('button')).toHaveLength(1);

    button.click();
    await waitForChanges();

    expect(toggleSpy).toHaveReceivedEventDetail(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.classList.contains('chip--selected')).toBe(true);
    expect(button.querySelector('.chip-check')).not.toBeNull();

    button.click();
    await waitForChanges();

    expect(toggleSpy).toHaveReceivedEventDetail(false);
    expect(button.getAttribute('aria-pressed')).toBe('false');
    expect(button.querySelector('.chip-check')).toBeNull();
  });

  it('does not toggle or emit chToggle when disabled in toggle mode', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(
      <ch-chip mode="toggle" selected disabled>
        Bloqueado
      </ch-chip>,
    );
    const toggleSpy = spyOnEvent('chToggle');
    const button = root.shadowRoot!.querySelector('button.chip') as HTMLButtonElement;

    expect(button.hasAttribute('disabled')).toBe(true);
    expect(button.getAttribute('aria-pressed')).toBe('true');
    expect(button.querySelector('.chip-check')).not.toBeNull();

    button.click();
    await waitForChanges();

    expect(toggleSpy).not.toHaveReceivedEvent();
  });

  it('renders link mode as an anchor with safe rel handling for _blank', async () => {
    const { root } = await render(
      <ch-chip mode="link" href="https://devschile.cl" target="_blank" rel="external">
        Devschile
      </ch-chip>,
    );
    const anchor = root.shadowRoot!.querySelector('a.chip') as HTMLAnchorElement;

    expect(anchor).not.toBeNull();
    expect(anchor.getAttribute('href')).toBe('https://devschile.cl');
    expect(anchor.getAttribute('target')).toBe('_blank');
    expect(anchor.getAttribute('rel')).toBe('external noopener noreferrer');
    expect(root.shadowRoot!.querySelectorAll('button')).toHaveLength(0);
  });

  it('does not duplicate noopener or noreferrer and omits rel when target is not _blank', async () => {
    const blank = await render(
      <ch-chip mode="link" href="https://devschile.cl" target="_blank" rel="noopener noreferrer">
        Docs
      </ch-chip>,
    );
    expect(blank.root.shadowRoot!.querySelector('a')!.getAttribute('rel')).toBe('noopener noreferrer');

    const self = await render(
      <ch-chip mode="link" href="/docs">
        Local
      </ch-chip>,
    );
    expect(self.root.shadowRoot!.querySelector('a')!.hasAttribute('rel')).toBe(false);
  });

  it('renders link mode as a non-interactive span when disabled', async () => {
    const { root } = await render(
      <ch-chip mode="link" href="https://devschile.cl" disabled>
        Deshabilitado
      </ch-chip>,
    );
    const chip = root.shadowRoot!.querySelector('.chip')!;

    expect(chip.tagName).toBe('SPAN');
    expect(chip.getAttribute('aria-disabled')).toBe('true');
    expect(chip.classList.contains('chip--disabled')).toBe(true);
    expect(root.shadowRoot!.querySelectorAll('a, button')).toHaveLength(0);
  });

  it('renders removable mode with a derived aria-label and emits chRemove on click', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(<ch-chip mode="removable">TypeScript</ch-chip>);
    const removeSpy = spyOnEvent('chRemove');
    const chip = root.shadowRoot!.querySelector('.chip')!;
    const removeButton = root.shadowRoot!.querySelector('button.chip-remove') as HTMLButtonElement;

    expect(chip.tagName).toBe('SPAN');
    expect(removeButton).not.toBeNull();
    expect(removeButton.getAttribute('aria-label')).toBe('Quitar TypeScript');
    expect(root.shadowRoot!.querySelectorAll('button')).toHaveLength(1);
    expect(root.shadowRoot!.querySelectorAll('a')).toHaveLength(0);

    removeButton.click();
    await waitForChanges();

    expect(removeSpy).toHaveReceivedEventTimes(1);
  });

  it('supports explicit removableLabel and empty label fallback', async () => {
    const explicit = await render(
      <ch-chip mode="removable" removableLabel="Eliminar etiqueta JS">
        JS
      </ch-chip>,
    );
    expect(explicit.root.shadowRoot!.querySelector('button.chip-remove')!.getAttribute('aria-label')).toBe('Eliminar etiqueta JS');

    const empty = await render(<ch-chip mode="removable"></ch-chip>);
    expect(empty.root.shadowRoot!.querySelector('button.chip-remove')!.getAttribute('aria-label')).toBe('Quitar');

    const withIcon = await render(
      <ch-chip mode="removable">
        <span slot="icon">+</span>
        TypeScript
      </ch-chip>,
    );
    expect(withIcon.root.shadowRoot!.querySelector('button.chip-remove')!.getAttribute('aria-label')).toBe('Quitar TypeScript');

    const iconOnly = await render(
      <ch-chip mode="removable">
        <span slot="icon">+</span>
      </ch-chip>,
    );
    expect(iconOnly.root.shadowRoot!.querySelector('button.chip-remove')!.getAttribute('aria-label')).toBe('Quitar');
  });

  it('emits chRemove on Delete and Backspace from the remove button unless disabled', async () => {
    const { root, spyOnEvent, waitForChanges } = await render(<ch-chip mode="removable">Filtro</ch-chip>);
    const removeSpy = spyOnEvent('chRemove');
    const removeButton = root.shadowRoot!.querySelector('button.chip-remove') as HTMLButtonElement;

    const delEvent = new KeyboardEvent('keyDown', { key: 'Delete', bubbles: true, cancelable: true, composed: true });
    removeButton.dispatchEvent(delEvent);
    await waitForChanges();
    expect(delEvent.defaultPrevented).toBe(true);
    expect(removeSpy).toHaveReceivedEventTimes(1);

    const bsEvent = new KeyboardEvent('keyDown', { key: 'Backspace', bubbles: true, cancelable: true, composed: true });
    removeButton.dispatchEvent(bsEvent);
    await waitForChanges();
    expect(bsEvent.defaultPrevented).toBe(true);
    expect(removeSpy).toHaveReceivedEventTimes(2);

    const disabledChip = await render(
      <ch-chip mode="removable" disabled>
        Fijo
      </ch-chip>,
    );
    const disabledSpy = disabledChip.spyOnEvent('chRemove');
    const disabledButton = disabledChip.root.shadowRoot!.querySelector('button.chip-remove') as HTMLButtonElement;
    expect(disabledButton.hasAttribute('disabled')).toBe(true);

    disabledButton.click();
    disabledButton.dispatchEvent(new KeyboardEvent('keyDown', { key: 'Delete', bubbles: true, cancelable: true, composed: true }));
    await disabledChip.waitForChanges();
    expect(disabledSpy).not.toHaveReceivedEvent();
  });
});
