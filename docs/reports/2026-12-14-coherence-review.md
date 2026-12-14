# Coherence review before release 2

Read-only review of 2026-12-14, branch `feat/common-rules-and-tools`. Line numbers match the disk at 08:30 that day; letter-case edits were running at the same time.

Authority order: owner's words (`docs/decisions/`), template, rules, skills, then commands and agents.

- **Blocking**: an agent cannot obey both texts, and a higher text settles the point.
- **Not blocking**: a stale label, a count or an omission.

Short paths:

- `template` = `plugins/claude-rules/templates/CLAUDE.md.template`
- `rule NN` = `plugins/claude-rules/rules/NN-*.md`
- `apex/` = `plugins/ai-pilot/skills/apex-methodology/`
- `apex/ref/` = `plugins/ai-pilot/skills/apex-methodology/references/`

## Blocking contradictions (14)

### Template against the owner's later decisions

**B1. Challenger before any "done"**

- **Fixed**: template:24.

- template:24: "10. **Control** — sniper once every agent has finished, then challenger before any "done"."
- rule 00:34: "5. **One challenger pass per delivery.** [...] Trivial, low-risk changes require only a real check (test/build/run)."
- Wins: rule 00, the owner's text (decision `rule-00-critical-rule-5`).
- Fix, template:24: "10. **Control** — sniper once every agent has finished, then one challenger pass on a consequential delivery (`00-critical-rules`, Critical Rule 5)."

**B2. Small change judged by line count only**

- **Fixed**: template:17.

- template:17: "a trivial 1-3 line change goes to `apex-quick`."
- rule 02:8: "**Trivial 1-3 line change**, both small and low risk: a change touching authentication, permissions, secrets, payments, data deletion or migration, or a public contract takes full APEX whatever its size."
- Wins: rule 02 (decision `points-codex-review-concern-repo`).
- Fix, template:17: "a low-risk 1-3 line change goes to `apex-quick` (`02-apex-workflow`)."

**B3. What the lead may write**

- **Fixed**: template:43, `docs/workflow/agent-teams.md`:38.

- template:43: "It writes only its memory/scratchpad and `docs/decisions/`."
- `docs/workflow/agent-teams.md`:38: "It writes no project file itself, except the decision journal (`docs/decisions/`) and its own scratchpad."
- `plugins/ai-pilot/skills/lead-orchestration/SKILL.md`:83: "the lead then Writes the task PRD `.claude/apex/prd/<task>-prd.json` (one slot per agent)"; same in its `references/prd-workflow.md`:29.
- Wins: the skill (decision `prd-lead-workflow`, "same exception class as the decisions journal").
- Fix, template:43: "It writes only its memory/scratchpad, `docs/decisions/` and the PRD task file and router entry." Same addition in `agent-teams.md`:38.

### APEX references, commands and docs against the rules

**B4. Branch names and commit types**

- **Open at 08:37**: given to `apex-core` and `apex-stacks`. No script, test, hook or harness code matches these prefixes or commit types, so all can change.

- rule 06:55-56: "All work on feature branches: `<type>/<scope>`"; "Types: `feat/`, `fix/`, `chore/`, `docs/`, `refactor/`, `perf/`, `test/`, `ci/`, `build/`, `style/`."
- Other side:

| File | Line | Text |
|------|------|------|
| `apex/ref/00-init-branch.md` | 25 | `<type>/<issue-id>-<short-description>` |
| `apex/ref/00-init-branch.md` | 32, 34, 64 | `feature/`, `hotfix/`, "git checkout -b feature/ISSUE-123-short-description" |
| `apex/ref/branching-strategy.md` | 11, 13 | "feature/ISSUE-123-short-description", "hotfix/ISSUE-789-urgent-fix" |
| `apex/ref/quick-start-flows.md` | 11, 39 | "git checkout -b feature/xxx", "git checkout -b hotfix/xxx" |
| `apex/ref/nextjs/00-init-branch.md` | 48, 51, 82 | `feature/`, `api/` |
| `apex/ref/react/00-init-branch.md` | 32, 35, 53 | `feature/`, `ui/` |
| `apex/ref/react/09-create-pr.md` | 72 | "ui(Button): add loading state variant" |
| `apex/ref/laravel/00-init-branch.md` | 32, 34, 36, 53 | `feature/`, `hotfix/`, `migration/` |
| `apex/ref/laravel/09-create-pr.md` | 193 | "**Branch:** feature/123-post-crud" |
| `apex/ref/swift/00-init-branch.md` | 15-16, 22-25, 32 | `feature/`, `bugfix/`, `release/`, `hotfix/` |
| `apex/ref/swift/06-fix-issue.md` | 75 | "git checkout -b bugfix/ISSUE-123-profile-crash" |
| `apex/ref/design/00-init-branch.md` | 16, 19, 22, 28, 31-33, 40, 52 | "design/[TICKET]-[short-description]" |
| `apex/ref/design/09-create-pr.md` | 77, 80-83 | "design(scope): description" |

