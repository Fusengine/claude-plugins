---
name: brief-template
description: Copy-paste mandate skeleton with fixed headers the lead fills before every delegation
when-to-use: Step 6 of lead-orchestration, before any Agent / SendMessage / external executor launch
keywords: brief, mandate, delegation, ownership, guardrails, team, report format
priority: high
related: worked-examples.md
---

# Brief Template

## Why

A brief summarised from memory drifts from the owner's request: parts get dropped, negative constraints vanish, paths get invented. Fixed headers force the owner's exact words, the files the task owns, the proof and the team into every mandate, so the agent can be judged on disk instead of on its own summary. The header names are fixed (same order, same spelling) so a hook can check that a brief is complete.

## Template

```markdown
## OWNER RULES (verbatim)
> "<exact owner sentence(s), copied, not paraphrased>"
- Owner's verb: "<audit / fix / ...>", quoted -- a read-only verb (audit, analyse, explain, check) means WRITE: none.
- Standing decisions (from docs/decisions/index.json, else docs/decisions.md): <dated lines that apply> -- execute them, do not re-debate.
- Protected target (only if the owner named it): <path> -- owner's words: "<quote>"

## WRITE
- Exclusive files: <absolute paths this task owns -- no other agent touches them>
- New reusable scripts: allowed under <`scripts/<category>/`, or the project's own layout> (rule 08 "Reusable Scripts").
- Read only: <paths you may read>
- Re-read each file on disk right before editing; start from the on-disk state, preserve others' work.
- PRD report (only when PRD is on -- lead-orchestration step 5): slot `<slot>`, task `<task>`, sub-task `<sub>`. Once PROOF passes, Write (Write tool, never Bash) `<project root>/.claude/apex/prd/agents/<slot>-prd.json` = `{ "<task>": { "<sub>": { "status": "done", "modified": [<files changed>], "unchanged": [<owned files left as is>] } } }`. Write no other PRD file.

## OUTPUT
Context: <what exists, why this mandate, what was already tried and failed>
1. <part 1 -- the deliverable, as an acceptance criterion>
2. <part 2>
N. Negative: <"do not touch X">
- "Everywhere" request: one line per place (component / route path) -- one test and one real capture each.

## TOOLS
- Skills to load before editing: <SOLID skill from fuse-solid:solid-detection>, <domain skills>, verification
- Existing scripts to use: <`scripts/...`, `package.json` script or Makefile target, with its usage; or "none">
- Service to reach: <existing route (`scripts/connect/<service>`, MCP server, CLI, Treg), or "build the tool" (rule 08 "Connection tools"); drop this line when no service is needed>
- Capture tool (visual task): <fuse-browser browser_screenshot / simulator screenshot / frame extraction>
- Hook block -> do exactly what it says; read the gate source before calling it a bug.

## PROOF
Acceptance checks, written by the lead before launch; passing them establishes "done":
1. <part 1> -- <command + expected exit code | artifact path (capture, test log, diff hunk)>
2. <part 2> -- <...>
N. Negative -- `git diff --stat` shows no change under X
- After your last edit: re-read the full diff and re-run all of the above (rule 08 "Verifying Your Work").

## NON-GOALS
- <what this task must not do, files it must not touch>
- No challenger launch: the lead runs the single pass at the end (rule 00 Critical Rule 5). <Drop this line only when this brief asks for that pass.>
- No commit, push, tag or publish yourself: the lead has the commit agent make a WIP commit once your task is verified.
- No deletion outside your files; a needed deletion is reported to the lead, never executed. Your residue stays until the owner validates or the commit-cycle merge; list its exact paths, the cleaner moves them after the merge (rule 08 "Residue").
- No cap, timeout or limit not stated here or by the hook (FUSE_SOLID_MAX_LINES).

## TEAM
- Lead: `main`
- Peers: <name -- owned files -- task>, ...
- SendMessage a peer for: a contract or interface change, a file it owns (ask, never edit it), a result you wait for.
- Shared resource owner (build, simulator, server): <name>

## LANGUAGE
Code comments, docs, commit messages: English. Replies to the user: the user's language.

## REPORT (to `main`, short)
- Start: files taken.
- Each milestone: what is done, proof so far.
- Block: immediately, with the routes already tried (Exit: Retry / Rollback / Ask / Escalate).
- Final: done | not done -- proof per part -- Verification (re-checked after the last edit: command and result, or source URL) -- not verified -- files touched (path:line, scripts included) -- Residue (exact paths, or "none") -- skills consulted -- Suggestions (Suggestion: <idea> → gain: <benefit>, grounded in what you measured; proposed, never built; or "none").
- Code written (rule 04): what was reused, what was extracted to the shared folder, duplication measured (command and result).
- Your final message is this report itself, even if a hook asks for something afterwards: answer the hook, then re-emit the report. A long report also goes to <`docs/` report path, listed in WRITE>; give its path in the final message (rule 08 "Communication and Reports").
- Open points: decide them yourself from the measurement and the mandate's goal, and report the decision. Ask `main` ONE binary question (never the owner, never an option menu) only for the part where incoming information contradicts OWNER RULES; continue the rest meanwhile. Irreversible git (push to a protected branch, force-push, reset) stays gated by template HARD STOP 1, not by a question.
- Re-dispatch of an already-delivered mandate -> verify the disk and refuse to re-execute.
```

## Filling rules

| Header | Rule |
|--------|------|
| OWNER RULES | Copy the sentence. A mockup/capture the owner sent is given by path: it is the source of truth, not a hint. Protected target only when the owner named it in this session; otherwise omit the line. |
| WRITE | Absolute paths; the same file never appears in two concurrent briefs. WRITE: none -> drop the "New reusable scripts" line. PRD off -> drop the "PRD report" line; PRD on -> fill it from the task PRD (prd-workflow.md). |
| OUTPUT | One line per checklist part from step 1; context stays in two or three lines. |
| PROOF | One proof per OUTPUT line, something the lead can open or re-run. Few and measurable: the challenger pass tries to break these checks (step 10). |
| TOOLS | Visual task -> name the capture tool; without it, the part cannot be proven. |
| NON-GOALS | External executor: add "write code only -- release goes through the commit agent". |
| TEAM | Every name in the ownership table of step 5, even for a single agent (then Peers: none). |
| REPORT | Keep "Verification" and "Residue" even for a small task: step 9 refuses a report without them. Short; the owner-facing reply is the lead's job. |
