import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { createRequire, findPackageJSON } from 'node:module';
import { dirname, join, resolve } from 'node:path';

const libraryName = '@devschile/chucao';
const require = createRequire(import.meta.url);

export function libraryRoot() {
  try {
    return dirname(require.resolve(`${libraryName}/package.json`));
  } catch (error) {
    if (!(error instanceof Error) || !('code' in error) || !['MODULE_NOT_FOUND', 'ERR_PACKAGE_PATH_NOT_EXPORTED'].includes(String(error.code))) {
      throw error;
    }
    const checkout = resolve(import.meta.dirname, '../../..');
    if (existsSync(join(checkout, 'pnpm-workspace.yaml')) && existsSync(join(checkout, 'src/components'))) {
      return checkout;
    }
    if (error.code === 'ERR_PACKAGE_PATH_NOT_EXPORTED') {
      const manifest = findPackageJSON(libraryName, import.meta.url);
      if (manifest) {
        return dirname(manifest);
      }
    }
    throw new Error(`Could not resolve the ${libraryName} documentation package`, { cause: error });
  }
}

const componentReadme = (name: string) => `src/components/${name}/readme.md`;
const tokenFiles = {
  dark: { css: 'src/tokens/tokens.css', descriptions: 'chucao-tokens.json' },
  light: { css: 'src/global/themes/light.css', descriptions: 'chucao-tokens.light.json' },
};
type Theme = keyof typeof tokenFiles;

function sections(markdown: string, levels: RegExp) {
  const result = [{ heading: '', lines: [] as string[] }];
  let fence = '';
  for (const line of markdown.split(/\r?\n/)) {
    const marker = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (marker && !fence) {
      fence = marker[1];
    } else if (marker && fence && marker[1].startsWith(fence) && !marker[2].trim()) {
      fence = '';
    } else if (!fence) {
      const heading = levels.exec(line);
      if (heading) {
        result.push({ heading: heading[1].trim(), lines: [] });
        continue;
      }
    }
    result.at(-1)!.lines.push(line);
  }
  return result;
}

function table(lines: string[]) {
  const rows = lines
    .filter(line => line.startsWith('|'))
    .map(line =>
      line
        .slice(1, line.lastIndexOf('|'))
        .split(/(?<!\\)\|/)
        .map(cell =>
          cell
            .trim()
            .replace(/\\\|/g, '|')
            .replace(/^`(.+)`$/, '$1'),
        ),
    );
  const [headers, , ...data] = rows;
  return data.map(row => Object.fromEntries(headers.map((header, index) => [header.toLowerCase(), row[index] ?? ''])));
}

function componentDetails(markdown: string) {
  const api = new Map(sections(markdown, /^##\s+(.+)$/).map(({ heading, lines }) => [heading, lines]));
  return {
    markdown,
    props: table(api.get('Properties') ?? []),
    events: table(api.get('Events') ?? []),
    methods: sections((api.get('Methods') ?? []).join('\n'), /^###\s+(.+)$/)
      .slice(1)
      .map(({ heading, lines }) => ({ signature: heading.replace(/^`(.+)`$/, '$1'), markdown: lines.join('\n').trim() })),
    slots: table(api.get('Slots') ?? []).map(slot => Object.assign(slot, { slot: slot.slot || '(default)' })),
  };
}

function tokenDescriptions(node: unknown, path: string[] = [], descriptions = new Map<string, string>()) {
  if (typeof node !== 'object' || node === null) {
    return descriptions;
  }
  if ('$value' in node) {
    if ('$description' in node && typeof node.$description === 'string') {
      descriptions.set(`--${path.join('-')}`, node.$description);
    }
  } else {
    for (const [key, value] of Object.entries(node)) {
      if (!key.startsWith('$')) {
        tokenDescriptions(value, [...path, key], descriptions);
      }
    }
  }
  return descriptions;
}

export function createCatalog(root: string) {
  const read = (file: string) => readFileSync(join(root, file), 'utf8');
  const listComponents = () => {
    const path = join(root, 'src/components');
    const entries = existsSync(path) ? readdirSync(path, { withFileTypes: true }) : [];
    const names = entries
      .filter(entry => entry.isDirectory() && entry.name.startsWith('ch-') && existsSync(join(root, componentReadme(entry.name))))
      .map(entry => entry.name)
      .toSorted();
    if (names.length === 0) {
      throw new Error('The installed @devschile/chucao has no component readmes; upgrade to >=2.13.0.');
    }
    return names;
  };

  const tokenValues = (theme: Theme) => [...read(tokenFiles[theme].css).matchAll(/^\s*(--[a-z0-9-]+):\s*([^;]+);/gm)].map(([, name, value]) => ({ name, value: value.trim() }));

  return {
    listComponents,
    getComponent(name: string) {
      const names = listComponents();
      if (!names.includes(name)) {
        throw new Error(`Unknown component "${name}". Valid names: ${names.join(', ')}`);
      }
      return { name, ...componentDetails(read(componentReadme(name))) };
    },
    listTokens(theme: Theme = 'dark') {
      return tokenValues(theme).map(({ name }) => name);
    },
    getTokens(name?: string, theme: Theme = 'dark') {
      const descriptions = tokenDescriptions(JSON.parse(read(tokenFiles[theme].descriptions)));
      const tokens = tokenValues(theme).map(({ name: tokenName, value }) => ({ name: tokenName, value, description: descriptions.get(tokenName) ?? null }));
      if (name === undefined) {
        return tokens;
      }
      const token = tokens.find(entry => entry.name === name);
      if (!token) {
        throw new Error(`Unknown token "${name}". Use list_tokens to see valid names.`);
      }
      return token;
    },
    searchDocs(query: string, limit = 10) {
      const needle = query.trim().toLowerCase();
      if (!needle) {
        return [];
      }
      const files = [
        ...readdirSync(join(root, 'docs'), { withFileTypes: true })
          .filter(entry => entry.isFile() && entry.name.endsWith('.md'))
          .map(entry => `docs/${entry.name}`)
          .toSorted(),
        ...listComponents().map(componentReadme),
      ];
      const matches = files.flatMap(file =>
        sections(read(file), /^#{1,6}\s+(.+)$/).flatMap(({ heading, lines }) => {
          const body = lines.join(' ').replace(/\s+/g, ' ').trim();
          const index = body.toLowerCase().indexOf(needle);
          const headingMatch = heading.toLowerCase().includes(needle);
          if (!headingMatch && index === -1) {
            return [];
          }
          const start = Math.max(0, index - 60);
          const end = start + Math.max(200, needle.length + 60);
          const snippet = body ? `${start > 0 ? '…' : ''}${body.slice(start, end)}${end < body.length ? '…' : ''}` : heading;
          return [{ file, heading: heading || 'Overview', snippet, headingMatch }];
        }),
      );
      return matches
        .toSorted((left, right) => Number(right.headingMatch) - Number(left.headingMatch))
        .slice(0, limit)
        .map(({ file, heading, snippet }) => ({ file, heading, snippet }));
    },
  };
}
