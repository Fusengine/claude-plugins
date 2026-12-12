---
name: changelog-scan
description: "Use when checking for new Claude Code versions, features, or changes since the last known release."
argument-hint: "[--since <version>]"
user-invocable: true
---

<objective>
Fetches the official Claude Code changelog via the harness CLI's `changelog` command (direct read of `code.claude.com/docs/en/changelog.md` as fallback when it returns no version), reads version lines and per-version changes (added/changed/fixed/removed/breaking), compares against the last known version (an earlier state file in `~/.claude/logs/00-changelog/`, else the baseline in `api-surface.md`), and generates a structured update report using `references/templates/changelog-report.md`.
</objective>

# Changelog Scan Skill

## Overview

Fetches and analyzes the official Claude Code changelog to detect new versions and changes.

## Data Sources

| Source | URL | Method |
|--------|-----|--------|
| Changelog | code.claude.com/docs/en/changelog.md | Harness CLI, then fallback |
| Docs Index | code.claude.com/docs/llms.txt | browser_fetch or WebFetch |
| Hooks Ref | code.claude.com/docs/en/hooks.md | browser_fetch or WebFetch |
| Plugin Manifest Ref | code.claude.com/docs/en/plugins/manifest-reference.md | browser_fetch or WebFetch |
| CLI Ref | code.claude.com/docs/en/cli-reference.md | browser_fetch or WebFetch |

Full list: [Sources Reference](references/sources.md).

## Workflow

1. **Fetch** the version list with the harness CLI:
   `bun "$HOME/.claude/plugins/marketplaces/fusengine-plugins/plugins/node_modules/@fusengine/harness/dist/cli/bin.mjs" changelog`
   It prints JSON `{latest, new_since_last_check, recent_versions}` (at most 10 versions, newest first) and writes `~/.claude/logs/00-changelog/<date>-state.json`.
2. **Check the result**: an empty `latest` with exit code 0 means the parser did not recognize the page, not that nothing is new. Harness releases up to 0.1.126 return this on the current page format. Use the [fallback](#fallback).
3. **Find the last known version** (see [State File](#state-file)), or take `--since <version>`.
4. **Extract** the entries of every version newer than it (see [Version Detection](#version-detection)).
5. **Generate** the report using templates/changelog-report.md.

## Fallback

The page is over 1.5 MB, so filter it instead of loading it whole:

```bash
curl -sL https://code.claude.com/docs/en/changelog.md \
  | grep -oE '^\*\*v?[0-9]+\.[0-9]+\.[0-9]+\*\*' | tr -d '*v' | head -10
```

Without shell network access, use WebFetch (or `browser_fetch` with `maxChars`) on the same URL and ask for the bold version lines, newest first.
If the page format changed again, the source it is generated from uses `## X.Y.Z` headers: `https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md`.

## Version Detection

Current page format:

```markdown
**2.1.346**

December 11, 2026

**Added**

* Added ...

**58 bug fixes**

* Fixed ...
```

| Pattern | Meaning |
|---------|---------|
| `^\*\*v?(\d+\.\d+\.\d+)\*\*[ \t]*$` | Version: a bold line holding only the version. The date is the next non-empty line |
| `**Added**`, `**Changed**`, `**Improved**`, `**Fixed**`, `**N improvements**`, `**N bug fixes**` | Groups in longer releases. Shorter ones list entries directly |
| `(breaking)` inside an entry | Change marked breaking |
| Entry starting with `Removed`, `Deprecated` or `Changed` | Read these too: most changes that affect plugins are not marked `(breaking)` |

There is no separate "Breaking Changes" section. Version numbers skip, so count the versions listed rather than subtracting patch numbers.

Earlier page formats, still accepted by the harness parser: `<Update label="X.Y.Z">` and `## X.Y.Z`.

## State File

Location: `~/.claude/logs/00-changelog/{date}-state.json`, fields `last_version`, `previous`, `new_versions`, `checked`.

The CLI compares only with the state written earlier the same day, so `new_since_last_check` is 0 on the first run of a day. For the real last known version, take in order:

1. `last_version` of the most recent state file from an earlier day where it is not empty
2. "Claude Code Version" at the end of the `breaking-changes` skill's `references/api-surface.md`

If that version is not in `recent_versions`, more than 10 versions were released since: read the page itself.

## References

- [Sources Reference](references/sources.md)
- [Report Template](references/templates/changelog-report.md)
