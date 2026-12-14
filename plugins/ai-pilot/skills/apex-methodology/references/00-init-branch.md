---
name: 00-init-branch
description: Create feature branch following Git best practices
prev_step: null
next_step: references/01-analyze-code.md
---

# 00 - Init Branch

**Create feature branch following Git best practices.**

## When to Use

- Starting any new feature, fix, or task
- Before making any code changes
- After receiving a task/issue assignment

---

## Branch Naming Convention

### Format

```text
<type>/<scope>
```

### Types

| Type | Use Case | Example |
| --- | --- | --- |
| `feat/` | New functionality | `feat/user-auth` |
| `fix/` | Bug fixes, urgent production fixes included | `fix/login-error` |
| `refactor/` | Code improvement | `refactor/clean-api` |
| `docs/` | Documentation | `docs/api-guide` |
| `test/` | Test additions | `test/unit-tests` |

Full list of types: rule `06-tooling-rules`.

### Rules

```text
✅ Lowercase only
✅ Hyphens for spaces
✅ Under 50 characters
❌ Issue number alone (`fix/123`)
✅ Descriptive but concise
```

---

## Workflow

### Step 1: Sync with Remote

```bash
git fetch origin
git checkout main
git pull origin main
```

### Step 2: Create Branch

```bash
git checkout -b feat/short-description
```

### Step 3: Verify Branch

```bash
git branch --show-current
git status
```

---

## Best Practices (2025)

### Short-Lived Branches

```text
✅ Merge within 1-3 days
✅ Small, focused changes
✅ One feature per branch
❌ Long-lived feature branches (merge hell)
```

### Sync Frequently

```bash
# Check how far the branch is behind main (read-only)
git fetch origin main
git log --oneline HEAD..origin/main
```

Branch out of date with main → the commit agent's flow handles it (`fuse-ai-pilot:commit`, full mode, end of mandate); never rebase and force-push a shared branch yourself (force-push needs the owner).

### Clean Commits

```text
✅ Atomic commits (one logical change)
✅ Conventional commit messages
✅ One conventional WIP commit per verified task, made by agent `fuse-ai-pilot:commit` — they stay in history (merge is `--merge`, never squash)
```

---

## Validation Checklist

```text
□ Branch created from latest main
□ Branch name follows convention
□ Working directory clean
□ Ready for development
```

---

## Task Phase (harness-managed)

Phase: `init-branch`. `.claude/apex/task.json` is read-only for agents and the lead: the harness maintains it (TaskCreate/TaskUpdate PostToolUse sync) and protects `.claude/apex/`, so never create or write anything there. When task tools are loaded, move the task with `TaskUpdate`; otherwise state the phase in your REPORT and keep tracking in the agents' REPORTs and `docs/decisions/`.

---

## Next Phase

→ Proceed to `01-analyze-code.md`
