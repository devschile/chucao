import { afterEach, describe, expect, it, vi } from 'vitest';
import '/dist/chucao/chucao.css';
import '/dist/components/ch-form-section.js';
import '/dist/components/ch-input.js';

type FormSectionElement = HTMLElement & {
  disabled: boolean;
};

async function mountSection(attributes = '') {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <ch-form-section legend="Datos" description="Información básica" ${attributes}>
      <ch-input id="nombre" label="Nombre"></ch-input>
      <ch-input id="fijo" label="Fijo" disabled></ch-input>
      <input id="native" type="text" />
      <input id="native-fixed" type="text" disabled />
      <button id="action-btn" slot="actions" type="button">Guardar</button>
    </ch-form-section>
  `;
  document.body.append(wrapper);

  const section = wrapper.querySelector('ch-form-section') as FormSectionElement;
  const nombre = wrapper.querySelector('#nombre') as HTMLElement;
  const fijo = wrapper.querySelector('#fijo') as HTMLElement;
  const nativeInput = wrapper.querySelector('#native') as HTMLInputElement;
  const nativeFixed = wrapper.querySelector('#native-fixed') as HTMLInputElement;
  const actionButton = wrapper.querySelector('#action-btn') as HTMLButtonElement;

  await vi.waitFor(() => {
    expect(section.shadowRoot?.querySelector('fieldset')).not.toBeNull();
    expect(nombre.shadowRoot?.querySelector('input')).not.toBeNull();
    expect(fijo.shadowRoot?.querySelector('input')).not.toBeNull();
  });

  const fieldset = section.shadowRoot?.querySelector('fieldset') as HTMLFieldSetElement;
  const nombreInput = nombre.shadowRoot?.querySelector('input') as HTMLInputElement;
  const fijoInput = fijo.shadowRoot?.querySelector('input') as HTMLInputElement;

  return {
    wrapper,
    section,
    fieldset,
    nombreInput,
    fijoInput,
    nativeInput,
    nativeFixed,
    actionButton,
  };
}

describe('ch-form-section', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    document.documentElement.removeAttribute('data-theme');
  });

  it('cascades disabled into slotted ch-input and native controls, preserving individually disabled controls', async () => {
    const { section, fieldset, nombreInput, fijoInput, nativeInput, nativeFixed, actionButton } = await mountSection();

    expect(fieldset.disabled).toBe(false);
    expect(nombreInput.disabled).toBe(false);
    expect(fijoInput.disabled).toBe(true);
    expect(nativeInput.disabled).toBe(false);
    expect(nativeFixed.disabled).toBe(true);
    expect(actionButton.disabled).toBe(false);
    expect(section.shadowRoot?.querySelector('.actions')?.classList.contains('actions--empty')).toBe(false);

    section.disabled = true;
    await vi.waitFor(() => {
      expect(fieldset.disabled).toBe(true);
      expect(nombreInput.disabled).toBe(true);
      expect(fijoInput.disabled).toBe(true);
      expect(nativeInput.disabled).toBe(true);
      expect(nativeFixed.disabled).toBe(true);
      expect(actionButton.disabled).toBe(true);
    });

    section.disabled = false;
    await vi.waitFor(() => {
      expect(fieldset.disabled).toBe(false);
      expect(nombreInput.disabled).toBe(false);
      expect(fijoInput.disabled).toBe(true);
      expect(nativeInput.disabled).toBe(false);
      expect(nativeFixed.disabled).toBe(true);
      expect(actionButton.disabled).toBe(false);
    });
  });

  it('applies disabled on initial mount and preserves individually disabled controls on re-enable', async () => {
    const { section, fieldset, nombreInput, fijoInput, nativeInput, nativeFixed } = await mountSection('disabled');

    await vi.waitFor(() => {
      expect(fieldset.disabled).toBe(true);
      expect(nombreInput.disabled).toBe(true);
      expect(fijoInput.disabled).toBe(true);
      expect(nativeInput.disabled).toBe(true);
      expect(nativeFixed.disabled).toBe(true);
    });

    section.disabled = false;
    await vi.waitFor(() => {
      expect(fieldset.disabled).toBe(false);
      expect(nombreInput.disabled).toBe(false);
      expect(fijoInput.disabled).toBe(true);
      expect(nativeInput.disabled).toBe(false);
      expect(nativeFixed.disabled).toBe(true);
    });
  });

  it('cascades an outer native disabled fieldset into ch-form-section and its slotted ch-input', async () => {
    const outer = document.createElement('fieldset');
    outer.disabled = true;
    outer.innerHTML = `
      <legend>Outer</legend>
      <ch-form-section legend="Inner">
        <ch-input id="nested" label="Ciudad"></ch-input>
        <ch-input id="nested-fixed" label="País" disabled></ch-input>
      </ch-form-section>
    `;
    document.body.append(outer);

    const section = outer.querySelector('ch-form-section') as FormSectionElement;
    const nested = outer.querySelector('#nested') as HTMLElement;
    const nestedFixed = outer.querySelector('#nested-fixed') as HTMLElement;

    await vi.waitFor(() => {
      expect(section.shadowRoot?.querySelector('fieldset')?.disabled).toBe(true);
      expect(nested.shadowRoot?.querySelector('input')?.disabled).toBe(true);
      expect(nestedFixed.shadowRoot?.querySelector('input')?.disabled).toBe(true);
    });

    outer.disabled = false;
    await vi.waitFor(() => {
      expect(section.shadowRoot?.querySelector('fieldset')?.disabled).toBe(false);
      expect(nested.shadowRoot?.querySelector('input')?.disabled).toBe(false);
      expect(nestedFixed.shadowRoot?.querySelector('input')?.disabled).toBe(true);
    });
  });

  it('disables controls slotted after mount when already disabled', async () => {
    const { section } = await mountSection('disabled');
    const added = document.createElement('ch-input');
    added.setAttribute('label', 'Extra');
    section.append(added);

    await vi.waitFor(() => {
      expect(added.shadowRoot?.querySelector('input')?.disabled).toBe(true);
    });
  });

  it('keeps an individually disabled nested ch-form-section disabled after re-enabling the outer section', async () => {
    const wrapper = document.createElement('div');
    wrapper.innerHTML = `
      <ch-form-section id="outer" legend="Exterior">
        <ch-form-section id="inner" legend="Interior" disabled>
          <ch-input id="leaf" label="Campo"></ch-input>
        </ch-form-section>
      </ch-form-section>
    `;
    document.body.append(wrapper);

    const outer = wrapper.querySelector('#outer') as FormSectionElement;
    const inner = wrapper.querySelector('#inner') as FormSectionElement;
    const leaf = wrapper.querySelector('#leaf') as HTMLElement;

    await vi.waitFor(() => {
      expect(inner.shadowRoot?.querySelector('fieldset')?.disabled).toBe(true);
      expect(leaf.shadowRoot?.querySelector('input')?.disabled).toBe(true);
    });

    outer.disabled = true;
    await vi.waitFor(() => {
      expect(outer.shadowRoot?.querySelector('fieldset')?.disabled).toBe(true);
      expect(leaf.shadowRoot?.querySelector('input')?.disabled).toBe(true);
    });

    outer.disabled = false;
    await vi.waitFor(() => {
      expect(outer.shadowRoot?.querySelector('fieldset')?.disabled).toBe(false);
      expect(inner.shadowRoot?.querySelector('fieldset')?.disabled).toBe(true);
      expect(leaf.shadowRoot?.querySelector('input')?.disabled).toBe(true);
    });
  });
});
