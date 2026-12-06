# Chucao agent skill

`@devschile/chucao-skill` teaches coding agents to generate accessible UI with Chucao's real components, tokens, events, and slots. It does not install the UI library. The [skill](SKILL.md) is a short router; read its linked references only when the task calls for them.

## Install

Install a published version from its npm tarball URL. Replace `0.1.1` with the version you want:

```sh
npx skills add https://registry.npmjs.org/@devschile/chucao-skill/-/chucao-skill-0.1.1.tgz
```

To track the version in the repository instead:

```sh
npx skills add https://github.com/devschile/chucao/tree/main/packages/chucao-skill
```

If your project manages the skill as a dependency, use npm and then sync it:

```sh
npm install -D @devschile/chucao-skill
npx skills sync -y
```

`skills add` does not resolve bare npm package names.

### Coding agents

- **Claude Code:** append `-a claude-code` to the install or sync command, then ask Claude to use the `chucao-skill` skill.
- **Cursor:** append `-a cursor`. To opt in through a Cursor rule, create `.cursor/rules/chucao.mdc` with `description: Build or review UI using Chucao` and `alwaysApply: false` in YAML frontmatter. In the body, tell Cursor to read `.agents/skills/chucao-skill/SKILL.md` before generating Chucao UI.
- **GitHub Copilot:** append `-a github-copilot` to the install or sync command, then refer to `chucao-skill` in your prompt.

See the [Chucao AI guide](https://devschile.github.io/chucao/docs/ai.md) for a ready-to-use Cursor rule and usage examples. For live documentation and token lookups rather than authored rules, use the [read-only `@devschile/chucao-mcp` server (issue #60)](https://github.com/devschile/chucao/issues/60).
