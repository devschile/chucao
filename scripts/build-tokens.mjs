import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = join(root, '.toki', 'out');
const tokensDir = join(root, 'src', 'tokens');
const lightThemePath = join(root, 'src', 'global', 'themes', 'light.css');

// `toki build` runs once per theme into its own output directory: a single
// multi-theme run cleans the shared output dir between themes and would drop
// the previous theme's artifacts.
for (const theme of ['dark', 'light']) {
  execFileSync('toki', ['build', '--theme', theme, '--output', join(outDir, theme)], { cwd: root, stdio: 'inherit' });
}

const darkDir = join(outDir, 'dark', 'stencil');
rmSync(tokensDir, { recursive: true, force: true });
mkdirSync(tokensDir, { recursive: true });

const darkFiles = {
  'tokens.dark.css': 'tokens.css',
  'tokens.dark.ts': 'tokens.ts',
  'tokens.dark.d.ts': 'tokens.d.ts',
  'types.dark.ts': 'types.ts',
  'README.md': 'README.md',
};
for (const [from, to] of Object.entries(darkFiles)) {
  cpSync(join(darkDir, from), join(tokensDir, to));
}

const lightCss = readFileSync(join(outDir, 'light', 'stencil', 'tokens.light.css'), 'utf8');
const themedCss = lightCss.replace(':root', '[data-theme="light"]');
if (themedCss === lightCss) {
  throw new Error('tokens.light.css has no :root selector to scope');
}
mkdirSync(dirname(lightThemePath), { recursive: true });
writeFileSync(lightThemePath, themedCss);
