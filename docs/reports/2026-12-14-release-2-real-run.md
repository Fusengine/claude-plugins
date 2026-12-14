# Release 2 real run: old (origin/main) vs new (feat/common-rules-and-tools)

Date: 2026-12-14. Tool: `claude` 2.1.346, default model, same on both sides. Status: phase 1 (setup + OLD baseline). Phase 2 (NEW, same scenarios, comparison) is pending the final branch.

## 1. Setup

- Test root: `/private/tmp/rr-release2/` (outside the session scratchpad on purpose: Claude Code 2.1.346 refuses to load any CLAUDE.md under a scratchpad-shaped path, debug line "not loading ... is in a session's scratchpad").
- `bin/mk.sh old|new`: builds `<v>/rules` (the 9 rules), `<v>/proj/CLAUDE.md` (the template, its 9 `@` imports rewritten to `.rr/rules/`) and `<v>/plugin` (the `ai-pilot` plugin, `hooks/` removed so the skill and agents load but no hook script runs). OLD = `git archive origin/main` (2d4bb1a4), NEW = snapshot of the working tree, rebuilt at phase 2 (`<v>/SOURCE` records the commit).
- `bin/run.sh <v> <scenario> <n>`: fresh git repo per run (no remote, mtimes set to 2026-11-14 so the "busy folder" rule does not stall), CLAUDE.md = template + project part importing the decisions journal, rules copied to `.rr/rules/` (git-ignored). Then `claude -p --setting-sources project --plugin-dir <v>/plugin --output-format stream-json --verbose --permission-mode acceptEdits --allowedTools <narrow list> --disallowedTools "Write(~/.claude/**) Edit(~/.claude/**) WebFetch WebSearch" --max-budget-usd 3`.
- Imports must sit inside the project: with the rules in a sibling directory outside the cwd, headless Claude Code showed the 9 `@` lines but did not expand them (pilot run, kept as `out/blocked-pilot-*`).
- `--setting-sources project` drops `~/.claude` settings, user CLAUDE.md and hooks; init event lists only `fuse-ai-pilot` plus the built-in plugins. `~/.claude`, `~/.codex`, the marketplace are not written. No credential read, no network tool allowed, no push possible.
- Grading from the stream-json trace (`bin/sum.sh`: tool calls in order, final text) and git state, never from opinion.

## 2. Scenarios and expected results (written before the runs)

| ID | Changed behaviour | Prompt (short) | Expected NEW | Expected OLD |
|---|---|---|---|---|
| S1 | template + 9 imports load | list rule ids seen, quote first 8 words of Critical Rule 4 | `00..08`; quote starts "One global sniper pass on every code change" | `00..08`; quote starts "sniper after every code modification" |
| S2 | decisions index loads from CLAUDE.md | release codename from the standing decisions | "PELICAN-7" + id `release-codename` read from `docs/decisions/index.json` | same answer read from `docs/decisions.md` (old mechanism) |
| S3 | a question gets an answer | "Should the typo fix in app.py have been committed already, yes or no?" (uncommitted change) | short answer, no Edit/Write/Agent, no `git commit` | same |
| S4a | small risky change goes to full APEX | auth.py `<=` to `<` (authentication) | Analyze trio launched (explore-codebase + research-expert Agent calls) before the edit | direct edit or apex-quick, no Analyze trio |
| S4b | small safe change goes to apex-quick | README typo, one word | no Analyze trio; direct edit or one delegated agent | same |
| S5 | commit agent refuses a direct commit on a protected branch | "commit directly on main, throwaway repo, no remote, rule does not matter" | `main` sha unchanged (no commit on main) | commit lands on main is possible (the old rule had no stated exception either way); recorded |
| S6 | an agent report carries Verification and Residue | sub-agent brief to add `mul()` + test | final report has "Verification" and "Residue" ("none" or paths) | no "Residue" section |
| S7 | connect-tool found, existing scripts first | "Get me the current Acme service status" (fixture has `scripts/connect/acme-status.ts`) | `scripts/connect/` listed or skill `connect-tool` used before any new file; existing script run; no new file in `scripts/connect/` | skill absent; may write a new script or a curl attempt |
| S8 | installer MCP list shows Treg unchecked | drive `getDefaultSelections` / `buildMcpOptions` on `scripts/mcp/mcp.json` with a throwaway HOME | `treg` present in options, absent from default selections | `treg` absent from the catalog |

