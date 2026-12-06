import { render, h, describe, it, expect, vi } from '@stencil/vitest';

import './ch-file-upload.tsx';

function fakeFile(name: string, type = 'application/octet-stream') {
  return { name, type, size: 10 } as File;
}

function pick(root: HTMLElement) {
  return root.shadowRoot.querySelector('input[type="file"]') as HTMLInputElement;
}

function button(root: HTMLElement) {
  return root.shadowRoot.querySelector('.pick') as HTMLButtonElement;
}

async function choose(root: HTMLElement, files: File[]) {
  const input = pick(root);
  Object.defineProperty(input, 'files', { value: files, configurable: true });
  input.dispatchEvent(new Event('change'));
  await new Promise(resolve => setTimeout(resolve, 0));
}

async function drop(root: HTMLElement, files: File[]) {
  const event = new Event('drop', { bubbles: true });
  Object.defineProperty(event, 'dataTransfer', { value: { files } });
  root.dispatchEvent(event);
  await new Promise(resolve => setTimeout(resolve, 0));
}

describe('ch-file-upload', () => {
  it('renders a button and a hidden native file input', async () => {
    const { root } = await render(<ch-file-upload />);
    const input = pick(root);

    expect(button(root)).not.toBeNull();
    expect(input.type).toBe('file');
    expect(input.tabIndex).toBe(-1);
  });

  it('forwards accept and multiple to the input', async () => {
    const { root } = await render(<ch-file-upload accept="image/*,.pdf" multiple />);
    const input = pick(root);

    expect(input.accept).toBe('image/*,.pdf');
    expect(input.multiple).toBe(true);
  });

  it('emits chChange with the picked files and lists their names', async () => {
    const { root, waitForChanges } = await render(<ch-file-upload multiple />);
    const spy = vi.fn();
    root.addEventListener('chChange', spy as EventListener);

    await choose(root, [fakeFile('a.png', 'image/png'), fakeFile('b.txt')]);
    await waitForChanges();

    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0][0].detail.map((f: File) => f.name)).toEqual(['a.png', 'b.txt']);
    expect(root.shadowRoot.textContent).toContain('a.png');
    expect(root.shadowRoot.textContent).toContain('b.txt');
  });

  it('keeps only the first file when multiple is off', async () => {
    const { root } = await render(<ch-file-upload />);
    const spy = vi.fn();
    root.addEventListener('chChange', spy as EventListener);

    await choose(root, [fakeFile('a.png'), fakeFile('b.png')]);

    expect(spy.mock.calls[0][0].detail).toHaveLength(1);
  });

  it('accepts dropped files matching accept and rejects the rest', async () => {
    const { root } = await render(<ch-file-upload accept="image/*" multiple />);
    const changed = vi.fn();
    const rejected = vi.fn();
    root.addEventListener('chChange', changed as EventListener);
    root.addEventListener('chReject', rejected as EventListener);

    await drop(root, [fakeFile('foto.png', 'image/png'), fakeFile('notas.txt', 'text/plain')]);

    expect(changed.mock.calls[0][0].detail.map((f: File) => f.name)).toEqual(['foto.png']);
    expect(rejected.mock.calls[0][0].detail.map((f: File) => f.name)).toEqual(['notas.txt']);
  });

  it('matches accept by extension', async () => {
    const { root } = await render(<ch-file-upload accept=".pdf" />);
    const spy = vi.fn();
    root.addEventListener('chChange', spy as EventListener);

    await drop(root, [fakeFile('doc.pdf', 'application/pdf')]);

    expect(spy).toHaveBeenCalledTimes(1);
  });

  it('does not emit chChange for a drop with only rejected files', async () => {
    const { root } = await render(<ch-file-upload accept="image/*" />);
    const changed = vi.fn();
    const rejected = vi.fn();
    root.addEventListener('chChange', changed as EventListener);
    root.addEventListener('chReject', rejected as EventListener);

    await drop(root, [fakeFile('x.txt', 'text/plain')]);

    expect(changed).not.toHaveBeenCalled();
    expect(rejected).toHaveBeenCalledTimes(1);
  });

  it('marks the zone while dragging and clears it on drop', async () => {
    const { root, waitForChanges } = await render(<ch-file-upload />);
    const zone = () => root.shadowRoot.querySelector('.zone');

    root.dispatchEvent(new Event('dragover', { bubbles: true }));
    await waitForChanges();
    expect(zone().className).toContain('zone--dragging');

    await drop(root, []);
    await waitForChanges();
    expect(zone().className).not.toContain('zone--dragging');
  });

  it('ignores drops and picker clicks while disabled', async () => {
    const { root } = await render(<ch-file-upload disabled />);
    const spy = vi.fn();
    root.addEventListener('chChange', spy as EventListener);

    await drop(root, [fakeFile('a.png')]);
    button(root).click();

    expect(spy).not.toHaveBeenCalled();
    expect(pick(root).disabled).toBe(true);
  });

  it('returns an empty selection from getFiles() initially', async () => {
    const { root } = await render(<ch-file-upload multiple />);
    const upload = root as HTMLElement & { getFiles: () => Promise<File[]> };

    expect(await upload.getFiles()).toEqual([]);
  });

  it('clear() empties the list, resets the input and emits chClear instead of chChange', async () => {
    const { root, waitForChanges } = await render(<ch-file-upload multiple />);
    const upload = root as HTMLElement & { clear: () => Promise<void>; getFiles: () => Promise<File[]> };
    const changed = vi.fn();
    const cleared = vi.fn();
    root.addEventListener('chChange', changed as EventListener);
    root.addEventListener('chClear', cleared as EventListener);

    await choose(root, [fakeFile('a.png')]);
    pick(root).value = String.raw`C:\fakepath\a.png`;
    await upload.clear();
    await waitForChanges();

    expect(root.shadowRoot.querySelector('.files')).toBeNull();
    expect(pick(root).value).toBe('');
    expect(await upload.getFiles()).toEqual([]);
    expect(cleared).toHaveBeenCalledTimes(1);
    expect(changed).toHaveBeenCalledTimes(1);
  });

  it('clear() drops the drag highlight', async () => {
    const { root, waitForChanges } = await render(<ch-file-upload />);
    const upload = root as HTMLElement & { clear: () => Promise<void> };
    const zone = () => root.shadowRoot.querySelector('.zone');

    root.dispatchEvent(new Event('dragover', { bubbles: true }));
    await waitForChanges();
    expect(zone().className).toContain('zone--dragging');

    await upload.clear();
    await waitForChanges();
    expect(zone().className).not.toContain('zone--dragging');
  });
});