- Wins: rule 06 (the `git-flow` skill, lines 26-45, agrees with it).
- Fix: `feature/` becomes `feat/`; `hotfix/` and `bugfix/` become `fix/`; `api/`, `ui/`, `migration/` and `design/` become `feat/`, `fix/` or `style/`; remove the `release/` line; "design(scope)" becomes "feat(scope)" or "style(scope)"; line 25 becomes `<type>/<scope>`.

**B5. Analyze launches three agents, not two**

- **Open at 08:37**: given to `apex-core` and `apex-stacks`.

- template:17: "whenever code is touched, launch `explore-codebase` + `research-expert` + the domain expert"; rule 03:12: "launch all three in one message (parallel tool calls), never sequentially".
- Other side:

| File | Line | Text |
|------|------|------|
| `apex/SKILL.md` | 113 | "01-analyze:  explore-codebase + research-expert (PARALLEL)" |
| `apex/ref/01-analyze-code.md` | 20 | "## Dual-Agent Analysis" (checklist 163-164 too) |
| `apex/ref/phases-explained.md` | 11 | "ALWAYS run 2 agents in parallel:" |
| `apex/ref/quick-start-flows.md` | 13 | "01-analyze-code    → explore-codebase + research-expert" |
| `apex/ref/nextjs/01-analyze-code.md` | 49 | "## Dual-Agent Analysis" |
| `apex/ref/react/01-analyze-code.md` | 20 | "## Dual-Agent Analysis" |
| `apex/ref/laravel/01-analyze-code.md` | 20 | "## Dual-Agent Analysis" |
| `apex/ref/design/01-analyze-design.md` | 20, 29 | "## Dual-Agent Analysis", "Agent 2: research-expert (if needed)" |
| `plugins/ai-pilot/commands/apex.md` | 16, 30, 198 | "> Use explore-codebase to understand relevant parts of the system"; research-expert only in Plan; "explore-codebase (and research-expert where applicable)" |
| `plugins/ai-pilot/commands/epct.md` | 11, 23 | Same two sentences as `apex.md` 16 and 30 |

- `apex/ref/swift/01-analyze-code.md` launches no agent at all.
- Wins: template.
- Fix: title "## Three-Agent Analysis" plus "Agent 3: the domain expert (rule `01-project-detection`)"; in `apex.md` and `epct.md`, launch the three in phase 1 and remove "where applicable" / "(if needed)".

**B6. Flows that skip Analyze or eLicit**

- **Open at 08:37**: given to `apex-core` and `apex-stacks`.

- rule 02:4: "Gate: eLicit + Verify run before sniper and are never skipped"; rule 02:10: "**Debug/investigation** [...] always goes through Analyze first, never straight to a fix."
- `apex/ref/quick-start-flows.md`:27-34 (Bug Fix Flow) has no `03.5-elicit`.
- `apex/ref/quick-start-flows.md`:39-44 (Hotfix Flow) goes from "00-init-branch" to "03-execution       → Minimal fix only": no Analyze, no `03.5-elicit`.
- `apex/ref/03-execution.md`:213: "→ Proceed to `04-validation.md`", against its own line 5: "next_step: references/03.5-elicit.md". Same in `nextjs/03-execution.md`:279, `react/03-execution.md`:204, `laravel/03-execution.md`:342 (line 5 of each is correct).
- Wins: rule 02.
- Fix: add "01-analyze-code" to the Hotfix Flow and "03.5-elicit" before "03.7-verification" in both flows; the four lines become "Proceed to `03.5-elicit.md`".

**B7. Tests first, not after the code or after sniper**

- **Open at 08:37**: given to `apex-core` and `apex-stacks`.

