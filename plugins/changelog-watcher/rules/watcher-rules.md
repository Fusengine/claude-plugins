---
description: Rules for changelog watching and compatibility analysis
alwaysApply: true
---

# Watcher Rules

## Core Principles

1. **Read-only** - Never modify plugin files during watch
2. **Source-backed** - Every finding must include a URL
3. **Versioned state** - Track what was last checked
4. **Actionable output** - Clear next steps per finding

## Severity Classification

| Tag | Meaning | Action Required |
|-----|---------|-----------------|
| `[BREAKING]` | API changed, plugins may break | Immediate fix |
| `[DEPRECATED]` | API still works but will be removed | Plan migration |
| `[NEW]` | New capability available | Evaluate adoption |
| `[INFO]` | General update, no impact | Note for reference |
| `[COMMUNITY]` | Community feedback/pattern | Consider for roadmap |

## API Surface Tracking

The `api-surface.md` file is the single source of truth for:
- Hook types we use (PreToolUse, PostToolUse, etc.)
- Frontmatter fields in agent .md files
- Plugin manifest schema (plugin.json)
- Skill SKILL.md format and frontmatter
- Built-in tool names we rely on
- CLI flags used in scripts

When a watch finds API changes, the report lists the api-surface.md lines to update. The update itself is a separate, delegated edit.

## Exa Query Best Practices

- Describe the page you want in a sentence, and state the goal in `objective`
- Name "Claude Code", the topic (hooks, plugins, breaking changes) and the current month and year
- Read the best results in full before quoting them (`web_fetch_exa`, or `browser_fetch_batch` when the connection does not offer it)

## Report Requirements

Every report must include:
1. Current Claude Code version detected
2. Number of new versions since the last known version
3. Breaking changes with affected file list
4. New features with adoption recommendation
5. Source URLs for every finding

## State Management

- State stored in `~/.claude/logs/00-changelog/`
- One state file per day: `{date}-state.json`
- Research log: `{date}-research.json`
- Never delete previous state files (history)
