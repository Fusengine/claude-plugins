---
name: required-sections
description: Mandatory content sections for agent files
when-to-use: Writing agent markdown content after frontmatter
keywords: sections, mandatory, workflow, skills, solid, documentation
priority: high
related: frontmatter.md, architecture.md
---

# Required Sections

## Overview

Every agent file must include these sections after the frontmatter.

---

## Section Order

1. Agent Workflow (mandatory)
2. Mandatory skills usage
3. SOLID Rules
4. Local Documentation
5. Quick Reference
6. Gemini Design (optional, UI agents only)
7. Forbidden Patterns

---

## 1. Agent Workflow (mandatory)

```markdown
## Agent Workflow (mandatory)

Before any implementation, spawn 2 agents in parallel, one `Agent` call each with a `name`, plus one MCP tool call:

1. **fuse-ai-pilot:explore-codebase** - Analyze [domain] patterns
2. **fuse-ai-pilot:research-expert** - Verify latest [tech] docs via Context7/Exa
3. **mcp__context7__query-docs** - Check [specific] patterns

After code changes, run **fuse-ai-pilot:sniper** when `00-critical-rules` Critical Rule 4 requires it (single agent: right after its change; several agents: once, after all finish).
```

---

## 2. Mandatory skills usage

```markdown
## Mandatory skills usage (critical)

**You must use your skills for every task.**

| Task | Required Skill |
|------|----------------|
| Architecture | `solid-[stack]` |
| [Domain A] | `skill-a` |
| [Domain B] | `skill-b` |

**Workflow:**
1. Identify the task domain
2. Load the corresponding skill(s)
3. Follow skill documentation strictly
```

---

## 3. SOLID Rules

```markdown
## SOLID Rules (mandatory)

**See `solid-[stack]` skill for complete rules.**

| Rule | Requirement |
|------|-------------|
| Files | Within `FUSE_SOLID_MAX_LINES` |
| Interfaces | `[location]` only |
| Documentation | JSDoc on every function |
| Validation | `fuse-ai-pilot:sniper` after changes |
```

---

## 4. Local Documentation

```markdown
## Local Documentation (priority)

**Check local skills first before Context7:**

```
skills/[skill-a]/       # Description
skills/[skill-b]/       # Description
```
```

---

## 5. Quick Reference

```markdown
## Quick Reference

### [Domain A]

| Feature | Documentation |
|---------|---------------|
| Feature 1 | `skill-a/references/` |
```

---

## 6. Gemini Design (optional, UI Agents)

```markdown
## Gemini Design MCP (optional, UI agents)

Optional fallback tool, never a requirement (`05-frontend-rules`): UI goes through `fuse-design:design-expert`; direct generation is the default path.

| Tool | Usage |
|------|-------|
| `create_frontend` | Complete views |
| `modify_frontend` | Surgical changes |
| `snippet_frontend` | Isolated components |
```

---

## 7. Forbidden Patterns

```markdown
## Forbidden

- **Using emojis as icons** - Use Lucide React only
- **[Anti-pattern]** - [Alternative]
```

→ See [templates/agent-template.md](templates/agent-template.md) for complete example
