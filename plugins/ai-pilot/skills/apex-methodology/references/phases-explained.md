---
name: phases-explained
description: Detailed explanation of each APEX phase (Analyze, Plan, Execute, eLicit, Verify, eXamine)
---

# APEX Phases Explained

## A - Analyze

```text
Always run 3 agents in parallel:

1. explore-codebase
   → Map project structure
   → Find existing patterns
   → Identify change locations

2. research-expert
   → Verify official documentation
   → Confirm API methods
   → Check best practices

3. the domain expert (rule `01-project-detection`)
   → Check the area to change against the stack's patterns
```

## P - Plan

```text
Always use TaskCreate:

1. Break down into tasks
2. Each task small enough to stay within `FUSE_SOLID_MAX_LINES`
3. Plan file splits first
4. Map dependencies (addBlockedBy)
```

## E - Execute (with TDD)

```text
Follow plan strictly with TDD cycle:

1. Create interfaces first
2. Write failing test (RED) → verify it fails
3. Write minimal code (GREEN) → verify it passes
4. Refactor → keep tests green
5. Monitor file sizes (within `FUSE_SOLID_MAX_LINES`)
6. Write JSDoc/comments
7. Atomic commits per task
```

See `tdd` skill for detailed RED-GREEN-REFACTOR rules.

## L - eLicit

Expert self-review before Verify, never skipped: see `03.5-elicit.md`.

## V - Verify (Functional Resolution)

```text
Before sniper, verify functional correctness:

1. Re-read original request
2. List all acceptance criteria
3. Verify each with evidence
4. Check for regressions
5. Confirm: "Problem is resolved"
```

See `verification` skill for detailed checklist.

## X - eXamine

```text
Always run sniper:

7-phase validation:
1. explore-codebase
2. research-expert
3. grep usages
4. jscpd DRY scan
5. run linters
6. apply fixes
7. zero errors

Then the challenger pass (rule 00, Critical Rule 5)
```
