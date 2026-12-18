# fuse-ai-pilot

APEX workflow orchestrator with sniper validation and research capabilities.

## Agents

| Agent | Description |
|-------|-------------|
| `sniper` | 7-phase validation (DRY detection), zero linter errors |
| `sniper-faster` | Quick validation, minimal output |
| `skill-creator` | Scaffolds/restructures/repairs SKILL.md + references/ structure |
| `explore-codebase` | Architecture discovery |
| `cleaner` | Post-merge cleanup (Sonnet, launched by the lead): residue and merged worktree folders moved to the Trash |
| `research-expert` | Documentation with Context7/Exa |
| `websearch` | Quick web research |
| `seo-expert` | SEO/SEA/GEO optimization |
| `challenger` | Independent acceptance reviewer, opus, read-only, one pass per consequential delivery, launched by the lead — APEX or conversation |

## Commands

| Command | Description |
|---------|-------------|
| `/apex` | Full APEX workflow |
| `/apex-quick` | Skip Analyze, direct Execute |
| `/research` | Technical research |
| `/exploration` | Codebase discovery |
| `/code-quality` | Linters, SOLID validation, DRY detection |
| `/elicitation` | Self-review techniques |

## Skills

- `apex` - Full APEX methodology
- `apex-quick` - Quick flow
- `research` - Research methodology
- `exploration` - Discovery techniques
- `code-quality` - Validation with DRY detection (jscpd)
- `elicitation` - Self-review (75 techniques)
- `challenge` - Independent review of a delivery against its acceptance checks (not code)
- `skill-creator` - Create/restructure skills with SKILL.md + references/
- `agent-creator` - Create expert agents with frontmatter, hooks, skills
- `react-effects-audit` - Audit React useEffect anti-patterns (9 rules from "You Might Not Need an Effect")
- `connect-tool` - Build a small reusable tool in `scripts/connect/<service>` when a task needs a service nobody has connected yet

## Sniper and Challenger Passes

`sniper` runs once on every code change: after all agents have finished (a single agent included), after eLicit and Verify, with the deliverables checked on disk — not after each Edit/Write. Current rule: `plugins/claude-rules/rules/00-critical-rules.md`, Critical Rule 4.

The lead launches `challenger` once per consequential delivery, at the end, after `sniper`. It receives the acceptance checks and their evidence only (fresh context), tries to break them once, and answers `CONFIRMED` / `REFUTED` / `UNCERTAIN` with its findings sorted into "must fix" and "report only". After a fix, only the failed checks are run again. Current rule: Critical Rule 5. History: `docs/challenger-roadmap.md`.

Each executor also checks its own work before reporting (rule `08-subagent-conduct`, "Verifying Your Work"): it re-reads its diff, re-runs its proofs, compares each fact with its official source, and reports the evidence under "Verification". Its report also lists its "Residue" (captures, logs, throwaway files), kept as evidence until the owner validates, then moved to the Trash by the agent that made it.

## Decision Journal

The lead records each owner decision in the project's `docs/decisions/`:

| File | Content |
|------|---------|
| `index.json` | One entry per active decision (`id`, `rule`, `status`, `date`, ...) and the links between decisions (`replaced_by`, `because`, `exception`, `related`); imported by the project's `CLAUDE.md` with `@docs/decisions/index.json`, so it survives compaction |
| `replaced.json` | Replaced decisions, same shape, kept readable |
| `<date>-<id>.txt` | The owner's exact words and context of one decision, opened when needed |

The tool ships in this plugin and needs nothing but Bun:

```bash
bun "${CLAUDE_PLUGIN_ROOT}/scripts/decisions/decisions.ts" add --id <slug> --rule "<rule>" --text "<owner's words + context>" [--replaces <id>]
bun "${CLAUDE_PLUGIN_ROOT}/scripts/decisions/decisions.ts" rule <id> "<rule>"   # set the rule of a decision
bun "${CLAUDE_PLUGIN_ROOT}/scripts/decisions/decisions.ts" --apply              # convert an old docs/decisions.md
bun "${CLAUDE_PLUGIN_ROOT}/scripts/decisions/check.ts"                          # verify the journal (read-only)
```

