# Final challenge of fuse-brain before connection (2026-12-12)

Tree: `claude-plugins-wt-brain/plugins/fuse-brain`, branch `feat/fuse-brain`, uncommitted work on top of `fe9e979c`. Read-only: no test suite was run in the tree, nothing was written there. One inline `bun -e` repro (pure functions, no file written) for claim 1.

## Verdict per claim

| # | Claim | Verdict |
|---|-------|---------|
| 1 | A journal secret never enters the brain | **REFUTED** |
| 2 | A decision in `replaced.json` never comes back active | **REFUTED** (edge cases) |
| 3 | A late decision is picked up on a journal change, no paid call | **REFUTED in part** (no paid call: true; "picked up": conditional) |
| 4 | Writes go through the lock; "answered" only after the run is written | **CONFIRMED** |
| 5 | `client:<id>` never crosses projects/clients | **CONFIRMED** (session paths), with one caveat |
| 6 | Daily cap of 150 enforced in code | **CONFIRMED in code, REFUTED as a "cap"** |
| 7 | `~/AI_Brain` default, nothing without consent, foreign folder refused | **CONFIRMED** |
| 8 | The three new tests fail on the old code | **CONFIRMED** (with nuances) |

## Details

**1. REFUTED.** `checkEntry` runs `findSecret` on `entry.text` only (`src/journals-check.ts:132`). The `id` is only checked by `ID = /^[A-Za-z0-9][\w.-]{0,79}$/` (`src/journals-index.ts:12,78`), which accepts `ghp_...`, `sk-ant-...`, `AKIA...`. The id is copied into `source: journal:<id>:<hash>` and `evidence.session` (`src/journals.ts:34-35`). `validateBrain` checks for secrets only in `rule`, `quote` and `cues`, never in `source` (`src/validate.ts:41-42`).
Repro: `fromIndex({neurons:[{id:"ghp_A1b2…Q7r8",date:"2026-12-01",rule:"Keep the build green on every branch always."}]})` gives `checkEntry` → `ok` and `neuronFits` → `true`. The token is written to `brain.jsonl` and to the private git history. No path sends `source` to the model or to a session (grep of render/page/keeper-input/fill-input: none).
The same hole exists for `file`: its default is `docs/decisions/<date>-<id>.txt` (`journals-index.ts:83`) and it becomes the pointer of a decision over 1,500 characters. There the narrow list in `validate` catches a `ghp_`, but not a format from the wide list only (`glpat-…`).
Fix: `findSecret` on `entry.id` and `entry.file` in `checkEntry`, plus one test.

**2. REFUTED (two cases).**
(a) The same id is active in `index.json` and also in `replaced.json`. The `index.json` copy is read first and stays active; the `replaced.json` copy is dropped as a duplicate (`journals-index.ts:75-78`). The test `tests/journals-replaced.test.ts:32-35` actually locks this in (`kept: 2`).
(b) `index.json` parses but holds no list (for example `"neurons": {}`). `fromIndex` returns `refused` and `readJournal` falls back to `docs/decisions.md` (`journals-read.ts:78-81`), where every bullet is `active: true` (`:63`), including decisions replaced since. This repo still has `docs/decisions.md` next to the index.
The nominal case is correct: an entry in `replaced.json` with or without a status is `active: false` (`journals-index.ts:75,85`).

**3. Partly REFUTED.** At each `Stop` (not `SessionEnd`, `tick.ts:49`), `readChangedJournal` re-reads the journal with no model call (`tick-journal.ts:29-40`; `fill-run.ts:51` calls the model only when `sources` is non-empty; `fill.ts:94,101` skips `limitedUntil`/`modelReady` when the journal changed alone). This happens only if the project was already filled (`:34`) **and** its lessons and Claude Code notes have not changed (`:38`). Concrete case: during the session an agent appends a line to `MEMORY/LESSON.md`, or an auto-memory note changes. Both are frequent here. The decision is then not picked up until the owner runs a paid `fill`. This limit is intended and documented (`tick-journal.ts:4-5`), but the claim does not state it. Minor: the header says "archives nothing", yet `journalNeurons` does archive (`journals.ts:66,77`).

