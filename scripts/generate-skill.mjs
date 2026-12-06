import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { format, resolveConfig } from 'prettier';
import { realComponents, realTokens } from './ai-catalog.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const skill = join(root, 'packages', 'chucao-skill');
const read = file => readFileSync(join(skill, file), 'utf8');
const components = realComponents(root);
const tokens = realTokens(root);
// The allow-list table must stay above ## Rules so event tables cannot supply component summaries.
const [aiGuide, rules] = readFileSync(join(root, 'docs', 'ai.md'), 'utf8').split(/^## Rules$/m);
const summaries = new Map(Array.from(aiGuide.matchAll(/^\|\s*`(ch-[a-z0-9-]+)`\s*\|\s*(.+?)\s*\|$/gm), match => match.slice(1)));
if (rules === undefined || summaries.size !== components.length || components.some(tag => !summaries.has(tag))) {
  throw new Error('docs/ai.md: the component allow-list table must stay above ## Rules and contain one Tag and Purpose row for every component.');
}
const check = process.argv.includes('--check');

async function render(file, heading, lines) {
  const path = join(skill, file);
  const source = read(file);
  const section = `\n## ${heading}\n`;
  const start = source.indexOf(section);
  if (start === -1 || /^## /m.test(source.slice(start + section.length))) {
    throw new Error(`${file}: expected "${heading}" as the last section`);
  }
  return format(`${source.slice(0, start)}${section}\n${lines.join('\n')}\n`, { ...(await resolveConfig(path)), filepath: path });
}

function validate(file, content) {
  // SKILL.md loads into every active prompt; references load only on demand.
  const limit = file === 'SKILL.md' ? 8000 : 20000;
  if (Buffer.byteLength(content) >= limit) {
    throw new Error(`${file}: must be under ${limit} bytes`);
  }
  for (const [, tag] of content.matchAll(/(?:<\/?|`)(ch-[a-z0-9-]+)(?=[\s/>`])/g)) {
    if (!components.includes(tag)) {
      throw new Error(`${file}: unknown component ${tag}`);
    }
  }
  for (const [, token] of content.matchAll(/var\((--[a-z0-9-]+)[),]/g)) {
    if (token !== '--token-name' && !tokens.has(token)) {
      throw new Error(`${file}: unknown token ${token}`);
    }
  }
}

const files = {
  'SKILL.md': await render(
    'SKILL.md',
    'Component allow-list',
    components.map(tag => `- \`${tag}\``),
  ),
  'references/tokens.md': await render(
    'references/tokens.md',
    'Available tokens',
    [...tokens].sort().map(token => `- \`${token}\``),
  ),
  'references/components.md': await render(
    'references/components.md',
    'Component index',
    components.map(tag => `- [\`${tag}\`](https://devschile.github.io/chucao/components/${tag}/): ${summaries.get(tag)}`),
  ),
};

for (const file of readdirSync(join(skill, 'references')).filter(name => name.endsWith('.md'))) {
  const path = `references/${file}`;
  validate(path, files[path] ?? read(path));
}
validate('SKILL.md', files['SKILL.md']);

for (const [file, content] of Object.entries(files)) {
  if (check) {
    const onDisk = read(file);
    if (onDisk !== content) {
      if (file === 'SKILL.md') {
        try {
          validate(file, onDisk);
        } catch (error) {
          console.error(`[skill] ${error.message}`);
        }
      }
      console.error(`[skill] ${file} is out of date. Run pnpm run generate:skill.`);
      process.exitCode = 1;
    }
  } else {
    writeFileSync(join(skill, file), content);
  }
}
if (!process.exitCode) {
  console.log(`[skill] ${components.length} components and ${tokens.size} tokens ${check ? 'verified' : 'generated'}`);
}