A project that still has only the old `docs/decisions.md` keeps it as its journal and is still read; `add` there is a dry run that converts the file first, and only with `--apply`. The old file is never deleted or changed.

## Reusable Project Scripts

A command sequence an agent is about to type a second time goes in a project script: it looks first in `scripts/`, the `package.json` scripts and the Makefile, and creates `<project root>/scripts/<category>/<name>` only when nothing fits. Each script starts with its purpose and usage, holds no secret, and dry-runs by default when it changes or deletes data. Connections to a service go in `scripts/connect/<service>`, built with the `connect-tool` skill: first an existing script, a connected MCP server, the official CLI or Treg if configured; credentials read from the environment, never written, printed or committed. Rule: `08-subagent-conduct`, "Reusable Scripts".

## Cache System (fusengine-cache)

4-level persistent cache to reduce redundant operations and save tokens (60-75% savings).

```
~/.claude/fusengine-cache/
├── explore/{project-hash}/    # Architecture snapshots
│   ├── metadata.json
│   └── snapshot.md
├── doc/{project-hash}/        # Documentation cache
│   ├── index.json
│   └── docs/{doc-hash}.md
├── lessons/{project-hash}/    # Sniper error patterns
│   └── {timestamp}.json
├── tests/{project-hash}/      # Test results cache
│   └── results.json
└── analytics/
    └── sessions.jsonl         # Cache hit/miss tracking
```

### Cache Levels

| Cache | Source | TTL | Injection | Savings |
|-------|--------|-----|-----------|---------|
| **Explore** | `explore-codebase` agent | 24h | SubagentStart → explore-codebase | ~85% |
| **Documentation** | Context7/Exa synthesis | 7d | SubagentStart → research-expert | ~90% |
| **Lessons** | Sniper Edit corrections | 30d | SubagentStart → all agents | ~50-70% |
| **Tests** | Sniper test results | 48h | SubagentStart → sniper | ~60% |

The cache is read and written by the `@fusengine/harness` dispatcher behind the hooks below; the plugin ships no cache script of its own.

### Lessons Format (per-timestamp)

Each sniper run creates a `{timestamp}.json` with Edit-extracted corrections:

```json
{
  "project": "/path/to/project",
  "timestamp": "2026-02-09T01:14:44",
  "errors": [
    {"error_type":"missing_directive","pattern":"Component using hooks without 'use client'","fix":"Fix missing_directive in Dashboard.tsx","count":1,"files":["/path/Dashboard.tsx"],"code":{"line":["'use client'","","import React from 'react'"]}}
  ]
}
```

## Hooks (5 entries in `hooks/hooks.json`)

Each entry runs one `@fusengine/harness` command (scope `aipilot`), which routes internally. APEX injection on UserPromptSubmit and the enforcement gates (bash-write, APEX, SOLID file size, documentation consulted) come from core-guards, not from this plugin.

| Hook Type | Matcher | What the harness does |
|-----------|---------|-----------------------|
| SubagentStart | all agents | APEX context, lessons, and the agent's cache (explore, doc or test) in one call |
| PreToolUse | `Agent\|Task` | Injects APEX context into the sub-agent prompt when `.claude/apex/` exists |
| SubagentStop | all agents | Doc cache (research-expert), lessons and test caches (sniper), SOLID check of the transcript (every agent) |
| PostToolUse | `TaskCreate\|TaskUpdate\|Write\|Edit\|NotebookEdit` | SOLID compliance on writes; task tracking on task tools |
| SessionEnd | all | Session end handling |

## MCP Servers

- Context7 (documentation)
- Exa (web search, code context)
- Sequential Thinking (complex reasoning)
