# fuse-shadcn-ui

Expert shadcn/ui with Base UI, Radix UI, React Aria and UI SDK (beta) primitive detection, component patterns, registries, theming, and migration. Checked against shadcn CLI 4.24.1 (2026-12-12).

## Agents

| Agent | Description |
|-------|-------------|
| `shadcn-ui-expert` | shadcn/ui expert with primitive detection |

## Skills

| Skill | Description |
|-------|-------------|
| `shadcn-detection` | Detect Base UI vs Radix UI vs React Aria vs UI SDK primitives |
| `shadcn-components` | Component patterns for the four bases |
| `shadcn-registries` | Registry configuration and CLI commands |
| `shadcn-theming` | CSS variables, OKLCH colors, dark mode |
| `shadcn-migration` | Migration guide Radix <-> Base UI, CLI migrations |

## Detection

5-step weighted algorithm to identify the primitive library. When `components.json` exists, `shadcn info --json` (`config.base` = `base` / `radix` / `aria` / `ui-sdk`) is the authoritative first signal.

| Step | Signal | Weight |
|------|--------|--------|
| 1 | `package.json` deps | 40% |
| 2 | `components.json` style | 20% |
| 3 | Import patterns | 25% |
| 4 | Data attributes (and `@layer ui-sdk;`) | 15% |
| 5 | Package manager (lockfile) | - |

Results: `base-ui` / `radix` / `react-aria` / `ui-sdk` / `mixed` / `none` + PM runner (`bunx`/`npx`/`pnpm dlx`/`yarn dlx`).

## MCP Servers

- shadcn (component registry)
- Context7 (documentation)
- Exa (web search)
- Sequential Thinking

## Quick Reference

| Signal | Base UI (default) | Radix UI | React Aria | UI SDK (beta) |
|--------|-------------------|----------|------------|---------------|
| Package | `@base-ui/react` | `radix-ui` (legacy `@radix-ui/react-*`) | `react-aria-components` | `@ui-sdk/react` + `@ui-sdk/core` |
| Style prefix | `base-*` | `radix-*` (legacy `new-york`) | `aria-*` | `ui-sdk-*` |
| `init` flag | default (`-b base`) | `-b radix` | `-b aria` | `-b ui-sdk` |
| Composition | `render` prop | `asChild` | trigger wrapper | `render` prop, no `nativeButton` |
| Data attrs | `data-open` | `data-state="open"` | `data-entering` / `data-exiting` | `data-open`, empty-string boolean attrs |
| Naming | `Dialog.Popup` | `DialogContent` | `Modal` > `Dialog` | `DialogContent` wrapper, no portals |

UI SDK arrived in CLI 4.24.0 (2026-12-03) and is a beta: `init` writes `@layer ui-sdk;` as the first line of the global CSS, `shadcn docs` links to ui-sdk.dev, and blocks such as `login-01` are not served for it yet. Sources: [release 4.24.0](https://github.com/shadcn-ui/ui/releases/tag/shadcn%404.24.0) and [PR 12942](https://github.com/shadcn-ui/ui/pull/12942).
