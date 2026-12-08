import { render, h, describe, it, expect } from '@stencil/vitest';

import { initialsFor } from './initials';
import './ch-avatar.tsx';

describe('ch-avatar', () => {
  it('renders the image when src is present', async () => {
    const { root } = await render(<ch-avatar src="https://example.com/ada.png" name="Ada Lovelace" />);
    const image = root.shadowRoot.querySelector('img');

    expect(image).not.toBeNull();
    expect(image.getAttribute('src')).toBe('https://example.com/ada.png');
    expect(image.getAttribute('alt')).toBe('');
  });

  it('falls back to the initials when the image fails to load', async () => {
    const { root, waitForChanges } = await render(<ch-avatar src="https://example.com/broken.png" name="Ada Lovelace" />);

    root.shadowRoot.querySelector('img').dispatchEvent(new Event('error'));
    await waitForChanges();

    expect(root.shadowRoot.querySelector('img')).toBeNull();
    expect(root.shadowRoot.querySelector('.avatar-initials').textContent).toBe('AL');
  });

  it('retries the image when src changes after a failure', async () => {
    const { root, waitForChanges } = await render(<ch-avatar src="https://example.com/broken.png" name="Ada Lovelace" />);

    root.shadowRoot.querySelector('img').dispatchEvent(new Event('error'));
    await waitForChanges();
    expect(root.shadowRoot.querySelector('.avatar-initials')).not.toBeNull();

    root.setAttribute('src', 'https://example.com/ada.png');
    await waitForChanges();

    expect(root.shadowRoot.querySelector('img')).not.toBeNull();
    expect(root.shadowRoot.querySelector('.avatar-initials')).toBeNull();
  });

  it('prefers explicit initials over the computed ones', async () => {
    const { root } = await render(<ch-avatar name="Ada Lovelace" initials="AL" />);

    expect(root.shadowRoot.querySelector('.avatar-initials').textContent).toBe('AL');
  });

  it('uppercases and clamps explicit initials to three characters', async () => {
    const { root } = await render(<ch-avatar initials=".wise" />);

    expect(root.shadowRoot.querySelector('.avatar-initials').textContent).toBe('.WI');
  });

  it('renders a generic glyph when both src and name are missing', async () => {
    const { root } = await render(<ch-avatar />);

    expect(root.shadowRoot.querySelector('.avatar-icon')).not.toBeNull();
    expect(root.shadowRoot.querySelector('.avatar-initials')).toBeNull();
  });

  it('names the host with alt, then name, then a generic label', async () => {
    const withAlt = await render(<ch-avatar name="Ada Lovelace" alt="Ada" />);
    const withName = await render(<ch-avatar name="Ada Lovelace" />);
    const bare = await render(<ch-avatar />);

    expect(withAlt.root.getAttribute('aria-label')).toBe('Ada');
    expect(withName.root.getAttribute('aria-label')).toBe('Ada Lovelace');
    expect(bare.root.getAttribute('aria-label')).toBe('Avatar');
    expect(withName.root.getAttribute('role')).toBe('img');
  });

  it('hides itself from the accessibility tree when decorative', async () => {
    const { root } = await render(<ch-avatar name="Ada Lovelace" decorative />);

    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.hasAttribute('role')).toBe(false);
    expect(root.hasAttribute('aria-label')).toBe(false);
  });

  it('renders a status dot, announced only when it has a label', async () => {
    const labelled = await render(<ch-avatar name="Ada" status="online" statusLabel="En línea" />);
    const plain = await render(<ch-avatar name="Ada" status="busy" />);

    const dot = labelled.root.shadowRoot.querySelector('.avatar-status');
    expect(dot.className).toContain('avatar-status--online');
    expect(dot.getAttribute('aria-label')).toBe('En línea');
    expect(plain.root.shadowRoot.querySelector('.avatar-status').getAttribute('aria-hidden')).toBe('true');
  });

  it('applies size and shape classes', async () => {
    const { root } = await render(<ch-avatar name="Ada" size="xl" shape="rounded" />);

    expect(root.className).toContain('avatar--xl');
    expect(root.className).toContain('avatar--rounded');
  });
});

describe('initialsFor', () => {
  it('takes the first letter of the first and last word', () => {
    expect(initialsFor('Ada Lovelace')).toBe('AL');
    expect(initialsFor('Grace Brewster Murray Hopper')).toBe('GH');
  });

  it('takes a single letter from a one-word name', () => {
    expect(initialsFor('Huemul')).toBe('H');
  });

  it('strips accents', () => {
    expect(initialsFor('José Pérez')).toBe('JP');
  });

  it('keeps the accented letter itself, not its base letter', () => {
    // The accent is only used to find the first letter, never removed from
    // the result, so the initials read the way the name is written.
    expect(initialsFor('Ángel Ñúñez')).toBe('ÁÑ');
  });

  it('collapses extra whitespace between words', () => {
    expect(initialsFor('  Ada   Lovelace  ')).toBe('AL');
  });

  it('treats usernames as words', () => {
    expect(initialsFor('juan_brujo')).toBe('JB');
    expect(initialsFor('hector.palma')).toBe('HP');
  });

  it('ignores punctuation-only input', () => {
    expect(initialsFor('-- __')).toBe('');
    expect(initialsFor('')).toBe('');
  });
});
