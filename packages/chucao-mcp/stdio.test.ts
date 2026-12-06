import { resolve } from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import { expect, it } from 'vitest';

it('exposes exactly five tools and serves light tokens over stdio', async () => {
  const client = new Client({ name: 'chucao-stdio-test', version: '1.0.0' });
  const transport = new StdioClientTransport({ command: process.execPath, args: [resolve(import.meta.dirname, 'dist/index.js')] });

  try {
    await client.connect(transport);
    const { tools } = await client.listTools();
    expect(tools.map(tool => tool.name).toSorted()).toEqual(['get_component', 'get_tokens', 'list_components', 'list_tokens', 'search_docs']);

    const result = await client.callTool({ name: 'get_tokens', arguments: { name: '--color-background-base', theme: 'light' } });
    expect(result.isError).not.toBe(true);
    expect(result.content).toEqual([{ type: 'text', text: JSON.stringify({ name: '--color-background-base', value: '#f6f3fa', description: 'Fondo base' }) }]);
  } finally {
    await client.close();
  }
});
