---
name: 04-validation
description: Verify Next.js code quality with sniper agent
prev_step: references/nextjs/03.5-elicit.md
next_step: references/nextjs/05-review.md
---

# 04 - Validation (Next.js)

**Verify Next.js code quality with sniper agent (APEX Phase X).**

## Gate — Required Proof Artefacts

**Validation does not start** without both proofs for the current task, each carried by the agent REPORT or by its optional record under `docs/verify/` (slug from the git branch, per the `verification` skill — never under `.claude/`, which the harness protects):
- **eLicit** — the Step 5 report (techniques, verdicts, evidence), or `docs/verify/elicit-<branch-slug>.json`.
- **Verify** — one evidence item per criterion, or `docs/verify/<branch-slug>.md`.

A claim made in context is not proof — only the reported evidence or the record is:

```bash
BRANCH=$(git branch --show-current)
if [ -n "$BRANCH" ]; then
  BRANCH_SLUG=$(printf '%s' "${BRANCH#*/}" | tr '[:upper:]' '[:lower:]' | sed 's/[^a-z0-9]/-/g')
else
  BRANCH_SLUG="detached-$(git rev-parse --short HEAD)"
fi
if [ -f "docs/verify/elicit-${BRANCH_SLUG}.json" ]; then
  echo "✅ eLicit record: docs/verify/elicit-${BRANCH_SLUG}.json"
else
  echo "ℹ️ No docs/verify/elicit-${BRANCH_SLUG}.json — the eLicit verdict must be in the agent REPORT. No such report → go back to references/nextjs/03.5-elicit.md first."
fi
if [ -f "docs/verify/${BRANCH_SLUG}.md" ]; then
  echo "✅ Verify record: docs/verify/${BRANCH_SLUG}.md"
else
  echo "ℹ️ No docs/verify/${BRANCH_SLUG}.md — the Verify proof must be in the agent REPORT (evidence per criterion). No such report → go back to the verification skill first."
fi
```

Only once both proofs are present does this phase proceed.

---

## When to Use

- After execution phase complete
- Before any code review
- Once all code changes are finished (rule `00-critical-rules`, Critical Rule 4)

---

## Next.js Validation Commands

### TypeScript Check

```bash
# Check all TypeScript errors
pnpm tsc --noEmit

# OR with npm
npm run type-check
```

### ESLint (Next.js 16)

```bash
# Run ESLint
pnpm eslint .

# Auto-fix issues
pnpm eslint . --fix
```

### Build Verification

```bash
# Production build (catches most issues)
pnpm build

# Expected output:
# Route (app)         Size     First Load JS
# + First Load JS shared by all
```

---

## sniper 7-Phase Validation

### Phase 1: Explore Structure

```text
Verify:
[ ] All files within `FUSE_SOLID_MAX_LINES`
[ ] Interfaces in modules/[feature]/src/interfaces/
[ ] No interfaces in component files
[ ] Correct directory structure
```

### Phase 2: Research Verification

```text
Verify:
[ ] APIs match Next.js 16 docs
[ ] Server Actions use correct patterns
[ ] No deprecated APIs used
```

### Phase 3: Grep Usages

```text
Check:
[ ] All imports resolve
[ ] No broken references
[ ] Exports used correctly
```

### Phase 4: DRY Scan

```bash
npx jscpd src/
```

### Phase 5: Run Linters

```bash
# Full validation suite
pnpm tsc --noEmit && pnpm eslint . && pnpm build
```

### Phase 6: Apply Fixes

```text
Fix order:
1. TypeScript errors (most critical)
2. ESLint errors
3. ESLint warnings
4. Build errors
```

#### Fix Discipline (Hypothesis-Driven)

**Fix discipline (hypothesis-driven).** One candidate cause documented before any edit → one atomic change → retest immediately. If it still fails, the hypothesis was wrong: the same fix is forbidden — run a fresh research round (fuse-browser fast-path → Context7 → Exa, cross-checked) for a new hypothesis. Cap: 3 cycles per error; at the 3rd failure stop and escalate (`status: fail` + root-cause: what was tried, sources, why each failed). Never stack two unverified corrections. Canonical implementation: sniper's Fix Retry Loop.

