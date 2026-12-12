# fuse-changelog

Claude Code update watcher and plugin compatibility analyzer.

## Overview

Monitors Claude Code releases, detects breaking changes affecting the plugin ecosystem, and gathers community feedback via Exa.

## Agent

| Agent | Description |
|-------|-------------|
| `changelog-watcher` | 4-phase update tracking: FETCH, DIFF, IMPACT, REPORT |

## Skills (3)

| Skill | Description |
|-------|-------------|
| `changelog-scan` | Fetch and parse official Claude Code changelog |
| `breaking-changes` | Detect API surface changes affecting plugins |
| `community-pulse` | Gather community sentiment via Exa search |

## Commands (1)

| Command | Description |
|---------|-------------|
| `/watch` | Check for Claude Code updates and compatibility |

## Modes

- `/watch` - Technical: changelog + API diff + compatibility check
- `/watch --pulse` - Full: adds community sentiment + real-world usage
- `/watch --since 2.1.300` - Filter changes since specific version

## Workflow

```
Phase 1: FETCH   → Harness changelog command, docs pages, Exa search
Phase 2: DIFF    → Compare against api-surface.md
Phase 3: IMPACT  → Search plugins for affected APIs
Phase 4: REPORT  → [BREAKING], [DEPRECATED], [NEW], [COMMUNITY]
```

## Data Sources

| Source | Method | Mode |
|--------|--------|------|
| Official changelog | Harness CLI `changelog`, direct page read as fallback | Default |
| Docs pages and index (llms.txt) | fuse-browser fetch or WebFetch | Default |
| Local plugin files | Text search | Default |
| Community blogs/forums | Exa `web_search_exa` | --pulse |
| Deep analysis | Full-page reads: Exa `web_fetch_exa`, else `browser_fetch_batch` | --pulse |

## MCP Servers

- **Exa** - Web search, page reads
- **fuse-browser** - Official docs pages (fast-path fetch)
- **Sequential Thinking** - Structured analysis

## Hooks

- **PostToolUse** (exa/WebFetch/WebSearch) - Track research queries
