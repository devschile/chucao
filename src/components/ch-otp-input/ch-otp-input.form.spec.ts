import { describe, it, expect, beforeEach } from 'vitest';
import '/dist/components/ch-otp-input.js';

/**
 * Form participation needs a real browser: mock-doc has no `ElementInternals`
 * and no form submission.
 */

const settle = async () => {
  await customElements.whenDefined('ch-otp-input');
  await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 30)));
};

const internals = (el: HTMLElement) => (el as unknown as { internals: ElementInternals }).internals;

async function mount(html: string) {
  await customElements.whenDefined('ch-otp-input');
  document.body.innerHTML = html;
  await settle();
  return document.querySelector('ch-otp-input') as HTMLElement;
}

function type(el: HTMLElement, text: string) {
  const input = el.shadowRoot.querySelector('input') as HTMLInputElement;
  input.value = text;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('ch-otp-input form association', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('submits the code under its name', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" length="{4}"></ch-otp-input></form>`.replace('="{4}"', '="4"'));
    type(el, '1234');
    const form = document.getElementById('f') as HTMLFormElement;

    expect(new FormData(form).get('code')).toBe('1234');
    expect(internals(el).form).toBe(form);
  });

  it('submits only the sanitized digits', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" length="6"></ch-otp-input></form>`);
    type(el, '12-34 56x');
    const form = document.getElementById('f') as HTMLFormElement;

    expect(new FormData(form).get('code')).toBe('123456');
  });

  it('caps what it submits at the configured length', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" length="4"></ch-otp-input></form>`);
    type(el, '12345678');
    const form = document.getElementById('f') as HTMLFormElement;

    expect(new FormData(form).get('code')).toBe('1234');
  });

  it('is invalid when required and empty', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" required></ch-otp-input></form>`);

    expect(internals(el).checkValidity()).toBe(false);
    expect(new FormData(document.getElementById('f') as HTMLFormElement).get('code')).toBe('');
  });

  it('rejects submission while the code is incomplete and touched', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" length="6"></ch-otp-input></form>`);
    type(el, '123');
    // `focusout` does not cross the shadow boundary, so the touched state is
    // set on the host, which is where the component listens.
    el.dispatchEvent(new Event('focusout', { bubbles: true }));
    await settle();

    expect(internals(el).checkValidity()).toBe(false);
    expect(internals(el).validationMessage).toContain('6-character');
  });

  it('accepts a complete code', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" length="6"></ch-otp-input></form>`);
    type(el, '123456');
    el.dispatchEvent(new Event('focusout', { bubbles: true }));
    await settle();

    expect(internals(el).checkValidity()).toBe(true);
  });

  it('resets to its initial value', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" length="4" value="9999"></ch-otp-input></form>`);
    type(el, '1234');
    const form = document.getElementById('f') as HTMLFormElement;

    form.reset();
    await settle();

    expect(new FormData(form).get('code')).toBe('9999');
    expect((el.shadowRoot.querySelector('input') as HTMLInputElement).value).toBe('9999');
  });

  it('never submits a duplicate entry', async () => {
    const el = await mount(`<form id="f"><ch-otp-input name="code" length="4"></ch-otp-input></form>`);
    type(el, '1234');
    const form = document.getElementById('f') as HTMLFormElement;

    expect(new FormData(form).getAll('code')).toEqual(['1234']);
  });

  it('does not submit inside a disabled fieldset', async () => {
    await mount(`<form id="f"><fieldset disabled><ch-otp-input name="code" value="1234"></ch-otp-input></fieldset></form>`);
    const el = document.querySelector('ch-otp-input') as HTMLElement;
    const form = document.getElementById('f') as HTMLFormElement;

    expect((el.shadowRoot.querySelector('input') as HTMLInputElement).disabled).toBe(true);
    expect(new FormData(form).has('code')).toBe(false);
  });
});
