# Cleaner agent: where the commit cycle is defined and what must change (read-only exploration)

Author: cleaner-explore. Date: 2026-12-18. Repo state at start: branch main = origin/main, only `docs/decisions/index.json` modified and `docs/decisions/2026-12-18-commit-cycle-auto-cleanup.txt` untracked. `git worktree list` shows one worktree (main) today; local branches `feat/fuse-brain`, `fix/brain-self-sort` are unmerged (never delete).

## 1. Where the commit cycle is defined, and who executes cleanup today

| File:line | Current text (short) | Executed by anyone today? |
|---|---|---|
| plugins/ai-pilot/agents/commit.md:1-8 | frontmatter `model: opus`, `tools: Bash, Read, Edit, Write, Grep, Glob, Skill, SendMessage, mcp__sequential-thinking__...` (no `Agent`) | n/a |
| plugins/ai-pilot/agents/commit.md:81-83 | `gh pr merge <pr> --merge --delete-branch` (3 variants) | YES: deletes the branch of the PR at merge (gh) |
| plugins/ai-pilot/agents/commit.md, Output Format block | fields mode/status/branch/commit/post-commit/bump/real-run/pr/ci/tag/publish | No residue/worktree/trash field exists |
| plugins/commit-pro/commands/commit.md:274-296 (Step 8) | `git checkout "$base_branch" && git pull --ff-only origin "$base_branch" && git fetch --prune` before tagging | YES, but only when a bump commit exists (the `if [ -z "$bump_sha" ]` branch skips it) |
| plugins/commit-pro/commands/commit.md:312 (Step 9) | release workflow watch, last step; no cleanup step after it | No cleanup |
| plugins/commit-pro/skills/git-flow/SKILL.md:64 | `gh pr merge --merge --delete-branch  # merge + cleanup` | YES (branch only) |
| plugins/commit-pro/skills/post-commit/SKILL.md | no residue/worktree/trash text (grep: none) | no |
| plugins/claude-rules/rules/06-tooling-rules.md:59 | merge strategy `--merge --delete-branch`; "Commit cycle" bullet lists "WIP commits, push, PR, CI, merge never squash, tag, release" and nothing after | branch delete only. No worktree, no Trash, no residue |
| plugins/claude-rules/rules/08-subagent-conduct.md:32-36 "Residue" | agent keeps residue as evidence, lists paths in report; "When the lead relays the owner's validation, or the merge that ends the commit cycle, move exactly that list to ~/.Trash with mv (no rm, no glob), prove it with ls, and report" | Rule exists, but depends on the lead re-contacting each agent; lead cannot resume dead agents. Not proven executed |
| plugins/claude-rules/rules/03-agent-teams.md:29 (item 9) | "For residue, that agent is the one that made it (08 Residue)" | same |
| plugins/claude-rules/rules/03-agent-teams.md:34 (item 12) | executor report without "Verification" and "Residue" goes back | checks the report, not the cleaning |
| plugins/ai-pilot/skills/lead-orchestration/SKILL.md:107 | "Deletions": residue follows step 11; after validation an agent executes `mv <f> ~/.Trash/`, proves with `ls` | lead-side instruction only |
| plugins/ai-pilot/skills/lead-orchestration/SKILL.md:130 (step 11 "Residue") | "tell each agent that listed residue to clean its own list ... An agent that can no longer be resumed or has no Bash -> another agent receives the exact list. Before that, nothing is cleaned" | manual by the lead; no worktree/branch/main sync |
| plugins/ai-pilot/skills/lead-orchestration/SKILL.md:133 (Check) | "after the validation or the merge, every listed residue path was moved to the Trash" | a check, not an executor |
| plugins/ai-pilot/skills/lead-orchestration/SKILL.md:127-129 (step 11) | step 11 launches `fuse-ai-pilot:commit` in full mode, then skill-creator before the release | natural insertion point: a new line after the commit agent's final report |
| plugins/ai-pilot/skills/lead-orchestration/references/brief-template.md:57, 73, 91 | :57 "Your residue stays until the lead tells you to clean it"; :73 final report; :91 REPORT row keeps "Residue" | consistent with a cleaner that receives lists |
| plugins/claude-rules/templates/CLAUDE.md.template:7 (HARD STOP 1) and :33 (Relayed message) | commit cycle wording, no cleanup. Template is at 9,997/10,000 chars (decision `senior-mode`), no room to add text | no |
| docs/decisions/index.json (`after-commit-cycle-merge-main`, `local-repo-always-up-date`, `each-agent-cleans-own-residue`, `commit-cycle-auto-cleanup`) | the rule exists in the journal only (`commit-cycle-auto-cleanup`: "Built in the commit agent and rules, after the owner's restart (not started yet)") | not implemented |

