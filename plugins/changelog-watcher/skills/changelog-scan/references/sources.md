---
name: sources
description: Official Claude Code documentation URLs and fetch strategies
when-to-use: When fetching Claude Code updates from official sources
keywords: urls, docs, changelog, fetch, claude-code
priority: high
related: templates/changelog-report.md
---

# Claude Code Documentation Sources

## Primary Sources

| Page | URL | Content |
|------|-----|---------|
| Changelog | `code.claude.com/docs/en/changelog.md` | Release notes |
| Changelog source | `raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md` | File the page is generated from, `## X.Y.Z` headers |
| Docs Index | `code.claude.com/docs/llms.txt` | All pages list |
| Hooks | `code.claude.com/docs/en/hooks.md` | Hook API reference |
| Tools | `code.claude.com/docs/en/tools-reference.md` | Built-in tool names and availability |
| Plugin manifest | `code.claude.com/docs/en/plugins/manifest-reference.md` | `plugin.json` schema, plugin variables |
| Plugin components | `code.claude.com/docs/en/plugins/components.md` | Fields supported in plugin agents, hooks, MCP servers |
| Marketplace | `code.claude.com/docs/en/plugins/marketplace-reference.md` | `marketplace.json` schema |
| Plugin loading | `code.claude.com/docs/en/plugins/loading.md` | Cache paths, versions and updates |
| Skills | `code.claude.com/docs/en/skills.md` | Skill format |
| Sub-agents | `code.claude.com/docs/en/sub-agents.md` | Agent config |
| Agent Teams | `code.claude.com/docs/en/agent-teams.md` | Team delegation |
| CLI Reference | `code.claude.com/docs/en/cli-reference.md` | Commands/flags |
| MCP | `code.claude.com/docs/en/mcp.md` | MCP server config |
| Settings | `code.claude.com/docs/en/settings.md` | Config scopes |
| Settings keys | `code.claude.com/docs/en/settings-reference.md` | Every settings key |
| Environment variables | `code.claude.com/docs/en/env-vars.md` | Every variable and its default |

The former `plugins-reference.md` redirects to `plugins/manifest-reference.md`, which holds only part of its content.

## Fetch Strategy

1. Fetch `changelog.md` for version updates (see the skill's fallback when the CLI returns no version)
2. Fetch the API pages (hooks, tools, plugin pages, skills, sub-agents) for schema changes: the changelog does not list every one
3. Fetch `llms.txt` to detect new pages

Batch the pages in one `browser_fetch_batch` call. Several exceed 100 KB: pass `focus` to `browser_fetch`, or `maxChars`, when only one section matters.

## New Page Detection

`llms.txt` carries no dates and earlier copies are not stored. Read its one-line descriptions and look for a hook, plugin, skill or agent feature that `api-surface.md` (skill `breaking-changes`) does not mention:
- Fetch and analyze that page
- Find the version that added the feature in the changelog
- Tag as `[NEW]` in report when it is newer than the last known version
