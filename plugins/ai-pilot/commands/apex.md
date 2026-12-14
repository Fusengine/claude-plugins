---
description: APEX Methodology - The systematic Brainstorm-Analyze-Plan-Execute-eLicit-Verify-eXamine approach for intelligent development. Reduces hallucination and defect risk through mandatory parallel research, self-review, and validation gates.
argument-hint: "[--auto | --manual] <task description>"
---

# APEX: Brainstorm-Analyze-Plan-Execute-eLicit-Verify-eXamine

Execute the comprehensive APEX methodology for professional-grade development.

**Complete documentation**: `skills/apex-methodology/SKILL.md`

**Brainstorm** (agent `brainstorming`) comes first on new features and major changes: rule `02-apex-workflow`.

---

## Phase 1: ANALYZE (Deep Exploration)

> Launch explore-codebase + research-expert + the domain expert (rule `01-project-detection`) in parallel, in one message

**Goals**:
- Identify where changes need to be made
- Understand existing patterns and conventions
- Map dependencies and impacts
- Locate relevant tests

**Deliverable**: Exploration summary with affected components

---

## Phase 2: PLAN (Strategic Design)

> Build the plan on the findings of the three Analyze agents

**Goals**:
- Design solution following project patterns
- Identify edge cases and error handling
- Plan test strategy
- Estimate impact and complexity

**Deliverable**: Implementation plan with step-by-step approach

**Plan Format**:
```markdown
### Implementation Steps
1. [Tests first (RED)]: [Test cases to add]
2. [Component A]: [Required changes]
3. [Component B]: [Required changes]

### Edge Cases
- [Case 1]: [Handling approach]
- [Case 2]: [Handling approach]

### Testing Strategy
- Unit tests: [What to test]
- Integration tests: [Scenarios]
- Manual testing: [Steps]
```

---

## Phase 3: EXECUTE (Precise Implementation)

Implement the solution:
1. Write the failing test first (RED), then the code (GREEN)
2. Follow the plan step-by-step
3. Maintain existing code style and patterns
4. Add inline documentation for complex logic

**Quality Standards**:
- SOLID principles without exception
- DRY, KISS, YAGNI
- Every file within `FUSE_SOLID_MAX_LINES` (the hook ceiling)
- Separate types/interfaces
- Security validation (OWASP Top 10)

---

## Phase 3.5: eLICIT (Self-Review) - New

> Expert agent self-reviews and self-corrects before sniper validation

**Modes**:
- `--auto`: Auto-select techniques based on code type (default)
- `--manual`: Only when the owner asks for it — present 5 techniques, owner chooses

eLicit is never skipped: it always runs before Verify and eXamine.

**Workflow**:
```
┌─────────────────────────────────────────────────────────┐
│  ELICIT (6 steps)                                       │
│                                                         │
│  Init → Analyze → Select → Apply → Correct → Report    │
│                                                         │
│  Expert applies elicitation techniques from 12 cats:   │
│  - Security (7)      - Performance (6)                 │
│  - Architecture (6)  - Testing (6)                     │
│  - Documentation (6) - UX/a11y (6)                     │
│  - Data (6)          - Concurrency (6)                 │
│  - Integration (7)   - Observability (6)               │
│  - Code Quality (7)  - Maintainability (6)             │
│                                                         │
│  Total: 75 techniques                                   │
└─────────────────────────────────────────────────────────┘
```

**Auto-Detection Matrix**:
| Code Type | Auto-Selected Techniques |
|-----------|--------------------------|
| Auth/Security | SEC-01, SEC-02, SEC-03 |
| API Endpoints | INT-01, DOC-01, TEST-01 |
| Database | PERF-01, DATA-02, CONC-06 |
| UI Components | UX-01, TEST-01, ARCH-04 |
| Business Logic | ARCH-01, TEST-01, CQ-01 |

**Benefits**:
- Expert catches own mistakes before sniper
- Faster validation (less sniper corrections)
- Knowledge retention (expert learns from self-review)

**Full skill**: `skills/elicitation/SKILL.md`

---

## Phase 3.7: VERIFY (Functional Check)

> Check each criterion of the original request with real evidence, before sniper (skill `verification`)

- Execute test plan scenarios
- Verify edge cases
- Check error handling

---

## Phase 4: eXAMINE (Rigorous Validation)

Comprehensive validation:

### 1. **Run Linters** (zero tolerance):
   ```bash
   bun run lint
   eslint .
   prettier --check .
   tsc --noEmit
   ```

### 2. **Run Tests**:
   ```bash
   bun test
   bun test:integration
   pytest
   ```

### 3. **Build Verification**:
   ```bash
   bun run build
   npm run build
   ```

### 4. **Security Audit**:
   ```bash
   npm audit fix
   snyk test
   ```

### 5. **Research Validation**:
   > Use research-expert to confirm:
   - Solutions are up-to-date
   - No deprecated APIs used
   - Best practices followed

### 6. **Final Verification**:
   > Use sniper to ensure 0 linter errors, then the challenger pass (rule `00-critical-rules`, Critical Rule 5)

**Deliverable**: Tested, validated code ready for deployment

---

## APEX Guarantees

✅ **Grounded analysis**: mandatory explore-codebase + research-expert + domain expert before code
✅ **Zero Linter Errors**: sniper enforces this with zero tolerance
✅ **Functional verification** (Phase 3.7) + exhaustive validation before completion
✅ **Maintainable Code**: SOLID + established patterns
✅ **Self-Corrected**: Expert auto-review before validation (new)

---

## Usage

**Arguments**:
- $ARGUMENTS specifies the feature/task to implement

**Examples**:
- `/apex Add user profile editing` → Full APEX for feature
- `/apex Fix authentication bug` → APEX for bug fix
- `/apex Refactor payment module` → APEX for refactoring

---

## Phase Exit Gates

| Phase | Deliverable | Exit criterion |
|-------|-------------|-----------------|
| 1. ANALYZE | Exploration summary with affected components | explore-codebase, research-expert and the domain expert launched before any code is written |
| 2. PLAN | Implementation plan with step-by-step approach | Plan documents steps, edge cases, and testing strategy before Execute starts |
| 3. EXECUTE | Failing tests first, then implementation | Files stay within `FUSE_SOLID_MAX_LINES`, types/interfaces separated, SOLID followed |
| 3.5. eLICIT | Self-review findings + fixes | Applicable elicitation techniques run and findings addressed before Verify |
| 3.7. VERIFY | Evidence per criterion | Test plan executed and acceptance criteria confirmed before sniper |
| 4. eXAMINE | Passing lint/tests/build | sniper reports zero linter errors, then the challenger pass (rule `00-critical-rules`, Critical Rule 5) |

**Loop exit contract.** Every phase ends on one explicit issue, never silent drift: **Stop** (deliverable verified), **Retry** (new hypothesis — never the same fix twice), **Rollback** (a change broke something → return to the last green state before stacking another), **Ask** (`00-critical-rules`, "When to ask"), **Escalate** (blocked past the attempt cap → hand off with a root-cause note). The attempt cap is enforced in code by sniper's Fix Retry Loop (3 cycles), not by prose.

---

**See full documentation**: `skills/apex-methodology/SKILL.md`