Conclusion: today only three things happen automatically: `--delete-branch` at merge, `git fetch --prune`, and (when a bump exists) checkout main + `pull --ff-only` in Step 8. Never automatic: worktree removal, `git branch -d` of merged branches other than the PR's, Trash of residue/scratchpad/test homes, main sync when no bump commit, the final `git worktree list` / `git status -sb` report.

## 2. Who can launch the cleaner, constraints, registration

- The commit agent has no `Agent` tool (commit.md:7). Adding it conflicts with rule 03 item 5 (teammates never spawn executors, only helpers research-expert / explore-codebase / sniper) and rule 08 "Executing the Brief" ("You launch no other agent"). It also overloads the opus commit agent with a second job.
- Recommended launcher: the lead, at step 11, right after the full-mode commit agent reports `status: merged` (and `publish: published` or tagged). No frontmatter change on commit. The lead stays non-executing (it only launches an agent, like sniper/challenger). The commit agent could return a `cleanup:` line (merged branch, worktrees, residue paths) that the lead forwards in the cleaner's brief.
- Alternative (owner wants it inside the commit agent): add `Agent` to commit.md:7 plus an exception sentence in rule 03 item 5 and rule 08. Not recommended.
- Constraints found: `scripts/validate-agents.sh` requires frontmatter fields `name:`, `description:`, `model:`, `color:`, `tools:` (line 46), a `## Forbidden` section (check 2), model in sonnet|haiku|opus (lines 100-107), and warns on Edit without Write (lines 85-96). No test or check constrains the `tools:` list or forbids `Agent`. `scripts/check/*` only checks skills, packages, snippets, private data, decisions. `scripts/src/services/subagent-model-gate.ts` is the installer model gate, not a registry.
- Registration of a new agent file `plugins/ai-pilot/agents/<name>.md` (agents are discovered by directory; `plugins/ai-pilot/.claude-plugin/plugin.json` has no agents list, version 1.2.58):
  1. Version bump: plugin.json plus mirror in `.claude-plugin/marketplace.json:51` (`fuse-ai-pilot` 1.2.58) and suite version (the commit agent's M2 does this).
  2. Counters 45 -> 46 agents: `README.md:3` (badge `agents-45`), `docs/README.md:9` ("45 specialized agents"), `docs/workflow/agents.md:3` ("45 specialized agents") plus one row in its "Core Agents (fuse-ai-pilot)" table (lines 5-18, before `commit` at :18). `plugins/ai-pilot/README.md` and `docs/plugins/ai-pilot.md` (`## Agents` at :5) also list ai-pilot agents (both mention `sniper-faster`): add a line. CHANGELOG.md:6 shows the counter convention.
  3. Rule/skill text: rule 06 Commit cycle bullet (:59 area), rule 08 "Residue" (:35), rule 03 (items 5 and 9 if the commit agent launches it), lead-orchestration SKILL.md step 11 (:130) and Check (:133), brief-template.md (:57, :91), commit.md Output Format (add a `cleanup:` line). CLAUDE.md.template cannot grow: do not touch.
  4. Later port to Codex, Kimi, Cursor repos.

## 3. Agents to imitate (small Sonnet utility)

Frontmatter fields in use: `name`, `description` ("Use when: ... Do not use for: ..."), `model`, `effort`, `color`, `tools`, `skills`.
- plugins/ai-pilot/agents/sniper-faster.md:2-8: `model: sonnet`, `effort: medium`, `color: orange`, `tools: Read, Edit, Write, Bash, Grep, Glob, Agent, Skill, ...`, `skills: ...`. Closest small executor.
- plugins/ai-pilot/agents/explore-codebase.md and websearch.md: `model: sonnet`, `effort: low`.
- plugins/commit-pro/agents/commit-detector.md:2-8: `model: haiku` (file), `effort: low`, `color: cyan`, `tools: Bash, Read, Grep, Glob, SendMessage, Write, mcp__sequential-thinking__sequentialthinking`, `skills: commit-detection`. (CHANGELOG:301 says it moved to sonnet; file still says haiku, not investigated.)
- Suggested frontmatter for the cleaner: `name: cleaner`, `model: sonnet`, `effort: low`, an unused `color`, `tools: Bash, Read, Grep, Glob, SendMessage` (no Edit/Write: it must not touch deliverables), body with `<role>`, a `## Forbidden` section (script requirement), report with Verification / Residue / Suggestions.

## 4. Harness guards (installed build `$HOME/.claude/plugins/marketplaces/fusengine-plugins/plugins/node_modules/@fusengine/harness/dist`, file evaluate-Cx9KtQQ0.mjs, read only)

Git gates: GIT_BLOCKED :1869-1875, GIT_ASK :1877-1895, removesBranchOrWorktree :1975-1984, isUnprotectedWip :7995-8005, isPlainOrQuiet :7950-7957, evaluateGitGates :8017-8040.

| Command | Verdict |
|---|---|
| `git worktree remove <path>` (no --force) | ASK (removesBranchOrWorktree, :1934 and :1982). `git worktree list` / `prune`: not in patterns, allow |
| `git branch -d <b>` | ASK (`/git branch -d/` :1892 and :1982). `git branch -D` = DENY (:1873) |
| `git checkout main` | ASK (`/git checkout/` :1879) |
| `git merge --ff-only origin/main` | ASK (`/git merge/` :1883) |
| `git pull --ff-only`, `git fetch --prune` | allow (no `git pull`/`git fetch` pattern) |
| `git push` | ASK (plain), force = DENY |
| `git status`, `log`, `diff`, `show`, `branch --show-current` | allow |
| `mv <path> ~/.Trash/...` | not an `rm`; comment at :3237 says `mv x ~/.Trash/` stays allowed. A separate cp/mv gate (:4716, :6095) refuses a code-file source in temp/scratchpad or with no proven root: NOT verified for a code file moved to the Trash |
| `rm`, `rm -rf` | confirmation-gated, blocked outright on /, ~ and system dirs; never use |

ASK is a deny carrying `prompt.kind: "ask"`: on Claude Code the owner sees a prompt; an agent cannot self-approve. `isUnprotectedWip` silences only plain `git add`/`git commit`/read-only git on a non-protected branch. So the cleaner will meet ASK on `git worktree remove`, `git branch -d`, `git checkout main`, `git merge --ff-only` unless the harness changes (frozen per `harness-frozen-new-harness-corrections`; needs the owner to reopen it). The commit agent already meets the same ASK on `git checkout "$base_branch"` at Step 8 today; how the host treats ask inside a sub-agent was not measured.

Scan constants: `.worktrees` and `.claude/worktrees` are in the scanner skip list (scan-MVdiNpb6.mjs:73,77): no impact on the cleaner.

## Verification (commands run)
- `ls`, `sed -n`, `grep -n` on the files above; `git worktree list` (one worktree), `git branch -a`, `git status -sb`.
- `grep -nE` and `sed -n` on evaluate-Cx9KtQQ0.mjs for GIT_ASK, GIT_BLOCKED, removesBranchOrWorktree, isUnprotectedWip, isPlainOrQuiet, TRASH_DIR.
- No hook executed, no Docker, nothing written outside this file.

## Not verified
- Real ask/deny outcome of each cleaner command inside a sub-agent session (needs a real run of `git worktree remove`, `git branch -d`, `git checkout main`, `mv` to Trash).
- cp/mv gate verdict for a code file moved to `~/.Trash`.
- Whether `scripts/validate-agents.sh` runs in CI.
- commit-detector `model: haiku` vs CHANGELOG saying sonnet.

## Residue
none (only this report file).

## Suggestions
- Suggestion: launch the cleaner from the lead at step 11 after `status: merged`, fed by a `cleanup:` block in the commit agent's Output Format (merged branch, worktree paths, residue paths from agents' reports) -> gain: no frontmatter or rule 03/08 amendment for the commit agent, a single owner of cleanup, lead stays non-executing.
- Suggestion: make Step 8's `checkout base && pull --ff-only` independent of `bump_sha` (or let the cleaner do it) -> gain: main always synced even without a bump commit.
- Suggestion: a `scripts/update/cleanup-after-merge.ts`, dry run by default (merged worktrees, merged branches, Trash candidates), applied with a flag by the cleaner -> gain: reusable, testable, matches the "Reusable Scripts" rule.
- Suggestion: owner reopens the harness once for an allowlist of `git worktree remove` / `git branch -d` / `git checkout <protected>` / `git merge --ff-only` limited to merged branches -> gain: no prompt per cleanup; otherwise every ASK needs the owner.
