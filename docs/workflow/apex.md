# APEX Methodology

**A**nalyze → **P**lan → **E**xecute → e**L**icit → **V**erify → e**X**amine

The rule is `plugins/claude-rules/rules/02-apex-workflow.md`; the full methodology is skill `fuse-ai-pilot:apex-methodology` and the `/apex` command. This page is the overview.

## Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     APEX WORKFLOW                               │
├─────────────────────────────────────────────────────────────────┤
│  B - Brainstorm → New feature or "analyse / improve" request    │
│  A - Analyze    → explore + research + domain expert, parallel  │
│  P - Plan       → Decompose, distribute, brief                  │
│  E - Execute    → Test first, then code (domain expert)         │
│  L - eLicit     → Expert self-review (75 techniques)            │
│  V - Verify     → Real build / test / run                       │
│  X - eXamine    → One sniper pass, then one challenger pass     │
└─────────────────────────────────────────────────────────────────┘
```

## Phases

### B - Brainstorm

Agent `brainstorming`: design mode for a new feature or major change, ideas mode on an "analyse / improve this project" request. Skipped for trivial fixes and bugs with a clear repro.

### A - Analyze

Three named agents launched in one message, each in its own context:
- `explore-codebase` - Map structure, find patterns
- `research-expert` - Documentation, best practices
- `[domain-expert]` - Framework-specific analysis (rule `01-project-detection`)

The lead synthesizes their reports. See [Agent Teams](agent-teams.md).

### P - Plan

The lead decomposes and distributes (rule `03-agent-teams`):
- One task = one verifiable deliverable = one named agent with exclusive files
- At most 6 agents at once, in waves
- Acceptance checks written before launch, in the brief's PROOF header
- File size: the hook ceiling `FUSE_SOLID_MAX_LINES` only

### E - Execute

Code with the domain expert and skill `tdd`:
- `nextjs-expert`, `laravel-expert`, `react-expert`, etc.
- Test first (RED), then code (GREEN), then refactor
- Follow SOLID rules from `skills/solid-*/`; JSDoc/PHPDoc mandatory

### L - eLicit (Self-Review)

The executing agent self-reviews before sniper. Never skipped.

| Mode | Flag | Description |
|------|------|-------------|
| Auto | `--auto` | Auto-select techniques (default) |
| Manual | `--manual` | Only when the owner asks: 5 techniques proposed, the owner chooses |

**75 techniques** in 12 categories (Security, Performance, Architecture, etc.)

### V - Verify

Skill `verification`: run the actual build, tests or app. A Verify without execution is a guess. The lead checks the proof by type (UI capture, test run, real call) before "done".

### X - eXamine

One sniper pass, once all agents have finished, after eLicit and Verify (not after each edit):
1. Run linters (eslint, prettier, tsc)
2. Run tests
3. Build verification
4. **Zero errors required**

Then, on a consequential delivery, the lead launches one challenger pass against the acceptance checks it wrote before the work; after a fix, only the failed checks run again. Rules: `00-critical-rules`, Critical Rules 4-5.

## Commands

| Command | Description |
|---------|-------------|
| `/apex [--auto \| --manual] <task>` | Full APEX workflow |
| `/apex-quick <task>` | Small, low-risk change: one domain expert, no Brainstorm, no Analyze trio; eLicit, a real check and sniper still run |

## When to Use APEX

**Always** for any request that touches code: new feature, component or file, fix, multi-file change, architecture, refactoring, migration.

**Debug or investigation** ("why", "not working", "bug", "crash"): always through Analyze first, never straight to a fix.

**`/apex-quick`** for a 1-3 line change that is also low risk. A change touching authentication, permissions, secrets, payments, data deletion or migration, or a public contract takes full APEX whatever its size.

**No APEX** for questions, read-only lookups (`explore-codebase` alone) and simple read-only git.

## Tracking

APEX tracks state in `.claude/apex/`:

```
project/.claude/apex/
├── docs/                  # Auto-generated documentation summaries
├── prd.json               # PRD router (multi-agent write mandates)
└── prd/                   # Task PRDs and per-agent reports
```

This prevents infinite loops (hooks don't re-ask for docs already consulted).
