# Chucao MCP

A read-only MCP server for the Chucao design system. It uses stdio and reads
the documentation and default theme tokens from its installed
`@devschile/chucao` dependency. It does not make network requests.

## Install

Use Node.js 24 or newer. Start the server with `npx -y @devschile/chucao-mcp`,
or configure it in an MCP client:

```json
{
  "mcpServers": {
    "chucao": {
      "command": "npx",
      "args": ["-y", "@devschile/chucao-mcp"]
    }
  }
}
```

## Tools

Each tool returns JSON in its text content.

| Tool              | Arguments                 | Result                                                                |
| ----------------- | ------------------------- | --------------------------------------------------------------------- |
| `list_components` | None                      | Available component tags                                              |
| `get_component`   | `name`                    | Component README and parsed props, events, methods, and slots         |
| `list_tokens`     | None                      | CSS custom property names                                             |
| `get_tokens`      | Optional `name`           | One token or all tokens, with values and descriptions where available |
| `search_docs`     | `query`, optional `limit` | Matching files, headings, and snippets                                |

For example, call `get_component` with `{"name":"ch-select"}` to check its API
before writing markup. Then call `list_tokens` to see which CSS custom properties
are available.
