---
name: 01-analyze-code
description: Explore and understand Swift codebase structure
prev_step: references/swift/00-init-branch.md
next_step: references/swift/02-features-plan.md
---

# Swift Code Analysis

## Three-Agent Analysis

### Launch in Parallel (one message)

```text
Agent 1: explore-codebase
→ Map the project structure and existing patterns (commands below)

Agent 2: research-expert
→ Verify Apple and Swift APIs in the official documentation

Agent 3: the domain expert (rule `01-project-detection`)
→ Check the area to change against the stack's patterns
```

## Project Structure Exploration

```bash
# List Swift files
find . -name "*.swift" -type f | head -30

# Find files over FUSE_SOLID_MAX_LINES (violations)
find . -name "*.swift" -exec sh -c 'wc -l "$1" | awk -v max="${FUSE_SOLID_MAX_LINES:-100}" "\$1 > max"' _ {} \;

# Count lines per file
find . -name "*.swift" -exec wc -l {} + | sort -rn | head -15
```

## Architecture Detection

```bash
# Find ViewModels (MVVM)
find . -name "*ViewModel.swift"

# Find @Observable (modern)
grep -rn "@Observable" --include="*.swift"

# Find ObservableObject (legacy)
grep -rn "ObservableObject" --include="*.swift"

# Find Protocols
grep -rn "^protocol " --include="*.swift"
```

## SPM Analysis

```bash
# Show dependencies
cat Package.swift | grep -A 15 "dependencies:"

# Dependency tree
swift package show-dependencies --format tree

# Resolve dependencies
swift package resolve
```

## Code Quality Check

```bash
# Find force unwraps
grep -rn "!" --include="*.swift" | grep -v "//" | head -15

# Find TODO/FIXME
grep -rn "TODO\|FIXME" --include="*.swift"

# Find hardcoded strings
grep -rn 'Text("' --include="*.swift" | grep -v "LocalizedStringKey"
```

## Xcode Build

```bash
# Clean build
xcodebuild clean -scheme MyApp

# Build with timing
xcodebuild build -scheme MyApp -showBuildTimingSummary

# List schemes
xcodebuild -list -json
```

## SwiftUI vs UIKit

```bash
# Count SwiftUI views
grep -rn "struct.*: View" --include="*.swift" | wc -l

# Count UIKit controllers
grep -rn "class.*: UIViewController" --include="*.swift" | wc -l
```

## Task Phase (harness-managed)

Phase: `analyze-code`. `.claude/apex/task.json` is read-only for agents and the lead: the harness maintains it (TaskCreate/TaskUpdate PostToolUse sync) and protects `.claude/apex/`, so never create or write anything there. When task tools are loaded, move the task with `TaskUpdate`; otherwise state the phase in your REPORT and keep tracking in the agents' REPORTs and `docs/decisions/`.

## Next Phase

→ Proceed to `02-features-plan.md`
