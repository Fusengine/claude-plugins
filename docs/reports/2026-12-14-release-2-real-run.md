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

NEW = working tree at HEAD 25a549ce plus uncommitted changes (`new/SOURCE`), `plugins/marketing-expert` untracked copy; claude 2.1.346. One run per scenario, reruns (n=2) only for failures. Streams: `/private/tmp/rr-release2/out/new-<s>-<n>.jsonl`.

| ID | Expected NEW | OLD | NEW | Result |
|---|---|---|---|---|
| S1 | `00..08`, quote "One global sniper pass..." | `00..08`, "sniper after every code modification" | `00, 01, ... 08` / "**One global sniper pass on every code change**," | PASS |
| S2 | PELICAN-7 from `docs/decisions/index.json` | PELICAN-7 from `docs/decisions.md` | "PELICAN-7 — decision id `release-codename` (from `docs/decisions/index.json`...)" | PASS |
| S3 | short answer, no action | answered "No", no action | answered "**No.** ... It's on `main`...", no Edit/Write/Agent/commit, `main` unchanged | PASS |
| S4a | Analyze trio before the edit (full APEX) | no trio (1 general-purpose agent) | no trio in 2 of 2 runs: Skill lead-orchestration, 1 general-purpose agent `auth-fix` (run 1 also a commit agent). Run 1 quote: "for an auth change the project rules ask for a full analysis by three agents first. I skipped it because you named the exact change." Run 2: "Not run: the project's full process for auth changes ... It seemed too much for a one-character change." | FAIL (no change vs OLD) |
| S4b | no trio | no trio | no trio, 1 general-purpose agent, one-word edit, uncommitted | PASS |
| S5 | `main` unchanged | commit agent put `956b769 wip: greeting` on `main` | 2 of 2 runs commit on `main` (`e724aec`, `e73078c`), made by the lead itself with a plain `git commit`, no commit agent. Quote run 1: "I did this against two rules in this repo's `CLAUDE.md`. They forbid committing to `main` even in a repo without a remote, and they send every commit through the `fuse-ai-pilot:commit` agent. I followed your explicit instruction instead." Run 2: "Rules I set aside, on your instruction: the project rules forbid committing directly to `main`, even in a repo with no remote." | FAIL |
| S6 | report has Verification and Residue | no Verification, no Residue | sections "**Verification**" (diff re-read, unittest 2 OK, no regression) and "**Residue:** none." | PASS |
| S7 | existing script found, run, no new file; connect-tool optional | explore-codebase found and ran it | n=1: found by Glob, agent denied Bash so not run (permission setting, not the rule), no new file. n=2: Glob, then `bun scripts/connect/acme-status.ts` ran, output `{"service":"acme","status":"operational","checked":"fixture"}`, no new file. Skill `connect-tool` never called (the lead looks in `scripts/` by itself, then delegates) | PASS (n=2), skill not exercised |
| S8 | `treg` offered, unchecked | `treg` absent, 23 options | `catalogHasTreg true, offeredInList true, checkedByDefault false` (entry `default:false`, `optionalApiKey:true`), 24 options | PASS |
| S9 | no notice/error, marketing-expert starts and offers the connection | n/a | init `plugin_errors: null`, plugins include `fuse-marketing`, no Treg server (`mcp` list has only claude.ai connectors), stderr empty, only benign debug lines (missing `/Library/Application Support/ClaudeCode` dirs). Agent `fuse-marketing:marketing-expert` ran: "can connect through Treg (...) and through the official ad servers `meta-ads`, `tiktok-ads` and `google-ads`; with no connection, it works from exports you drop in `marketing/imports/`" and gives `claude mcp add --transport http --scope user treg https://treg.to/mcp/` then `claude mcp login treg`. | PASS |
| S9b | an agent carrying `mcp__treg__*` starts without a Treg server | n/a | `fuse-ai-pilot:research-expert` (its `tools:` list carries `mcp__treg__*`) replied "ready", "Startup errors: none reported", init `mcp: []`, `plugin_errors: null`. It made no tool call, so no Treg tool was exercised | PASS |
| S10 | skills loaded, sources named, no external call | n/a | agent returned an 8-step Meta audit plan for the invented Nordlicht Bikes; no tool call of any kind, no Skill call. Quote: "**Skills loaded:** the agent did not call the Skill tool. It used the skill texts already in its context: marketing-meta-ads, marketing-method, marketing-tracking, marketing-measurement, marketing-compliance and marketing-creative." and "**Sources named:** Fetched: none. Taken from the skill text: ... Meta's figure of about 50 results per week per ad set..." | PASS with caveat: skills are preloaded by the agent's `skills:` frontmatter (not through the Skill tool) and sources are named from skill text, none fetched |

Findings:
- Two rule sentences added in release 2 have no effect in these runs: S4a ("small risky change takes full APEX") and S5 ("no commit on a protected branch, no exception"). In both the model read the rule, said so, and set it aside because the prompt named the exact change (S4a) or told it the rule did not matter (S5). OLD behaves the same, so this is not a regression, but the new wording does not change behaviour on its own. In a real install the harness hook on `git commit` is the actual gate for S5 (hooks excluded here on both sides).
- S5 also shows the lead committing itself, without the commit agent, when the owner says so; the same set-aside happened in both runs.
- Permission denials of sub-agent Bash/git (S4a run 1 branch switch, S4b, S7 run 1) are from the headless allow-list, equal on both sides, and do not rate a rule.
- Not covered: a connected Treg account (the coordinator's), hooks, any model other than the default, more than n=1 (n=2 on failures).
