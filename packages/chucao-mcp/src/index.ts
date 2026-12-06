#!/usr/bin/env node
const nodeVersion = process.versions.node;
if (Number(nodeVersion.split('.')[0]) < 24) {
  console.error(`@devschile/chucao-mcp requires Node.js 24 or newer; found Node.js ${nodeVersion}.`);
  process.exitCode = 1;
} else {
  await import('./server.js');
}
