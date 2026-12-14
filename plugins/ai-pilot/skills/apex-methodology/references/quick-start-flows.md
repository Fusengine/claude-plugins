---
name: quick-start-flows
description: Full step-by-step APEX flows for Standard Feature, Bug Fix, and Hotfix scenarios
---

# Quick Start Flows

## Standard Feature Flow

```text
1. 00-init-branch     → git checkout -b feat/xxx
2. 00.5-brainstorm    → Assumptions → alternatives → design doc
3. 01-analyze-code    → explore-codebase + research-expert + domain expert (parallel)
4. 02-features-plan   → TaskCreate task breakdown
5. 03-execution       → TDD: write test first, then implement (files within `FUSE_SOLID_MAX_LINES`)
6. 03.5-elicit        → Expert self-review (elicitation techniques)
7. 03.7-verification  → Verify functional resolution against original request
8. 04-validation      → sniper agent (code quality)
9. 05-review          → Self-review
10. 09-create-pr      → pre-PR checks, then hand-off to agent `fuse-ai-pilot:commit` (full mode: push, PR, CI, `--merge`, tag)
```

## Bug Fix Flow

```text
1. 00-init-branch     → git checkout -b fix/xxx
2. 01-analyze-code    → Understand bug context
3. 07-add-test        → TDD: write failing test first (RED)
4. 03-execution       → Fix the bug (GREEN)
5. 08-check-test      → Verify test passes + no regressions
6. 03.5-elicit        → Expert self-review
7. 03.7-verification  → Verify original bug is functionally resolved
8. 04-validation      → sniper agent
9. 09-create-pr       → pre-PR checks, then hand-off to agent `fuse-ai-pilot:commit` (full mode)
```

## Hotfix Flow

```text
1. 00-init-branch     → git checkout -b fix/xxx
2. 01-analyze-code    → Understand the failure (the three agents, in parallel)
3. 03-execution       → Failing test first (RED), then minimal fix only
4. 03.5-elicit        → Expert self-review
5. 03.7-verification  → Verify fix resolves the issue
6. 04-validation      → sniper agent
7. 08-check-test      → Run tests
8. 09-create-pr       → Hand-off to agent `fuse-ai-pilot:commit` (full mode), flagged urgent in the lead's report
```
