# Chucao MCP

A read-only MCP server for the Chucao design system. It uses stdio and reads
the documentation and both themes' tokens from its installed
`@devschile/chucao` dependency. It does not make network requests.

## Install

Node.js 24 or newer is required. Start the server with `npx -y @devschile/chucao-mcp`,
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
| `list_tokens`     | Optional `theme`          | CSS custom property names                                             |
| `get_tokens`      | Optional `name`, `theme`  | One token or all tokens, with values and descriptions where available |
| `search_docs`     | `query`, optional `limit` | Matching files, headings, and snippets                                |

For example, call `get_component` with `{"name":"ch-select"}` to check its API
before writing markup. Token tools default to `"dark"`; call `get_tokens` with
`{"name":"--color-background-base","theme":"light"}` for a light-theme value.

## Companion agent skill

The [Chucao agent skill](https://github.com/devschile/chucao/tree/main/packages/chucao-skill)
(`@devschile/chucao-skill`) gives coding agents rules for using Chucao. This MCP
server complements it by looking up components, tokens, and docs from the
installed library.
