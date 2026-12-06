import { describe, it, expect, beforeEach } from 'vitest';
import '/dist/components/ch-file-upload.js';

/**
 * mock-doc cannot build a real `FileList`, so `input.files` and `input.value`
 * there are whatever a spec stubs in. These specs set files through a real
 * `DataTransfer` to prove that `clear()` resets the native input — which is
 * what lets the browser fire `change` again for the same file — and walk the
 * submit story a consumer inside a `<form>` follows.
 */

type Upload = HTMLElement & { clear: () => Promise<void>; getFiles: () => Promise<File[]> };

const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 50))));

async function mount(attrs = 'multiple', parent: HTMLElement = document.body): Promise<Upload> {
  await customElements.whenDefined('ch-file-upload');
  const holder = document.createElement('div');
  holder.innerHTML = `<ch-file-upload ${attrs}></ch-file-upload>`;
  const el = holder.firstElementChild as Upload;
  parent.append(el);
  await settle();
  return el;
}

const input = (el: Upload) => el.shadowRoot!.querySelector('input[type="file"]') as HTMLInputElement;
const listed = (el: Upload) => Array.from(el.shadowRoot!.querySelectorAll('.files li')).map(li => li.textContent);

function file(name: string, type = 'text/plain') {
  return new File(['contenido'], name, { type });
}

async function choose(el: Upload, files: File[]) {
  const transfer = new DataTransfer();
  files.forEach(entry => transfer.items.add(entry));
  const field = input(el);
  field.files = transfer.files;
  field.dispatchEvent(new Event('change', { bubbles: true }));
  await settle();
}

function record(el: Upload, name: string) {
  const seen: unknown[] = [];
  el.addEventListener(name, ev => seen.push((ev as CustomEvent).detail));
  return seen;
}

describe('ch-file-upload', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('lists the chosen files and returns a copy of them from getFiles()', async () => {
    const el = await mount();

    await choose(el, [file('a.txt'), file('b.png', 'image/png')]);

    expect(listed(el)).toEqual(['a.txt', 'b.png']);
    const files = await el.getFiles();
    expect(files.map(entry => entry.name)).toEqual(['a.txt', 'b.png']);
    files.pop();
    const again = await el.getFiles();
    expect(again.map(entry => entry.name)).toEqual(['a.txt', 'b.png']);
  });

  it('clear() empties the list and the native input and fires chClear once', async () => {
    const el = await mount();
    const clears = record(el, 'chClear');
    const changes = record(el, 'chChange');

    await choose(el, [file('a.txt')]);
    expect(input(el).value).not.toBe('');

    await el.clear();
    await settle();

    expect(listed(el)).toEqual([]);
    expect(input(el).value).toBe('');
    expect(input(el).files).toHaveLength(0);
    expect(await el.getFiles()).toEqual([]);
    expect(clears).toHaveLength(1);
    expect(changes).toHaveLength(1);
  });

  it('fires chChange again for the same file after clear()', async () => {
    const el = await mount('');
    const changes = record(el, 'chChange') as File[][];
    const same = file('recibo.pdf', 'application/pdf');

    await choose(el, [same]);
    await el.clear();
    await settle();
    await choose(el, [same]);

    expect(changes).toHaveLength(2);
    expect(changes[1].map(entry => entry.name)).toEqual(['recibo.pdf']);
    expect(listed(el)).toEqual(['recibo.pdf']);
  });

  it('never fires chClear on a selection change', async () => {
    const el = await mount();
    const clears = record(el, 'chClear');

    await choose(el, [file('a.txt')]);
    await choose(el, [file('b.txt')]);

    expect(clears).toHaveLength(0);
  });

  it('supports the submit story: getFiles() into FormData, then clear() on success and on reset', async () => {
    const form = document.createElement('form');
    form.innerHTML = '<input name="nota" value="almuerzo" />';
    document.body.append(form);
    const el = await mount('multiple', form);
    const sent: FormData[] = [];
    form.addEventListener('submit', async ev => {
      ev.preventDefault();
      const data = new FormData(form);
      const files = await el.getFiles();
      files.forEach(entry => data.append('adjuntos', entry));
      sent.push(data);
      await el.clear();
    });
    form.addEventListener('reset', () => el.clear());

    await choose(el, [file('a.txt'), file('b.txt')]);
    expect(new FormData(form).getAll('adjuntos')).toEqual([]);

    form.requestSubmit();
    await settle();

    expect(sent).toHaveLength(1);
    expect(sent[0].get('nota')).toBe('almuerzo');
    expect((sent[0].getAll('adjuntos') as File[]).map(entry => entry.name)).toEqual(['a.txt', 'b.txt']);
    expect(listed(el)).toEqual([]);

    await choose(el, [file('c.txt')]);
    form.reset();
    await settle();

    expect(listed(el)).toEqual([]);
    expect(input(el).value).toBe('');
  });
});
