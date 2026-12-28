import { mkdirSync, mkdtempSync, readdirSync, rmSync, unlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createCatalog, libraryRoot } from './src/catalog.js';

describe('MCP catalog', () => {
  let root: string;
  let catalog: ReturnType<typeof createCatalog>;
  const readmePath = 'src/components/ch-test/readme.md';
  const markdown = [
    '# ch-test',
    'A fixture for phrase search.',
    '## Properties',
    '| Property | Attribute | Description | Type | Default |',
    '| -------- | --------- | ------------| ---- | ------- |',
    '| `size` | `size` | Control size. | `"sm" \\| "md"` | `"md"` |',
    '## Events',
    '| Event | Description | Type |',
    '| ----- | ----------- | ---- |',
    '| `chChange` | Emitted after a change. | `CustomEvent<void>` |',
    '## Methods',
    '### `focus() => Promise<void>`',
    'Focus the control.',
    '#### Returns',
    'Type: `Promise<void>`',
    '## Slots',
    '| Slot | Description |',
    '| ---- | ----------- |',
    '|      | Default content |',
  ].join('\n');

  function write(file: string, content: string) {
    const path = join(root, file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }

  beforeEach(() => {
    root = mkdtempSync(join(tmpdir(), 'chucao-mcp-test-'));
    catalog = createCatalog(root);
    write(readmePath, markdown);
    write('src/components/ch-unlisted/other.md', '# Not a component readme');
    write('docs/guide.md', 'Introductory text.\n\n# Guide\n\n## Phrase search\n\nUse a component with confidence.');
    write('src/tokens/tokens.css', ':root {\n  --spacing-sm: 0.5rem;\n  --color-test: red;\n}');
    write('chucao-tokens.json', JSON.stringify({ spacing: { sm: { $value: '0.5rem', $description: 'Small gap' } } }));
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  it('discovers components from readmes and drops a component when its readme is deleted', () => {
    write('src/components/ch-other/readme.md', '# ch-other');
    expect(catalog.listComponents()).toEqual(['ch-other', 'ch-test']);
    expect(() => catalog.getComponent('../docs/guide')).toThrow('Valid names: ch-other, ch-test');
    unlinkSync(join(root, readmePath));
    expect(catalog.listComponents()).toEqual(['ch-other']);
  });

  it('explains how to upgrade if no component readmes were shipped', () => {
    const message = 'The installed @devschile/chucao has no component readmes; upgrade to >=2.13.0.';
    unlinkSync(join(root, readmePath));
    expect(() => catalog.listComponents()).toThrow(message);
    rmSync(join(root, 'src/components'), { recursive: true });
    expect(() => catalog.listComponents()).toThrow(message);
  });

  it('returns Markdown and parses the Stencil API sections', () => {
    expect(catalog.getComponent('ch-test')).toEqual({
      name: 'ch-test',
      markdown,
      props: [{ property: 'size', attribute: 'size', description: 'Control size.', type: '"sm" | "md"', default: '"md"' }],
      events: [{ event: 'chChange', description: 'Emitted after a change.', type: 'CustomEvent<void>' }],
      methods: [{ signature: 'focus() => Promise<void>', markdown: 'Focus the control.\n#### Returns\nType: `Promise<void>`' }],
      slots: [{ slot: '(default)', description: 'Default content' }],
    });
  });

  it('keeps escaped pipes inside a cell and ignores the pipes in a type', () => {
    write(
      'src/components/ch-unions/readme.md',
      [
        '# ch-unions',
        '## Properties',
        '| Property  | Attribute | Description | Type | Default |',
        '| --------- | --------- | ----------- | ---- | ------- |',
        '| `variant` | `variant` | The kind. | `"a" \\| "b" \\| "c"` | `"a"` |',
        '| `plain`   | `plain`   | No pipe. | `string` | `undefined` |',
      ].join('\n'),
    );
    const { props } = catalog.getComponent('ch-unions');
    expect(props).toEqual([
      { property: 'variant', attribute: 'variant', description: 'The kind.', type: '"a" | "b" | "c"', default: '"a"' },
      { property: 'plain', attribute: 'plain', description: 'No pipe.', type: 'string', default: 'undefined' },
    ]);
  });

  it('uses CSS for token names and values and the token source for descriptions', () => {
    expect(catalog.listTokens()).toEqual(['--spacing-sm', '--color-test']);
    const spacing = { name: '--spacing-sm', value: '0.5rem', description: 'Small gap' };
    expect(catalog.getTokens('--spacing-sm')).toEqual(spacing);
    expect(catalog.getTokens()).toEqual([spacing, { name: '--color-test', value: 'red', description: null }]);
    expect(() => catalog.getTokens('--missing')).toThrow('Unknown token');
  });

  it('reads the light CSS and light token descriptions when that theme is selected', () => {
    write('src/global/themes/light.css', ':root {\n  --color-test: blue;\n}');
    write('chucao-tokens.light.json', JSON.stringify({ color: { test: { $value: 'blue', $description: 'Light background' } } }));
    const token = { name: '--color-test', value: 'blue', description: 'Light background' };
    expect(catalog.listTokens('light')).toEqual(['--color-test']);
    expect(catalog.getTokens('--color-test', 'light')).toEqual(token);
    expect(catalog.getTokens(undefined, 'light')).toEqual([token]);
  });

  it('searches guides and component readmes, ranks heading matches first, and limits results', () => {
    const guideResult = { file: 'docs/guide.md', heading: 'Phrase search', snippet: 'Use a component with confidence.' };
    expect(catalog.searchDocs('PHRASE SEARCH')).toEqual([guideResult, { file: readmePath, heading: 'ch-test', snippet: 'A fixture for phrase search.' }]);
    expect(catalog.searchDocs('phrase search', 1)).toEqual([guideResult]);
    expect(catalog.searchDocs('not documented')).toEqual([]);
    expect(catalog.searchDocs('introductory text')).toEqual([{ file: 'docs/guide.md', heading: 'Overview', snippet: 'Introductory text.' }]);
  });
});

it('lists exactly the component directories in the Chucao checkout', () => {
  const checkout = resolve(import.meta.dirname, '../..');
  const root = libraryRoot();
  expect(root).toBe(checkout);
  const names = readdirSync(join(checkout, 'src/components'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('ch-'))
    .map(entry => entry.name)
    .toSorted();
  expect(createCatalog(root).listComponents()).toEqual(names);
});

it('serves every README-backed component from the real checkout, not just its name', () => {
  // The catalog parses the generated readmes at runtime, so a component that
  // ships without one is invisible to an agent even though the folder exists.
  // Props are not asserted per component: pure containers such as ch-card
  // legitimately expose none.
  const catalog = createCatalog(libraryRoot());
  for (const name of catalog.listComponents()) {
    const { markdown } = catalog.getComponent(name);
    expect(markdown.trim(), `${name} has an empty readme`).not.toBe('');
  }
});

it('documents the developer-brand components with props and a summary', () => {
  const catalog = createCatalog(libraryRoot());
  for (const name of ['ch-kbd', 'ch-avatar', 'ch-avatar-group', 'ch-code-block']) {
    const { props, markdown } = catalog.getComponent(name);
    expect(markdown.length, `${name} has no description`).toBeGreaterThan(200);
    expect(props.length, `${name} exposes no props to an agent`).toBeGreaterThan(0);
  }
});

it('documents the 2.16.0 components with props and a summary', () => {
  const catalog = createCatalog(libraryRoot());
  for (const name of [
    'ch-app-bar',
    'ch-site-footer',
    'ch-chip',
    'ch-search-input',
    'ch-popover',
    'ch-form-section',
    'ch-filter-bar',
    'ch-stepper',
    'ch-prose',
    'ch-theme-toggle',
  ]) {
    const { props, markdown } = catalog.getComponent(name);
    expect(markdown.length, `${name} has no description`).toBeGreaterThan(200);
    expect(props.length, `${name} exposes no props to an agent`).toBeGreaterThan(0);
  }
});