**4. CONFIRMED.** `note.ts:87` and `hold.ts:55,64` write only through `saveRun`, which takes `withLock(write.lock)` (`history.ts:162-165`). `recordReasonChanges` runs inside the lock. `recordAsked(…"answered")` runs after `applyClean` returns (`keeper-clean.ts:72-73`). A refused run throws (`apply-clean.ts:126`), so the groups are not marked answered.

**5. CONFIRMED with one caveat.** `allowedNeurons` keeps only `global`, `project:<own>` and `client:<clientOf(project)>` (`scope.ts:29-34`). `start` always uses it (`reading.ts:53`), and so do `recall` (`recall.ts:64`), the keeper (`keeper-input.ts:77,94`) and the sleep mode (`sleep-questions.ts:66-74`). The graph is built from the filtered neurons only (`scope.ts:71-75`).
Caveat: `list`/`ask` switch to the full view as soon as `CLAUDECODE !== "1"` (`reading.ts:21`). A session agent that runs `CLAUDECODE= fuse-brain ask <name>` therefore gets every client's lines. The boundary is an environment variable, not a guarantee.

**6. Enforced in code, but not as a ceiling.** `DAILY_CALLS = 150` (`learn-constants.ts:17`). Every runner is wrapped by `counted` (`keeper.ts:103`, `sleeper.ts:34`, `fill-run.ts:52`, `second-reading.ts:82`, `sleep.ts:79`) and every path checks `limitedUntil`. Past 150, `limitedUntil` allows **one call an hour** (`calls.ts:70`, intended per `learn-constants.ts:12`), so up to about 150 + 1/hour in a day. The check and the count are also not atomic across processes (keeper, sleeper, fill), so two processes at 149 make 151. It is a threshold, not a hard ceiling of 150.

**7. CONFIRMED.** Default is `join(home, "AI_Brain")` (`setup.ts:22,70`). Nothing is written without `--apply` (`:82`). No pointer means silence, and `note` is refused (`commands.ts:55-56`). A non-empty `AI_Brain` with no `data/brain.jsonl` or `history.bundle` is refused (`setup.ts:39-46,73`). It is accepted only with an explicit `--folder`.
Note: a `.DS_Store` left by Finder alone makes the folder "foreign", which gives a refusal. That is safe.

**8. CONFIRMED.** All three files are untracked, so `git diff fe9e979c` is empty for them; this was judged from the source diff.
- `journals-replaced.test.ts`: every case fails on the old code. The old `fromIndex` did not read `{neurons}` or `replaced.json`; it had `LIMIT = scoped` (200) and a fixed weight. Tests 1, 3, 4 and 5 would also fail on a version that read `neurons` but ignored `replaced.json`, so they are discriminating. Test 2 locks in defect 2(a).
- `edit-journal.test.ts`: fails on the old code (old limit 200, `edit.ts` diff: `line.source ? RULE_LIMITS.journal`). It does not cover the new `delete n.rewrite` (`edit.ts:67`).
- `journals-safety.test.ts`: fails on the old code through `:39` (`RULE_LIMITS.journal` did not exist), `:64-65` (old `findSecret` refused "pass model: opus" and "Dedup pass:") and `:123` (old `journalRelations` returned `{from,to}`). Most of the other cases (instructions, paths, links, two clients) cover behaviour already present at `fe9e979c`. They are coverage, not regression tests. No case covers the secret in the `id` (claim 1).

## Blocking defects for connection

None that blocks connecting it on the owner's machine. Defect 1 keeps a token in the private brain and its history but never sends it to a model or a session. Defects 2(a)/(b) need a malformed journal. Fix before release: 1 (secret in `id`/`file`), 2(a) (an id present in `replaced.json` should win over the index copy), and the "150 cap" wording.

## Overall

**REFUTED**: claims 1 and 2 are false as stated, 3 and 6 are too broad; 4, 5, 7 and 8 hold. Recommendation: safe to connect; fix 1 and 2(a) with one test each before the release.
