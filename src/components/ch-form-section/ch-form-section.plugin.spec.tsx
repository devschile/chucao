import { render, h, describe, it, expect, vi } from '@stencil/vitest';

import './ch-form-section.tsx';

type FormSectionElement = HTMLElement & {
  disabled: boolean;
  formDisabledCallback: (isDisabled: boolean) => void;
};

describe('ch-form-section', () => {
  it('renders a fieldset with legend and no description by default', async () => {
    const { root } = await render(
      <ch-form-section legend="Datos personales">
        <input type="text" />
      </ch-form-section>,
    );

    const fieldset = root.shadowRoot?.querySelector('fieldset');
    const legend = root.shadowRoot?.querySelector('legend');
    const description = root.shadowRoot?.querySelector('.description');

    expect(fieldset).not.toBeNull();
    expect(legend?.textContent).toBe('Datos personales');
    expect(description).toBeNull();
    expect(fieldset?.hasAttribute('aria-describedby')).toBe(false);
    expect(fieldset?.hasAttribute('disabled')).toBe(false);
  });

  it('wires description to the fieldset via aria-describedby', async () => {
    const { root } = await render(<ch-form-section legend="Dirección" description="Dónde enviaremos tu pedido." />);

    const fieldset = root.shadowRoot?.querySelector('fieldset');
    const description = root.shadowRoot?.querySelector('p.description');

    expect(description?.textContent).toBe('Dónde enviaremos tu pedido.');
    expect(description?.id).toBeTruthy();
    expect(fieldset?.getAttribute('aria-describedby')).toBe(description?.id);
  });

  it('hides the actions row when empty and reveals it when actions are slotted', async () => {
    const { root, waitForChanges } = await render(
      <ch-form-section legend="Perfil">
        <input type="text" />
      </ch-form-section>,
    );

    expect(root.shadowRoot?.querySelector('.actions')?.classList.contains('actions--empty')).toBe(true);

    const action = document.createElement('button');
    action.setAttribute('slot', 'actions');
    action.textContent = 'Guardar';
    root.appendChild(action);
    root.shadowRoot?.querySelector('slot[name="actions"]')?.dispatchEvent(new Event('slotchange'));
    await waitForChanges();

    expect(root.shadowRoot?.querySelector('.actions')?.classList.contains('actions--empty')).toBe(false);
  });

  it('reflects disabled and disables the inner fieldset', async () => {
    const { root, waitForChanges } = await render(<ch-form-section legend="Cuenta" disabled />);
    const fieldset = root.shadowRoot?.querySelector('fieldset');

    expect(root.hasAttribute('disabled')).toBe(true);
    expect(fieldset?.hasAttribute('disabled')).toBe(true);

    (root as FormSectionElement).disabled = false;
    await waitForChanges();

    expect(root.hasAttribute('disabled')).toBe(false);
    expect(fieldset?.hasAttribute('disabled')).toBe(false);
  });

  it('handles formDisabledCallback without overriding the disabled prop', async () => {
    const { root, waitForChanges } = await render(<ch-form-section legend="Seguridad" />);
    const section = root as FormSectionElement;
    const fieldset = root.shadowRoot?.querySelector('fieldset');

    section.formDisabledCallback(true);
    await waitForChanges();
    expect(fieldset?.hasAttribute('disabled')).toBe(true);

    section.disabled = true;
    section.formDisabledCallback(false);
    await waitForChanges();
    expect(fieldset?.hasAttribute('disabled')).toBe(true);

    section.disabled = false;
    await waitForChanges();
    expect(fieldset?.hasAttribute('disabled')).toBe(false);
  });

  it('disables and re-enables native controls while keeping individually disabled controls disabled', async () => {
    const { root, waitForChanges } = await render(
      <ch-form-section legend="Contacto">
        <input id="editable" type="text" />
        <input id="fixed" type="text" disabled />
      </ch-form-section>,
    );

    const section = root as FormSectionElement;
    const editable = root.querySelector('#editable') as HTMLInputElement;
    const fixed = root.querySelector('#fixed') as HTMLInputElement;

    section.disabled = true;
    await waitForChanges();

    expect(editable.disabled).toBe(true);
    expect(fixed.hasAttribute('disabled')).toBe(true);

    section.disabled = false;
    await waitForChanges();

    expect(editable.disabled).toBe(false);
    expect(fixed.hasAttribute('disabled')).toBe(true);
  });

  it('cascades formDisabledCallback to custom elements without touching individually disabled ones', async () => {
    const { root, waitForChanges } = await render(<ch-form-section legend="Pago" />);

    const active = document.createElement('fake-field') as HTMLElement & { formDisabledCallback: (isDisabled: boolean) => void };
    active.id = 'active';
    const locked = document.createElement('fake-field') as HTMLElement & { formDisabledCallback: (isDisabled: boolean) => void };
    locked.id = 'locked';
    locked.setAttribute('disabled', '');
    const activeSpy = vi.fn();
    const lockedSpy = vi.fn();
    active.formDisabledCallback = activeSpy;
    locked.formDisabledCallback = lockedSpy;
    root.appendChild(active);
    root.appendChild(locked);

    const section = root as FormSectionElement;
    section.disabled = true;
    await waitForChanges();

    expect(activeSpy).toHaveBeenCalledWith(true);
    expect(lockedSpy).not.toHaveBeenCalled();

    section.disabled = false;
    await waitForChanges();

    expect(activeSpy).toHaveBeenLastCalledWith(false);
    expect(lockedSpy).not.toHaveBeenCalled();
  });

  it('stops recursion at nested ch-form-section elements', async () => {
    const { root, waitForChanges } = await render(
      <ch-form-section legend="Exterior">
        <ch-form-section legend="Interior" id="inner" />
      </ch-form-section>,
    );

    const inner = root.querySelector('#inner') as FormSectionElement;
    const leaf = document.createElement('fake-field') as HTMLElement & { formDisabledCallback: (isDisabled: boolean) => void };
    leaf.id = 'leaf';
    const innerSpy = vi.fn();
    const leafSpy = vi.fn();
    inner.formDisabledCallback = innerSpy;
    leaf.formDisabledCallback = leafSpy;
    inner.appendChild(leaf);

    (root as FormSectionElement).disabled = true;
    await waitForChanges();

    expect(innerSpy).toHaveBeenCalledWith(true);
    expect(leafSpy).not.toHaveBeenCalled();
  });
});
