# Agent Teams (Delegation)

Coordinate several Claude Code agents working in parallel, each in its own context window. The full rules live in `plugins/claude-rules/rules/03-agent-teams.md` (lead side) and `plugins/claude-rules/rules/08-subagent-conduct.md` (agent side); the lead's step-by-step path is skill `fuse-ai-pilot:lead-orchestration`. This page is the overview.

## Enable

```json
// ~/.claude/settings.json
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}
```

Or via the installer: `setup.sh` prompts to enable automatically.

## Architecture

```
┌─────────────────────────────────────────────┐
│              LEAD (main session)             │
│  named Agent calls → SendMessage → verify    │
│  orchestrates, executes nothing              │
├──────────┬──────────┬───────────────────────┤
│ Agent A  │ Agent B  │ Agent C               │
│ Own ctx  │ Own ctx  │ Own ctx               │
│ Own files│ Own files│ Own files             │
└──────────┴──────────┴───────────────────────┘
```

A teammate is an `Agent` call with a `name`: the name is its address for `SendMessage`. There is no team object to create or delete; cleanup is automatic when the session ends.

## Delegation Rules

### 1. Lead = Coordinator Only

The lead receives the owner's request, splits it, briefs, follows and verifies. It writes no project file itself, except the decision journal (`docs/decisions/`), the PRD task file and router entry, and its own memory and scratchpad.

### 2. One Named Agent per Task

One task = one verifiable deliverable = one named agent that owns its files exclusively. Two tasks that must edit the same file are merged or sequenced. Tasks of the same domain still get one agent each; they coordinate by `SendMessage`.

```
Agent A → src/components/Header.tsx, src/hooks/useHeader.ts
Agent B → src/components/Footer.tsx, src/hooks/useFooter.ts
Agent C → src/services/api.ts, src/utils/helpers.ts
```

### 3. At Most 6 Agents at Once

A ceiling, never a minimum. More tasks run in waves of up to 6: independent tasks of a wave in parallel, coupled tasks in sequence.

### 4. Fixed Brief Headers

Every brief uses: OWNER RULES (the owner's words, verbatim) / WRITE (task + exclusive files) / OUTPUT / TOOLS / PROOF (acceptance checks written before launch + proof command) / NON-GOALS / TEAM (names, owned files, lead address `main`) / LANGUAGE / REPORT. Template: skill `lead-orchestration`, `references/brief-template.md`.

### 5. Completion Is a Message

Agents report to `main` by `SendMessage` at start (files taken), at each milestone, on a block, and at the end. An idle notification is not a completion: the lead checks the deliverable on disk before counting a task done. A task board is never the completion signal.

### 6. Each Agent Proves Its Own Work

Before reporting, after its last edit, each agent re-reads its diff, re-runs its proofs and compares each fact it wrote with its official source. Its final report carries:
- **Verification** - command and result, or source URL; what could not be checked goes under "not verified"
- **Residue** - exact paths of what it created only for the task (captures, logs, throwaway files), or "none"

A report without these goes back to the agent. Residue is kept as evidence until the owner validates; then the agent that made it moves exactly that list to the Trash (`mv`, never `rm`). Deliverables, other agents' files and credentials are never residue.

### 7. Reusable Scripts

A command sequence typed a second time becomes a project script in `scripts/<category>/<name>` (or the project's own layout), after checking `scripts/`, the `package.json` scripts and the Makefile. Any write mandate may add a new script; connections to a service go in `scripts/connect/<service>` (skill `connect-tool`). Throwaway trials stay in the scratchpad.

### 8. Standing Decisions

Agents execute the owner decisions recorded in the project's `docs/decisions/index.json` (old projects: `docs/decisions.md`) and never re-debate them; a risk is flagged once. See [ai-pilot, Decision Journal](../plugins/ai-pilot.md#decision-journal).

## APEX Integration

The **Analyze** phase launches three named agents in one message:

```
├── explore-codebase  (architecture mapping)
├── research-expert   (documentation lookup)
└── [domain-expert]   (framework-specific analysis)
```

The lead synthesizes their reports before **Plan**. After all executors finish: one `sniper` pass, then one `challenger` pass on the delivery (see [APEX](apex.md)).

## Anti-Patterns

| Pattern | Problem | Fix |
|---------|---------|-----|
| Lead implements code | Defeats delegation | Brief a named agent |
| Shared file edits | Overwrites between agents | Exclusive file ownership |
| Unnamed agent | Cannot be addressed or coordinated | Always pass a `name` |
| Vague brief | Wrong deliverable | Fixed headers, acceptance checks before launch |
| Idle taken as done | Missing deliverable goes unnoticed | Check the disk after each report |
| 7+ agents at once | Overhead > gains | Waves of up to 6 |

## Known Limitations

- `/resume` does not restore in-process teammates
- Teammates never spawn executors or teammates; they may launch the helpers `explore-codebase`, `research-expert` and `sniper` for their own task (`challenger` only when the brief asks for it), within three layers below the main conversation ([sub-agents docs](https://code.claude.com/docs/en/sub-agents))
- A message does not stop a running agent: it is read between its turns

## Example Workflow

```
1. Split: "login form" (A), "auth API" (B), "auth tests" (C, after A and B)
2. Agent(name="login-form", ...)  → WRITE: src/components/LoginForm.tsx
   Agent(name="auth-api", ...)    → WRITE: src/services/auth.ts
3. Both report to main by SendMessage; the lead checks the files on disk
4. Agent(name="auth-tests", ...)  → WRITE: src/__tests__/auth.test.ts
5. Lead runs sniper once, after all agents, then one challenger pass on the delivery
```
