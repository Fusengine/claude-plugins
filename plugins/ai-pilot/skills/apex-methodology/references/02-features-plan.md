---
name: 02-features-plan
description: Create detailed implementation plan (APEX Phase P)
prev_step: references/01-analyze-code.md
next_step: references/07-add-test.md
---

# 02 - Features Plan

**Create detailed implementation plan (APEX Phase P).**

## When to Use

- After code analysis complete
- Before writing any code
- When scope is understood

---

## TaskCreate Planning

### Create Task Breakdown

```text
Use TaskCreate tool to create:
1. Ordered list of implementation steps
2. Each step small enough to stay within `FUSE_SOLID_MAX_LINES`
3. Clear acceptance criteria
4. Dependencies between tasks (addBlockedBy)
Use TaskUpdate to track status (in_progress/completed).
```

### Task Structure

```markdown
## Implementation Plan

### Task 1: [Create interfaces/types]
- File: [interfaces location]/feature.[ext]
- Lines: ~30
- Dependencies: None

### Task 2: [Create utility functions]
- File: [utils location]/feature-utils.[ext]
- Lines: ~50
- Dependencies: Task 1

### Task 3: [Implement main logic]
- File: [main location]/Feature.[ext]
- Lines: ~80
- Dependencies: Task 1, 2
```

---

## File Size Planning

### Size Estimation Rules

| Estimated Size | Action |
| --- | --- |
| Well within `FUSE_SOLID_MAX_LINES` | Single file OK |
| Approaching `FUSE_SOLID_MAX_LINES` | Plan split points now |
| Over `FUSE_SOLID_MAX_LINES` | Must split before starting |

### Split Strategy

```text
Large feature → Split into:
├── main.[ext] (orchestration only)
├── types.[ext] (interfaces, types)
├── validators.[ext] (validation logic)
├── utils.[ext] (helper functions)
└── constants.[ext] (config, constants)
```

---

## Interface-First Design

### Create Interfaces First

Define contracts before implementation:

```text
1. Input/Output types
2. Configuration types
3. State shapes
4. API contracts
```

### Location Rules (Language-Specific)

Paths per language: rule `04-solid-dry-rules`, then the stack's SOLID skill.

```text
✅ In the module that uses it; in the shared folder when several do
❌ Never in component/implementation files
❌ Never inline in implementation
```

---

## Dependency Mapping

### Identify Order

```text
1. Interfaces/Types (no dependencies)
2. Tests first (RED) (depends on types)
3. Constants/Config (no dependencies)
4. Utilities (depends on types)
5. Business logic (depends on types, utils)
6. UI/Controllers (depends on all above)
```

### Dependency Graph

```text
interfaces/types
    ↓
tests first (RED)
    ↓
constants
    ↓
utils ←→ validators
    ↓
business logic
    ↓
UI/Controllers
```

---

## Risk Assessment

### Identify Risks

```text
□ Complex logic requiring more than `FUSE_SOLID_MAX_LINES`?
   → Plan split now

□ Multiple external dependencies?
   → Verify compatibility

□ Existing code modifications?
   → Document current behavior

□ Database/API changes?
   → Plan migration

□ Breaking changes?
   → Document upgrade path
```

---

## Plan Template

```markdown
# Feature: [Name]

## Overview
[1-2 sentence description]

## Analysis Summary
- Patterns: [from 01-analyze]
- APIs: [verified methods]

## Tasks

### 1. Interfaces (~20 lines)
- [ ] Create [interfaces location]/feature.[ext]

### 2. Tests first (RED) (~50 lines)
- [ ] Create [tests location]/feature.test.[ext]

### 3. Utilities (~40 lines)
- [ ] Create [utils location]/feature-utils.[ext]

### 4. Main Logic (~70 lines)
- [ ] Create [main location]/Feature.[ext]

## File Structure
[project structure visualization]

## Risks
- [identified risks]

## Estimated Total: ~180 lines (4 files)
```

---

## Validation Checklist

```text
□ TaskCreate plan created
□ Every task fits within `FUSE_SOLID_MAX_LINES`
□ Interfaces planned first
□ File splits pre-planned
□ Dependencies mapped
□ Risks identified
□ Total scope reasonable
```

---

## Task Phase (harness-managed)

Phase: `features-plan`. `.claude/apex/task.json` is read-only for agents and the lead: the harness maintains it (TaskCreate/TaskUpdate PostToolUse sync) and protects `.claude/apex/`, so never create or write anything there. When task tools are loaded, move the task with `TaskUpdate`; otherwise state the phase in your REPORT and keep tracking in the agents' REPORTs and `docs/decisions/`.

---

## Next Phase

→ Proceed to `07-add-test.md` (write the failing test, RED)
