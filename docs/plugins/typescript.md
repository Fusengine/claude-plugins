# fuse-typescript

Expert pure TypeScript — CLI tools, libraries, scripts, and backends on TypeScript 7.1 with Node 26 LTS or Bun 1.4, strict typing, and ESM-first packaging.

## Agents

| Agent | Description |
|-------|-------------|
| `typescript-expert` | Pure-TypeScript development (TS 7.1, Node 26 LTS / Bun 1.4) |

## Skills

| Skill | Description |
|-------|-------------|
| `ts-config` | `tsconfig.json`, compiler options, module resolution, TS 7.1 features |
| `ts-language-patterns` | Generics, discriminated unions, `satisfies`, const objects |
| `ts-runtime-node` | Node 26 / 24 LTS — native type stripping, ESM, `node:` built-ins |
| `ts-runtime-bun` | Bun 1.4 — `Bun.*` APIs, native TS, bundler, test runner |
| `ts-lint-format` | ESLint flat config, Biome |
| `ts-testing` | `node:test`, `bun test`, Vitest, coverage |
| `ts-packaging` | `exports` map, dual ESM/CJS, npm publish |

SOLID principles are provided by the shared `fuse-solid:solid-generic` skill.

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking

## SOLID Rules

- Files within `FUSE_SOLID_MAX_LINES` (the hook's ceiling)
- Interfaces in `modules/[feature]/src/interfaces/`
- JSDoc mandatory
- `type: "module"`, no deprecated compiler options