### Phase 7: Zero Errors

```text
Required:
[ ] 0 TypeScript errors
[ ] 0 ESLint errors
[ ] 0 ESLint warnings (or documented)
[ ] Build successful
```

---

## Common Next.js Errors

### Hydration Mismatch

```typescript
// Error: Hydration failed because...

// Cause: Server/Client content differs
// Fix: Use useEffect for client-only content

'use client'
import { useState, useEffect } from 'react'

export function ClientDate() {
  const [date, setDate] = useState<string>('')

  useEffect(() => {
    setDate(new Date().toLocaleDateString())
  }, [])

  return <span>{date}</span>
}
```

### Async Client Component

```typescript
// Error: async/await is not allowed in Client Components

// Wrong
'use client'
export default async function Page() {} // ERROR

// Correct - use Server Component
export default async function Page() {} // No 'use client'

// OR use TanStack Query in a Client Component (never useEffect for fetching)
'use client'
import { useQuery } from '@tanstack/react-query'

export function DataComponent() {
  const { data } = useQuery({
    queryKey: ['data'],
    queryFn: () => fetch('/api/data').then((r) => r.json()),
  })
  return <pre>{JSON.stringify(data)}</pre>
}
```

### Missing 'use server'

```typescript
// Error: Server actions must be async functions

// Wrong
export function action() {} // Missing directive

// Correct
'use server'
export async function action() {}
```

---

## File Size Validation

### Check File Lines

```bash
# Count lines in a file
wc -l src/modules/feature/components/Component.tsx

# Check all TypeScript files
find src -name "*.tsx" -o -name "*.ts" | xargs wc -l | sort -n
```

### Split Strategy

```text
If a file approaches `FUSE_SOLID_MAX_LINES`:
main.tsx           # Core logic
utils.ts           # Helper functions
types.ts           # Interfaces (move to src/interfaces/)
constants.ts       # Config values
```

---

## Build Output Analysis

### Expected Output

```text
Route (app)                    Size     First Load JS
+ / (static)                   142 B          87.2 kB
+ /dashboard (dynamic)         1.2 kB         88.4 kB
+ First Load JS shared by all  87.0 kB
  ├ chunks/main.js             75.3 kB
  └ chunks/webpack.js          11.7 kB
```

### Warning Signs

```text
Red flags:
[ ] First Load JS > 150 kB (optimize imports)
[ ] Dynamic routes marked as static
[ ] Build time > 2 minutes
[ ] Memory warnings during build
```

---

## Validation Report Template

```markdown
## Next.js Validation Results

### TypeScript
- Status: PASS (0 errors)
- Command: `pnpm tsc --noEmit`

### ESLint
- Status: PASS (0 errors, 0 warnings)
- Command: `pnpm eslint .`

### Build
- Status: PASS
- Total First Load JS: 87.2 kB
- Build time: 12s

### File Checks
- All files within `FUSE_SOLID_MAX_LINES`: PASS
- Interfaces location: PASS
- JSDoc coverage: PASS

### Issues Fixed
- [List any issues fixed during validation]
```

---

## Validation Checklist

```text
[ ] sniper agent launched
[ ] All 7 phases completed
[ ] tsc --noEmit passes
[ ] eslint passes
[ ] build succeeds
[ ] All files within `FUSE_SOLID_MAX_LINES` verified
[ ] No hydration warnings
[ ] Bundle size acceptable
```

---

## Task Phase (harness-managed)

Phase: `validation`. `.claude/apex/task.json` is read-only for agents and the lead: the harness maintains it (TaskCreate/TaskUpdate PostToolUse sync) and protects `.claude/apex/`, so never create or write anything there. When task tools are loaded, move the task with `TaskUpdate`; otherwise state the phase in your REPORT and keep tracking in the agents' REPORTs and `docs/decisions/`.

---

## Next Phase

Proceed to `05-review.md`
