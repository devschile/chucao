import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export function realComponents(root) {
  return readdirSync(join(root, 'src', 'components'), { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith('ch-'))
    .map(entry => entry.name)
    .sort();
}

export function realTokens(root) {
  const css = readFileSync(join(root, 'src', 'tokens', 'tokens.css'), 'utf8');
  return new Set(Array.from(css.matchAll(/^\s*(--[a-z0-9-]+):/gm), match => match[1]));
}
