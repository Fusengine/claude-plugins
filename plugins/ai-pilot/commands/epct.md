---
description: Systematic Explore-Plan-Code-Test methodology for structured development. Ensures comprehensive approach to feature implementation.
---

# EPCT: Explore-Plan-Code-Test

Execute systematic development methodology:

## Phase 1: EXPLORE

> Launch explore-codebase + research-expert + the domain expert (rule `01-project-detection`) in parallel, in one message

**Goals**:
- Identify where changes need to be made
- Understand existing patterns and conventions
- Map dependencies and impacts
- Locate relevant tests

**Deliverable**: Exploration summary with affected components

## Phase 2: PLAN

> Build the plan on the findings of the three Explore agents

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
2. [Component A]: [Changes needed]
3. [Component B]: [Changes needed]

### Edge Cases
- [Case 1]: [Handling approach]
- [Case 2]: [Handling approach]

### Testing Strategy
- Unit tests: [What to test]
- Integration tests: [Scenarios]
- Manual testing: [Steps]
```

## Phase 3: CODE

Implement the solution:
1. Write the failing test first (RED), then the code (GREEN)
2. Follow the plan step-by-step
3. Maintain existing code style and patterns
4. Add inline documentation for complex logic

## Phase 4: TEST

Comprehensive validation:
1. **Run Linters**:
   ```bash
   bun run lint
   eslint .
   prettier --check .
   ```

2. **Run Tests**:
   ```bash
   bun test
   pytest
   ```

3. **Manual Testing**:
   - Execute test plan scenarios
   - Verify edge cases
   - Check error handling

4. **Final Verification**:
   > Use sniper to ensure 0 linter errors

**Deliverable**: Tested, validated code ready for commit

**Arguments**:
- $ARGUMENTS specifies the feature/task to implement

**Example Usage**:
- `/epct Add user profile editing` → Full EPCT for feature
- `/epct Fix authentication bug` → EPCT for bug fix
