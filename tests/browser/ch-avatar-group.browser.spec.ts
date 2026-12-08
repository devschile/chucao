import { describe, it, expect, beforeEach } from 'vitest';
// The component stylesheets read the design tokens as custom properties, and
// only chucao.css defines them on the page.
import '/dist/chucao/chucao.css';
import '/dist/components/ch-avatar.js';
import '/dist/components/ch-avatar-group.js';

/**
 * mock-doc never fires `slotchange` and cannot measure overlap, so the group's
 * real contract — re-reading the slotted avatars on insert/remove, hiding past
 * `max`, propagating `size`, and the `+N` pill — is verified here against the
 * built components in Chromium.
 */

const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))));

async function mount({ attrs = '', count = 3 } = {}) {
  await customElements.whenDefined('ch-avatar-group');
  const host = document.createElement('div');
  host.innerHTML = `<ch-avatar-group ${attrs}>${Array.from({ length: count }, (_, index) => `<ch-avatar name="Persona ${index + 1}"></ch-avatar>`).join('')}</ch-avatar-group>`;
  document.body.append(host);
  await settle();
  const element = host.querySelector('ch-avatar-group') as HTMLElement;
  return { host, element };
}

function avatars(element: HTMLElement) {
  return Array.from(element.querySelectorAll('ch-avatar')) as HTMLElement[];
}

function pill(element: HTMLElement) {
  return element.shadowRoot!.querySelector('.avatar-group-overflow') as HTMLElement | null;
}

describe('ch-avatar-group (browser)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('reacts to slotchange and truncates at max', async () => {
    const { element } = await mount({ attrs: 'max="2"' });
    const faces = avatars(element);

    expect(faces).toHaveLength(3);
    expect(faces.map(face => face.hidden)).toEqual([false, false, true]);
    expect(pill(element)!.textContent).toBe('+1');
  });

  it('uses total for the overflow badge', async () => {
    const { element } = await mount({ attrs: 'max="3" total="42"' });

    expect(pill(element)!.textContent).toBe('+39');
    expect(avatars(element).every(face => !face.hidden)).toBe(true);
  });

  it('propagates size to every slotted avatar on slotchange', async () => {
    const { element } = await mount({ attrs: 'size="lg"' });

    for (const face of avatars(element)) {
      expect(face.getAttribute('size')).toBe('lg');
    }
    // The avatar host is actually sized by the propagated attribute.
    const width = avatars(element)[0].getBoundingClientRect().width;
    expect(width).toBeGreaterThan(40);
  });

  it('recomputes when a child is added and removed', async () => {
    const { element } = await mount({ attrs: 'max="2"' });
    expect(pill(element)!.textContent).toBe('+1');

    const extra = document.createElement('ch-avatar');
    extra.setAttribute('name', 'Nueva Persona');
    element.append(extra);
    await settle();
    expect(avatars(element)).toHaveLength(4);
    expect(extra.hidden).toBe(true);
    expect(pill(element)!.textContent).toBe('+2');

    extra.remove();
    await settle();
    expect(avatars(element)).toHaveLength(3);
    expect(pill(element)!.textContent).toBe('+1');
  });

  it('overlaps the faces and keeps each one the same size', async () => {
    const { element } = await mount({ attrs: 'max="3"' });
    const boxes = avatars(element).map(face => face.getBoundingClientRect());

    expect(boxes[1].left).toBeLessThan(boxes[0].right);
    expect(boxes.every(box => Math.abs(box.width - boxes[0].width) < 1)).toBe(true);
  });

  it('measures the pill to the avatar height so the row stays aligned', async () => {
    const { element } = await mount({ attrs: 'max="2"' });
    const avatar = avatars(element)[0].getBoundingClientRect();
    const badge = pill(element)!.getBoundingClientRect();

    expect(Math.abs(badge.height - avatar.height)).toBeLessThan(1);
  });

  it('names the group and hides the decorative faces from the accessibility tree', async () => {
    const { element } = await mount({ attrs: 'max="2" label="42 contribuyentes"' });
    const group = element.shadowRoot!.querySelector('[role="group"]')!;

    expect(group.getAttribute('aria-label')).toBe('42 contribuyentes');
    expect(pill(element)!.getAttribute('aria-hidden')).toBe('true');
  });
});
