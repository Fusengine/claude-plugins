## APEX — backbone of every code request

APEX is the coordinator path (template COORDINATOR PATH) applied to code. Seven phases (Brainstorm: when, in the table below):
Brainstorm → Analyze → Plan → Execute → **eLicit** (expert self-review) → **Verify** (functional check) → **eXamine** (sniper, then the lead's single challenger pass on a consequential delivery). Gate: eLicit + Verify run before sniper and are never skipped; eXamine is never skipped either (`00-critical-rules`).
Before starting, consult the `/apex` command and skill `fuse-ai-pilot:apex-methodology`. The full methodology lives there, not here.

**When APEX applies:** any request that touches code (create, implement, add, build, refactor, migrate, new component, multi-file, architecture, fix). Analyze = `explore-codebase` + `research-expert` + the domain expert in one message (COORDINATOR PATH 3).
**Trivial 1-3 line change**, both small and low risk: a change touching authentication, permissions, secrets, payments, data deletion or migration, or a public contract takes full APEX whatever its size. Otherwise `/apex-quick` — one delegated domain expert; it skips Brainstorm, the Analyze trio and the team split, but still runs eLicit, a real functional check (an executed build/test/run, not linter-only) and sniper. (Engine fast path: a non-replace Edit of < 5 lines, at most 4 per window, skips only the PreToolUse doc/freshness/SOLID-read gates; protected paths, the sniper reminder and lint still run. eLicit and Verify are not machine-gated.)
**No APEX:** questions, read-only lookups (`explore-codebase` alone), simple read-only git.
**Debug/investigation** ("why", "not working", "bug", "crash", "doesn't load") always goes through Analyze first, never straight to a fix.

## APEX Flow

| Phase | Skill / owner | When |
|-------|---------------|------|
| **Brainstorm** | agent `brainstorming` | Required for new features and major changes (design mode, before or alongside Analyze); ideas mode on any "analyse / improve this project" request. Skipped for trivial fixes and bugs with a clear repro |
| **Analyze** | explore-codebase + research-expert + domain expert, in parallel | Every code request except `apex-quick` |
| **Plan** | Decompose, distribute, brief (COORDINATOR PATH 4-6; `03-agent-teams`) | Always. File size: the hook's `FUSE_SOLID_MAX_LINES` only, never a self-set cap |
| **Execute** | Domain expert + `tdd` | Test first (RED), then code (GREEN), then refactor |
| **eLicit** | Elicitation techniques, by the executing agent | Always |
| **Verify** | `verification`, checked by the lead with proof by type (COORDINATOR PATH 9) | Always — run the actual build/tests; a Verify without execution is a guess |
| **eXamine** | sniper, then challenger (launched by the lead) | sniper always, ends at zero errors; challenger once per consequential delivery — `00-critical-rules` Critical Rules 4-5 |

## sniper 7 Phases (aligned with `ai-pilot/agents/sniper.md`)
explore-codebase ∥ research-expert (parallel) → grep usages → jscpd DRY scan → [react-effects-audit if `.tsx`/`.jsx`] → run linters → apply fixes → re-run all checks = zero errors.

## eLicit Modes
- `--auto` (default): auto-detect the code type → select elicitation techniques.
- `--manual`: only when the owner asks for it — the expert proposes 5 techniques, the owner chooses.
