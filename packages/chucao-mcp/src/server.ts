import { readFileSync } from 'node:fs';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { createCatalog, libraryRoot } from './catalog.js';

const { name: packageName, version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const server = new McpServer({ name: packageName, version });
const catalog = createCatalog(libraryRoot());
const json = (value: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(value) }] });
const themeSchema = z.enum(['dark', 'light']).optional();

server.registerTool('list_components', { description: 'List available Chucao component tags.', inputSchema: {} }, () => json(catalog.listComponents()));

server.registerTool('get_component', { description: 'Get the README, props, events, methods, and slots for a component.', inputSchema: { name: z.string().min(1) } }, ({ name }) =>
  json(catalog.getComponent(name)),
);

server.registerTool(
  'list_tokens',
  { description: 'List Chucao CSS custom property names for the dark (default) or light theme.', inputSchema: { theme: themeSchema } },
  ({ theme }) => json(catalog.listTokens(theme)),
);

server.registerTool(
  'get_tokens',
  {
    description: 'Get token values and descriptions for the dark (default) or light theme. Omit name to get all tokens.',
    inputSchema: { name: z.string().min(1).optional(), theme: themeSchema },
  },
  ({ name, theme }) => json(catalog.getTokens(name, theme)),
);

server.registerTool(
  'search_docs',
  {
    description: 'Search Chucao guides and component READMEs for a phrase.',
    inputSchema: { query: z.string().trim().min(1), limit: z.number().int().min(1).max(50).optional() },
  },
  ({ query, limit }) => json(catalog.searchDocs(query, limit)),
);

await server.connect(new StdioServerTransport());