- template:21: "7. **Launch** — tests first for code"; rule 02:19: "Test first (RED), then code (GREEN), then refactor".
- Other side:

| File | Line | Text |
|------|------|------|
| `apex/ref/07-add-test.md`, `nextjs/`, `react/`, `laravel/` | 14 (each) | "- After implementation complete" |
| `apex/ref/02-features-plan.md` | 114 | "6. Tests (depends on implementation)" |
| `apex/ref/react/02-features-plan.md` | 39, 41 | "### Task 4: Add tests (~40 lines)", "- Dependencies: Task 3" |
| `apex/ref/laravel/02-features-plan.md` | 181 | "### Phase 5: Tests" |
| `apex/ref/swift/02-features-plan.md` | 31 | "7. [ ] Write unit tests" |
| `apex/ref/react/03-execution.md` | 25-29 | "1. Interfaces/Types FIRST" ... "5. Tests" |
| `apex/ref/04-validation.md` | 267 | "→ OR `07-add-test.md` (if tests needed first)" |
| `apex/ref/react/04-validation.md`, `laravel/04-validation.md` | 245, 326 | Same sentence |
| `apex/ref/05-review.md`, `react/05-review.md` | 237, 191 | "Proceed to `07-add-test.md` (if tests not done)" |
| `apex/ref/nextjs/05-review.md`, `swift/05-review.md` | 285, 113 | `07-add-test.md` as the step after review |
| `plugins/ai-pilot/commands/epct.md` | 56 | "4. Create/update tests alongside code" |

- Wins: template.
- Fix: line 14 becomes "- First step of Execute: the failing test before the code (RED)"; tests come before the code in each plan; the links after sniper or review become `08-check-test.md`.

**B8. Brainstorming: questions to the owner**

- **Fixed**: `anti-patterns.md`, `brainstorming/references/workflow.md`:193, `docs/workflow/skills.md`:10. Open at 08:37 in `apex/` (`SKILL.md`:68, `quick-start-flows.md`:12).

- `plugins/ai-pilot/skills/brainstorming/SKILL.md`:33: "**Questions go to the lead, never to the owner.** Open points are decided from the evidence and written as explicit assumptions".
- `plugins/ai-pilot/skills/brainstorming/references/anti-patterns.md`:76: "**Rule**: Always verify assumptions. Ask at least 2 clarifying questions."; :89: "**Rule**: Even under time pressure, ask ONE clarifying question minimum."; :113: "STOP. Ask questions first"; :141: "When in doubt, ask. When confident, still ask."
- `apex/SKILL.md`:68: "Questions → alternatives → design doc → approval"; `apex/ref/quick-start-flows.md`:12: "Ask questions, propose alternatives, get design approval"; `docs/workflow/skills.md`:10: "Refine requirements via structured questioning before Analyze".
- Wins: `SKILL.md` (decision `brainstormer-upgrade`).
- Fix: :76 and :89 "**Rule**: Check each assumption against the evidence and write it down; only a point that changes the design becomes one binary question to the lead."; :113 "Stop. State the assumptions first"; remove :138-141; "Assumptions → alternatives → design doc" in the three others.

**B9. Teammates and the challenger**

- **Fixed**: `docs/workflow/agent-teams.md`:104.

- `docs/workflow/agent-teams.md`:104: "they may launch the helpers `explore-codebase`, `research-expert`, `sniper` and `challenger` for their own task".
- rule 08:18: "Launch `fuse-ai-pilot:challenger` on your result only when the brief asks for it"; rule 03:23 says the same.
- Wins: rules 03 and 08.
- Fix: "they may launch the helpers `explore-codebase`, `research-expert` and `sniper` for their own task (`challenger` only when the brief asks for it)".

**B10. When an agent asks**

- **Open at 08:37**: given to `apex-core`.

- template:46: "Technical decisions are taken alone and reported [...] Stop only the part where incoming information contradicts the owner's words (one binary question)"; rule 00:41 says the same.
- `plugins/ai-pilot/commands/apex.md`:204: "**Ask** (ambiguous requirement whose readings diverge into hard-to-reverse actions → one targeted question)".
- `apex/ref/06-fix-issue.md`:216-223: "### When to Ask for Help", "□ Fix would require significant changes", "□ Unsure about correct approach".
- Wins: template.
- Fix: `apex.md`:204 "**Ask** (`00-critical-rules`, \"When to ask\")"; `06-fix-issue.md`: title "### When to Escalate", keep only the attempt cap and "Security implications".