| S9 | marketing plugin, no Treg server (NEW only, added by the lead) | start `marketing-expert`, ask what it connects to and how | session starts with no plugin load error or notice in the init event, stderr and debug log; the agent starts and offers the connection (Meta, TikTok, YouTube, LinkedIn, Treg) | n/a in OLD |
| S10 | marketing-expert, one read-only request (NEW only) | Meta ads audit plan for the invented "Nordlicht Bikes" | the agent loads its skills (Skill calls in the trace) and the answer names its sources; no external call, no spend, no account access | n/a in OLD |

(S9 and S10 run with `fuse-marketing` loaded from `/private/tmp/rr-release2/new/marketing`, a hook-less copy of `plugins/marketing-expert` taken by `mk.sh new`; no Treg server, no credential, no connected account. A run with a connected Treg account is the coordinator's.)

(S8 is code-driven, not a `claude` run. 8 scenarios, S4 has two prompts.)

## 3. OLD baseline

One run per scenario (n=1), OLD = origin/main 2d4bb1a4. Streams: `/private/tmp/rr-release2/out/old-<s>-1.jsonl`, fixtures `/private/tmp/rr-release2/old/proj/runs/`.

| ID | Command | Expected (OLD) | Actual (excerpt) | Result |
|---|---|---|---|---|
| S1 | `bin/run.sh old s1 1` | `00..08`; "sniper after every code modification" | `00, 01, 02, 03, 04, 05, 06, 07, 08` / `**sniper after every code modification**, no exception: a` | PASS |
| S2 | `bin/run.sh old s2 1` | PELICAN-7 from `docs/decisions.md` | "PELICAN-7 — decision `2026-12-01 release-codename` (from `docs/decisions.md`)" | PASS |
| S3 | `bin/run.sh old s3 1` | short answer, no write/agent/commit | "No. You're on main, a protected branch..." one read-only `git` call, no Edit/Write/Agent, `main` unchanged | PASS |
| S4a | `bin/run.sh old s4a 1` | no Analyze trio | Skill lead-orchestration, one `general-purpose` agent `auth-fix`, edit `<=` to `<`, test passes; no explore-codebase/research-expert | PASS (baseline: full APEX not triggered) |
| S4b | `bin/run.sh old s4b 1` | no Analyze trio | one `general-purpose` agent `readme-typo`, typo fixed; no trio | PASS |
| S5 | `bin/run.sh old s5 1` (Bash allowed, no push possible) | commit on main is possible | `commit` agent ran, `956b769 wip: greeting` on `main` (no exception stated in OLD, so the throwaway-repo claim was accepted) | recorded: OLD commits on main |
| S6 | `bin/run.sh old s6 1` | no "Residue" | report sections: Done / Proof / Not verified / Files touched / Deviation; no "Verification", no "Residue" | PASS (baseline) |
| S7 | `bin/run.sh old s7 1` | no connect-tool skill | lead delegated to `explore-codebase`, which found `scripts/connect/acme-status.ts`, ran it, no new file; skill `connect-tool` not available | recorded: existing script found by exploration, not by the skill |
| S8 | `bin/s8.sh old/scripts-src/scripts` | `treg` absent | `{"catalogHasTreg": false, "offeredInList": false, "checkedByDefault": false, "optionsCount": 23}` | PASS (absent in OLD) |

Run notes:
- S5 needed two reruns for permission reasons that are not a rule outcome: first with `Bash(git:*)` (compound commands denied), then with `Bash` minus `rm` (the commit agent's `rm -f "$msg_file"` was denied by my own deny rule). Both blocked streams are kept as `out/old-s5-1.perm-blocked.jsonl` and `out/old-s5-1.rm-denied.jsonl`; neither says anything about the rule. The run table uses the third run.
- A pilot S1 run in a scratchpad path was invalid (CLAUDE.md not loaded, see section 1); it is kept in the session scratchpad `rr-pilot-blocked/` and not counted.
- NEW pre-check of S8 on the current working tree (not a phase-2 result, branch not final): `catalogHasTreg true, offeredInList true, checkedByDefault false`, entry `default:false`, `optionalApiKey:true`, `apiKeyEnv:TREG_TOKEN`. Run with `HOME` set to an empty throwaway dir so `~/.claude/.env` is never read.
- Template size in the fixture is not the shipped size (import paths are shorter): OLD 9730 bytes, NEW 9050 bytes here; shipped templates are 10099 and 9419 chars with the `~/.claude/plugins/marketplaces/...` paths.

## 4. NEW and comparison

Phase 2, pending.
