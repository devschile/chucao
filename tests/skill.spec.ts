import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { expect, it } from '@stencil/vitest';

it('keeps the shipped skill catalog in sync with the component folders and generated token CSS', () => {
  const generator = fileURLToPath(new URL('../scripts/generate-skill.mjs', import.meta.url));
  const { status, stderr, error } = spawnSync(process.execPath, [generator, '--check'], { encoding: 'utf8' });
  expect(status, error?.message || stderr).toBe(0);
});