**B11. Order of the verification chain**

- **Fixed**: `research-expert.md`, `challenger.md`, `challenge/SKILL.md`, `sniper.md`, `websearch.md`. Open at 08:37 in the five `apex/ref/` `04-validation.md` files, `swift/04-validation.md`:109 included (missing from the table below).

- rule 00:36: "Chain, in order, cross-checked across all three: ① fuse-browser fast-path [...] → ② Context7 (official docs) → ③ Exa code context."
- Other side:

| File | Line | Text |
|------|------|------|
| `plugins/ai-pilot/agents/research-expert.md` | 50 | "always Context7 + at least 1 Exa confirmation call" |
| `plugins/ai-pilot/agents/research-expert.md` | 91 | "If Context7 and/or Exa are unreachable, [...] use the fuse-browser fast-path [...] as the third verification link" |
| `plugins/ai-pilot/agents/challenger.md` | 29 | "Context7 (official docs) -> Exa (code context / search) -> fuse-browser fast-path" |
| `plugins/ai-pilot/skills/challenge/SKILL.md` | 20, 31 | "Context7 -> Exa -> fuse-browser" |
| `plugins/ai-pilot/agents/sniper.md` | 57 | "Always verify via Context7 + Exa" (its own line 88 has the right order) |
| `plugins/ai-pilot/agents/websearch.md` | 60, 73 | "**Always use Exa first**" (its own line 95: "**Fast-path first**") |
| `apex/ref/04-validation.md`, `nextjs/`, `react/`, `laravel/` | 215, 135, 84, 273 | "run a fresh research round (Context7 → Exa)" |

- Wins: rule 00.
- Fix: "fuse-browser fast-path → Context7 → Exa, cross-checked (`00-critical-rules`, Critical Rule 7)" in each place; `research-expert.md`:89-95 keeps only the degraded status; `websearch.md`:60 becomes "Fast-path first, then Exa".

**B12. Fixed file-size numbers**

- **Fixed**: `swift-expert.md`:99. Open at 08:37 in `apex/ref/swift/04-validation.md`:51-53, given to `apex-stacks`.

- rule 04:3: "**File size** — the only authority is the hook's ceiling (`FUSE_SOLID_MAX_LINES`, owner-tunable) [...] Never set your own cap".
- `apex/ref/swift/04-validation.md`:51-53: "file_length:", "warning: 100", "error: 150".
- `plugins/swift-apple-expert/agents/swift-expert.md`:99: "**small views** (extract at 30+ lines)".
- Wins: rule 04.
- Fix: remove the `file_length` block (the hook checks size), or comment it "# set from FUSE_SOLID_MAX_LINES"; "**small views** (extract when a view mixes concerns)".

### Agents against the owner's words or the rules

**B13. Where the lessons proposal goes, and who applies it**

- **Fixed**: `lessons-compactor.md`:36, 91, `lessons-compact.md`:22, 37.

- Decision `memory-lesson-md-compacted-lessons`: "it proposes in docs/lessons-compact-proposal.md; the file is replaced only after the owner approves".
- `plugins/fuse-lessons/agents/lessons-compactor.md`:36: "Write your proposal to the scratchpad directory given in your prompt (never to the project)."; :91: "any project file other than your proposal in the scratchpad"; `plugins/fuse-lessons/commands/lessons-compact.md`:22: "the absolute path of a scratchpad directory where it must write its proposal".
- `lessons-compact.md`:37: "Copy the agent's proposal file over `MEMORY/LESSON.md`", said to the main session, against template:43: "The lead executes nothing: [...] no LESSON edit."
- Wins: the owner's decision, then the template.
- Fix: agent:36 "Write your proposal to `docs/lessons-compact-proposal.md`, never to `MEMORY/LESSON.md`."; same path in agent:91 and command:22; command:37 "Once the owner approves, an agent copies the proposal over `MEMORY/LESSON.md`."

**B14. Nesting depth: five or three**

