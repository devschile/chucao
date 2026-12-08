import { render, h, describe, it, expect } from '@stencil/vitest';

import '../ch-avatar/ch-avatar';
import './ch-avatar-group.tsx';

// mock-doc keeps a JSX child array out of the rendered tree, so the avatars
// are mounted as real markup and the group is asked to re-read them the way a
// firing `slotchange` would. The browser spec covers the slot on its own.
async function mount(attrs: Record<string, unknown>, names: string[]) {
  const { root, waitForChanges } = await render(<ch-avatar-group {...attrs}></ch-avatar-group>);
  for (const [name, attr] of Object.entries(attrs)) {
    root.setAttribute(name.toLowerCase(), String(attr));
  }
  await waitForChanges();
  root.innerHTML = names.map(name => `<ch-avatar name="${name}"></ch-avatar>`).join('');
  (root as unknown as { sync: () => void }).sync();
  await waitForChanges();
  return root;
}

function avatars(root: HTMLElement) {
  return Array.from(root.querySelectorAll('ch-avatar')) as HTMLElement[];
}

function overflow(root: HTMLElement) {
  return root.shadowRoot.querySelector('.avatar-group-overflow');
}

describe('ch-avatar-group', () => {
  it('renders the slotted avatars with no overflow by default', async () => {
    const root = await mount({}, ['Ada', 'Grace', 'Huemul']);

    expect(avatars(root)).toHaveLength(3);
    expect(overflow(root)).toBeNull();
  });

  it('hides the avatars past max and renders the +N pill', async () => {
    const root = await mount({ max: 2 }, ['Ada', 'Grace', 'Huemul', 'Lin']);

    const [ada, grace, huemul, lin] = avatars(root);
    expect(ada.hidden).toBe(false);
    expect(grace.hidden).toBe(false);
    expect(huemul.hidden).toBe(true);
    expect(lin.hidden).toBe(true);
    expect(overflow(root).textContent).toBe('+2');
  });

  it('uses total instead of the slotted length when given', async () => {
    const root = await mount({ max: 3, total: 42 }, ['Ada', 'Grace', 'Huemul']);

    expect(overflow(root).textContent).toBe('+39');
  });

  it('never counts below the slotted length', async () => {
    const root = await mount({ max: 1, total: 1 }, ['Ada', 'Grace']);

    expect(overflow(root).textContent).toBe('+1');
  });

  it('propagates size to every slotted avatar and the pill', async () => {
    const root = await mount({ size: 'lg' }, ['Ada', 'Grace']);

    for (const avatar of avatars(root)) {
      expect(avatar.getAttribute('size')).toBe('lg');
    }
    expect(root.getAttribute('size')).toBe('lg');
  });

  it('labels the group and keeps a hidden summary for the count', async () => {
    const root = await mount({ label: '42 contribuyentes', max: 3, total: 42 }, ['Ada']);

    expect(root.shadowRoot.querySelector('[role="group"]').getAttribute('aria-label')).toBe('42 contribuyentes');
    expect(root.shadowRoot.querySelector('.avatar-group-summary').textContent).toBe('42 contribuyentes');
  });

  it('treats max 0 as showing only the counter', async () => {
    const root = await mount({ max: 0, total: 5 }, ['Ada', 'Grace']);

    expect(avatars(root).every(avatar => avatar.hidden)).toBe(true);
    expect(overflow(root).textContent).toBe('+5');
  });
});
