---
name: breaking-changes
description: "Use when checking whether a Claude Code update breaks our plugin ecosystem — hooks, agent frontmatter, manifest schema, or skill format."
argument-hint: "[version]"
user-invocable: true
---

<objective>
Detects breaking changes in Claude Code updates by diffing the current API surface (hook types and matchers, built-in tools, agent frontmatter fields, plugin manifest schema, SKILL.md format, script CLI flags — tracked in `references/api-surface.md`) against the official changelog and docs. Searches our plugins for each changed API and reports impact mapped to specific file:line locations, classified by severity (BREAKING / DEPRECATED / NEW).
</objective>

# Breaking Changes Detection Skill

## Overview

Compares Claude Code API changes against our plugin ecosystem to detect compatibility issues.

## API Surface File

The `api-surface.md` reference contains our current known API:
- Hook types and their matchers
- Built-in tools we name
- Agent frontmatter fields
- Plugin manifest schema
- Skill SKILL.md format
- Script CLI flags used

## Detection Workflow

1. **Load** current api-surface.md
2. **Fetch** the changelog since the baseline version and the latest Claude Code API docs (URLs: skill `changelog-scan`, `references/sources.md`)
3. **Diff** for added/changed/removed APIs
4. **Search** our plugins for each changed API
5. **Validate** with `claude plugin validate <plugin-dir>`: it reports manifest, hook and frontmatter problems as the installed version sees them
6. **Report** with file:line impact mapping, and the api-surface.md lines to update

## Impact Assessment

| Change Type | Severity | Example |
|-------------|----------|---------|
| Removed API | BREAKING | Hook type or tool deleted |
| Changed schema | BREAKING | Frontmatter field renamed |
| New required field | BREAKING | Mandatory new param |
| Changed default we rely on | BREAKING | Tool no longer offered by default |
| Deprecated API | DEPRECATED | Old hook still works |
| New optional API | NEW | New hook type added |

## References

- [API Surface](references/api-surface.md)
- [Migration Guide Template](references/templates/migration-guide.md)