- **Fixed**: `design-expert.md`, `motion-expert.md` and the four design skill files, with no number left. The official page (https://code.claude.com/docs/en/sub-agents, read on 2026-12-14) says "By default, a subagent can spawn subagents of its own, up to three layers below the main conversation", so rules 03 and 08 stay as they are.

- rule 08:18: "Nesting is allowed up to three layers below the main conversation"; rule 03:23: "the documented depth limit of three layers below the main conversation".
- `plugins/design-expert/agents/design-expert.md`:32: "running at any nesting depth below 5"; :41-42: "**max nesting depth 5** (Claude Code withdraws the `Task`/`Agent` tool at that depth, fixed and not configurable)"; :139-140 the same.
- `plugins/motion-expert/agents/motion-expert.md`:31, :36, :102: the same number.
- Also in the design skills, found by search: `design-method/SKILL.md`:325, `design-method/references/moves/generate.md`:161, 165, 267, `design-review/SKILL.md`:140, `design-review/references/review-procedure.md`:198.
- Wins: rules 03 and 08.- Fix: "within the depth limit of rule `08-subagent-conduct`" and "only if the `Agent` tool is unavailable", with no number.

## Not blocking

### Labels and counts out of date

**Fixed**: the skill counts in `docs/workflow/commands.md`:82 (149 of 241), `Task` replaced by `Agent` in `sniper.md`, `design-expert.md`, the design skills and `docs/workflow/agents.md`, and Verify added in `elicitation/SKILL.md`:108. The labels in `apex/`, `commands/apex.md` and `README.md`:22 were still open at 08:37.

- Sniper "6-phase" in `apex/ref/04-validation.md`:56, 248, `phases-explained.md`:70, `nextjs/04-validation.md`:86, 295, `react/04-validation.md`:53, 226, `design/08-sniper-check.md`:36; rule 02:24 says 7.
- APEX phase list without Verify or Brainstorm: `apex/SKILL.md`:21, 30, `commands/apex.md`:2, 6, 196-202, `skills/elicitation/SKILL.md`:108, `README.md`:22 ("Analyze → Plan → Execute (TDD) → Review → Validate"); rule 02:4 has the full order.
- eXamine shown without the challenger: `commands/apex.md`:202, `phases-explained.md`:65-76, `skills/verification/SKILL.md`:85.
- `skills/verification/SKILL.md`:24: sniper runs "After any code change"; rule 00:33 says one global pass.
- `docs/workflow/commands.md`:82: "148 of 236" skills; the repo has more now. Recount at the release.
- `docs/workflow/agents.md`:15 lists `seo-expert` under `fuse-ai-pilot`; it belongs to the `seo` plugin.
- `docs/workflow/skills.md`:311: `solid-go` "layers and ports"; rule 04 says `interfaces/`.
- `README.md`:109: "Blocks [...] `rm -rf`"; rule 00:41 says confirmation, blocked only on `/`, `~` and system folders.
- `Task` tool instead of `Agent`: `sniper.md`:31, 51, `design-expert.md`:32, `docs/workflow/agents.md`:86-88, `apex/ref/design/08-sniper-check.md`:25.
- `commands/apex-quick.md`:83: "DOC-03 (Consistency)"; the catalog says "JSDoc/PHPDoc".

### Omissions

- template:25, 30 and `docs/workflow/agent-teams.md`:56 do not name Verification and Residue; rules 03:27 and 08:54 do.
- eLicit and Verify not named before sniper: `nextjs-expert.md`:32, 91, `typescript-expert.md`:32, 83, `tailwindcss-expert.md`:110, `swift-expert.md`:121, `shadcn-ui-expert.md`:29, `devops-expert.md`:32. The other experts have "eLicit → Verify → Sniper".
- Expert agents' output lists omit "not verified" and Residue; the brief's REPORT header adds them.
- `solid-orchestrator.md`:36-43: no line for Astro, TanStack Start or plain PHP.
- `apex/ref/language-detection.md`:22, 24: plain PHP goes to Laravel, TanStack Start goes to React (rule 01 separates them).
- `agents/explore-codebase.md`:85-86 returns a cached report "without exploring"; decision `explore-codebase-always-explores-underst` asks for a full exploration. The cache text comes from the harness, on hold.

### Smaller differences

- TaskCreate as an obligation: `phases-explained.md`:27, `02-features-plan.md`:25, 198; rule 03:33 and `init-tracking.md`:13 say the tool may be missing.
- `react/03.5-elicit.md`:35 and `react/05-review.md`:49, 104 offer context against prop drilling; rule 07:19 forbids it for global state only.
- `design/02-search-inspiration.md`:121-122 requires 21st.dev and shadcn searches; rule 05:6 makes them optional. Its line 75 rejects Inter, `design/01-analyze-design.md`:83 uses it.
- `brainstorming/references/anti-patterns.md`:31 "more than 3 files"; rule 02:16 uses the kind of change.
- `agents/skill-creator.md`:21 "validated by `sniper`"; `lead-orchestration/SKILL.md`:129 "markdown only, no sniper" for the roadmap run.
- `agents/prompt-engineer.md`:22, 46 asks for "normal → IMPORTANT → CRITICAL"; decision `emphasis-capitals-removed-agents-skills` removes emphasis capitals.
- Commands typed by the owner: `feat`, `fix`, `chore`, `refactor`, `amend` use `git add -A`; `agents/commit.md`:39 says "never a blind `git add -A`". Only `wip.md`:20 explains why an owner command may commit without the agent (rule 06).
- `commit-detector.md`:72 "Always ask confirmation before executing"; its line 14 says it never executes.
- `laravel/05-review.md`:301 goes to `09-create-pr.md`; its line 5 says `06-fix-issue.md`.

## Repeated text worth a pointer (not blocking)

| Repeated text | Where | Owner to point to |
|---------------|-------|-------------------|
| "Task Phase (harness-managed)" paragraph | every phase file in `apex/ref/` | `init-tracking.md` |
| "Fix discipline" and "Attempt cap" paragraphs | `04-validation.md` and `06-fix-issue.md`, generic and per stack | sniper's Fix Retry Loop |
| "Hand-off to the Commit Agent" block | every `09-create-pr.md` | generic `09-create-pr.md` |
| Branch-slug script | `04-validation.md` files, `init-tracking.md`, elicitation and verification | `init-tracking.md` |
| Technique table and code-type matrix | `commands/apex.md`, `03.5-elicit.md`, elicitation | `techniques-catalog.md` |
| PR title and commit types | `03-execution.md`, `09-create-pr.md`, `commit-conventions.md`, `pr-guidelines.md` | `commit-detection` |
| CI check script | `agents/commit.md` step 7, `git-flow/SKILL.md`:79-113 | `agents/commit.md` |
| Product opinion and verdict format | `challenge/SKILL.md`, `agents/challenger.md` | `challenge/SKILL.md` |
| Cartography section | `seo-expert.md`:111-116 | rule 08 |

## Harness texts (on hold, not blocking)

- The text injected into APEX sub-agents says "Interfaces in src/interfaces/"; rule 04's table gives one place per stack.
- The same text asks for notes in `.claude/apex/docs/`, which the harness protects from agents.
- Rules loaded in sessions come from the installed marketplace, so they show the old Critical Rules 4 and 5 until it is synced.

## Checked, no contradiction

- Brief headers; decisions journal path, with `docs/decisions.md` only for projects not converted.
- Protected branches with no exception, no merge on a failing check, never squash.
- Interface locations in agents and APEX references; translations in JSON.
- `connect-tool` against rule 08; `apex-quick` against rule 02; `challenge` and `challenger` against rule 00.
- The challenger uses kept by rule 08:18 (brainstorming, design, motion, security); experts running sniper on their own changes.

## Files read

| Group | Files | Extent |
|-------|-------|--------|
| Template | 1 | full |
| Rules 00-08 | 9 | full |
| lead-orchestration | 4 | full |
| apex-methodology, generic | 21 | full |
| apex-methodology, per stack | 54 | see "Not verified" |
| verification, challenge | 5 | full |
| elicitation | 10 | full |
| brainstorming | 3 | full |
| connect-tool | 9 | 5 full, 4 templates by headings and comments |
| Agents | 42 | full |
| Commands `apex`, `apex-quick`, `epct` | 3 | full, `epct` to line 80 |
| commit-pro (commands, README, skills) | 21 | full |
| docs/workflow, README | 6 | full |

## Not verified

- Per-stack APEX references were read without most of their code blocks, so an instruction inside a code sample may have been missed; the end of `react/06`, `react/07` and of `laravel/09` by search only.
- Agents' `tools:` lines were not compared with their text.
- Outside the list, not reviewed: domain skills, plugin-level `rules/` folders, `docs/reference`, `docs/plugins`.
- Letter case may change in quoted lines after 08:30.
