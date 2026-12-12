---
name: detection-script
description: Complete example of running primitive detection on a project
keywords: detection, script, usage, example
---

# Detection Script Usage

## Complete Detection Example

### Collecting the Signals

No detection script ships with this plugin: run the 5 checks from the project root,
then score them per [detection-algorithm.md](../detection-algorithm.md).

```bash
# 0. Authoritative when components.json exists (CLI 4.x): base = base | radix | aria | ui-sdk (ui-sdk since 4.24.0)
{runner} shadcn@latest info --json | jq -r '.config.base, .config.style'

# 1. package.json deps (40%)
grep -oE '"(radix-ui|@radix-ui/react-[a-z-]+|@base-ui/react|react-aria-components|@ui-sdk/react)"' package.json

# 2. components.json style (20%): base-* | radix-* / new-york | aria-* | ui-sdk-*
grep '"style"' components.json

# 3. Import patterns (25%)
grep -rlE 'from "(radix-ui|@radix-ui/react-[a-z-]+)"' src components app 2>/dev/null | wc -l
grep -rl 'from "@base-ui/react' src components app 2>/dev/null | wc -l   # a radix-* combobox.tsx alone does not count
grep -rl 'from "react-aria-components"' src components app 2>/dev/null | wc -l
grep -rl 'from "@ui-sdk/react' src components app 2>/dev/null | wc -l

# 4. Data attributes (15%) - weak signal: radix-*/base-*/ui-sdk-* registry styles all emit `data-open:`,
#    and UI SDK components also match the Base UI and Radix patterns below. Never conclude `mixed` from step 4 alone.
grep -rl 'data-\[state=' src components app 2>/dev/null | wc -l
grep -rlE 'data-\[(open|closed)\]|data-(starting|ending)-style' src components app 2>/dev/null | wc -l
grep -rlE 'data-(entering|exiting):|data-\[placement=' src components app 2>/dev/null | wc -l
grep -rl '@layer ui-sdk;' src app styles 2>/dev/null | wc -l   # UI SDK: first line of the global CSS

# 5. Package manager (lockfile)
ls bun.lock bun.lockb pnpm-lock.yaml yarn.lock package-lock.json 2>/dev/null

# Record the verdict, e.g.
# {"primitive":"radix","confidence":85,"pm":"bun","runner":"bunx","signals":["pkg:radix-ui","style:new-york","import:radix","attr:data-state","pm:bun"]}
```

### Interpreting Results

```typescript
// Shape of the recorded verdict
interface DetectionResult {
  primitive: "radix" | "base-ui" | "react-aria" | "ui-sdk" | "mixed" | "none"
  confidence: number  // 0-100
  pm: "bun" | "npm" | "pnpm" | "yarn"
  runner: "bunx" | "npx" | "pnpm dlx" | "yarn dlx"
  signals: string[]
}

// Usage in agent workflow
const result: DetectionResult = JSON.parse(verdict) // verdict = JSON recorded above

if (result.primitive === "radix") {
  // Use Radix patterns: asChild, data-state, namespace imports
} else if (result.primitive === "base-ui") {
  // Use Base UI patterns: render prop, data-[open], subpath imports
} else if (result.primitive === "react-aria") {
  // Use React Aria patterns: trigger wrapper, slot, onPress, data-entering
} else if (result.primitive === "ui-sdk") {
  // Use UI SDK (beta) patterns: render without nativeButton, @layer ui-sdk; first, no portals/providers
} else if (result.primitive === "mixed") {
  // Flag for migration: two or more bases detected
} else {
  // Fresh setup: `init` defaults to Base UI (-b radix | -b aria | -b ui-sdk to choose)
}

// Use detected runner for CLI commands
const addCommand = `${result.runner} shadcn@latest add button`
```

### Agent Workflow Integration

```bash
# Step 1: Detect primitive (signals above), save the verdict JSON
RESULT='{"primitive":"radix","runner":"bunx"}'

# Step 2: Extract values
PRIMITIVE=$(echo "$RESULT" | jq -r '.primitive')
RUNNER=$(echo "$RESULT" | jq -r '.runner')

# Step 3: Use runner for CLI
$RUNNER shadcn@latest add dialog
```
