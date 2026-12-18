# Cleaner sub-agent: verified git / macOS / Claude Code behaviour (2026-12-18)

Author: cleaner-research. Read-only research. Git version used for empirical checks: 2.54.0 (Apple Git-157), in a throwaway bare-remote + clone repo in the session scratchpad (no project repo touched).
Official sources: git-scm.com docs (worktree, branch, merge, pull, fetch) and https://code.claude.com/docs/en/sub-agents.

## 1. git worktree

Source: https://git-scm.com/docs/git-worktree

- `remove`: "Only clean worktrees (no untracked files and no modification in tracked files) can be removed. Unclean worktrees or ones with submodules can be removed with `--force`. The main worktree cannot be removed."
- Locked: "To remove a locked worktree, specify `--force` twice."
- Empirical (git 2.54.0):
  - untracked file in the worktree: `fatal: '<path>' contains modified or untracked files, use --force to delete it`, rc=128 (the worktree stays).
  - locked worktree, `remove -f` once: refused, `use 'remove -f -f' to override or unlock first`.
  - So plain `git worktree remove <path>` (no `--force`) is the safe form: it refuses on dirty, untracked, locked. A refusal is a "ask the lead" case, never a reason to add `--force`.
  - Caveat (not verified): the doc says ignored files do not count as "untracked" for the cleanliness check only through git's own rules; we did not test ignored files.
- `prune`: "Remove worktree information in `$GIT_DIR/worktrees` for worktrees whose working trees are missing." `-n/--dry-run`: "do not remove anything; just report what it would remove". `--expire <time>` exists. It never deletes a working tree directory or a branch; it only removes admin entries whose directory is gone. Empirical: `git worktree prune -n` printed `Removing worktrees/w: gitdir file points to non-existent location` without removing; `prune -v` removed it.
- `list --porcelain` ("LIST OUTPUT FORMAT"): "Boolean attributes (like `bare` and `detached`) are listed as a label only... Some attributes (like `locked`) can be listed as a label only or with a value... The first attribute of a worktree is always `worktree`, an empty line indicates the end of the record." Fields seen: `worktree <path>`, `HEAD <sha>`, `branch refs/heads/<name>`, `detached`, `bare`, `locked [reason]`, `prunable <reason>` (e.g. `prunable gitdir file points to non-existent location`). Empirically confirmed `locked test` and `prunable gitdir file points to non-existent location` after `rm -rf` of a worktree directory.
  - Parse rule for the cleaner: records split by blank line; first record is the main worktree (never remove); skip any record with `locked`; a record with `prunable` is handled by `git worktree prune`, not `remove`.

## 2. git branch -d vs -D, merged check

Source: https://git-scm.com/docs/git-branch

- `-d`: "The branch must be fully merged in its upstream branch, or in `HEAD` if no upstream was set with `--track` or `--set-upstream-to`." `-D`: "Shortcut for `--delete` `--force`."
- `--merged <commit>`: "Only list branches whose tips are reachable from <commit> (`HEAD` if not specified)."
- Empirical, important trap (git 2.54.0):
  1. Upstream still present locally (stale `origin/feat/x` tracking ref, remote branch already merged and deleted but no fetch yet): `git branch -d feat/x` SUCCEEDED while local `main` did not contain it, with `warning: deleting branch 'feat/x' that has been merged to 'refs/remotes/origin/feat/x', but not yet merged to HEAD`. So `-d` checks the upstream, not HEAD, when an upstream is set. It only proves the branch is merged into its own remote-tracking branch, not into main.
  2. After `git fetch --prune` (remote branch deleted by `gh pr merge --delete-branch`): `git for-each-ref --format='%(refname:short) | %(upstream:track)' refs/heads` shows `feat/g | [gone]`. Now the upstream is gone, so `-d` falls back to HEAD: with local `main` behind, `git branch -d feat/g` fails: `error: the branch 'feat/g' is not fully merged`. After `git merge --ff-only origin/main` on main, `git branch -d feat/g` succeeds (`Deleted branch feat/g`).
  3. `git branch --merged origin/main` listed `feat/g` (a GitHub-style `--no-ff` merge commit keeps the branch tip reachable from main), so it is a reliable list of merged branches; it also listed unrelated `tmp/z` (a branch with no own commits, trivially reachable) and `main` itself.
- Recommended order for the cleaner: `git fetch --prune` (source: https://git-scm.com/docs/git-fetch, `-p/--prune`: "Before fetching, remove any remote-tracking references that no longer exist on the remote") -> fast-forward main -> then list candidates with `git branch --merged origin/main` (exclude `main` and the checked-out branch) -> delete each with `-d` only (never `-D`). A branch whose upstream is `[gone]` but NOT in `--merged origin/main` is unmerged (or squash-merged elsewhere): report it, never delete.
- Squash-merged branches would not appear in `--merged` (not tested; this repo's rule is merge, never squash, so n/a).
- `git branch -d` also refuses a branch checked out in any worktree (standard git behaviour; not re-tested here). Remove the worktree first.
- The current harness blocks `git branch -D` in a Bash call ("Destructive git command"), which agrees with using only `-d`.

## 3. Switch to main and sync

Sources: https://git-scm.com/docs/git-merge, https://git-scm.com/docs/git-pull

- merge `--ff-only`: "resolve the merge as a fast-forward when possible. When not possible, refuse to merge and exit with a non-zero status."
- pull `--ff-only`: "Only update to the new history if there is no divergent local history. This is the default when no method for reconciling divergent histories is provided." and "`git pull --ff-only` will only do 'fast-forward' updates: it fails if your local branch has diverged from the remote branch."
- Empirical, local main with 1 extra commit and origin/main with 1 other commit: `git merge --ff-only origin/main` -> `fatal: Not possible to fast-forward, aborting.` rc=128; `git pull --ff-only` -> same fatal. `git status -sb` -> `## main...origin/main [ahead 1, behind 1]`. Nothing is modified on failure.
- Recommended: `git fetch --prune origin` then `git switch main` then `git merge --ff-only origin/main` (explicit, no hidden fetch/config dependence; `pull.rebase`/`pull.ff` user config cannot change the result, whereas a bare `git pull` can). On non-zero exit: STOP and report `ahead/behind`; never reset, rebase or force. `git switch main` itself refuses when tracked changes would be overwritten (standard; not re-tested), so check `git status --porcelain` first and report if dirty.
- Caveat: `git switch main` fails if `main` is checked out in another worktree; the cleaner should handle that after the worktree removal step, or report.

## 4. macOS: mv to ~/.Trash

Official macOS documentation was not fetched for this section (no official source found in the time box); everything below is empirical on this Mac or flagged.

- `~/.Trash` exists, mode `drwx------`, readable by the sub-agent's Bash here (`ls ~/.Trash` works). It lives on the same volume as `/private/tmp` (`/System/Volumes/Data`), so `mv` is an atomic rename, not copy+delete.
- Name collisions (scratch test, BSD `mv`): `mv t1/f t2/f` silently OVERWRITES the existing file (`t2/f` became `one`). `mv -n` does not overwrite and exits without error but leaves the source in place (verified: target stayed `four`, source `f2` stayed). Moving a directory onto an existing EMPTY directory of the same name replaced it (rename semantics); a non-empty target case was not tested.
- Rule for the cleaner: never `mv` to a bare name in `~/.Trash`; use a unique destination such as `~/.Trash/<basename>-<YYYYmmdd-HHMMSS>-<pid>` and check `[ ! -e dest ]` first, then verify with `ls -ld dest` and that the source no longer exists. Finder's "Put Back" metadata is NOT recorded by a shell `mv` (not verified in docs; known behaviour, flag as not verified).
- Dot-folders in Finder's Trash: not verified. Anything moved by `mv` is listed by `ls -a ~/.Trash`; whether Finder displays a dot-folder is not checked. The report should list the exact Trash paths so nothing depends on Finder.
- Can a sub-agent rely on it? Only partially: on this machine yes (read verified; one write via `mv` was not performed by this agent to avoid creating residue in the owner's Trash). macOS privacy protection (TCC) on `~/.Trash` for a given parent process was not verified; if `mv` returns `Operation not permitted`, the cleaner must stop and report, never fall back to `rm`.

## 5. Claude Code sub-agents

Source: https://code.claude.com/docs/en/sub-agents (read 2026-12-18; the last 13,698 characters of the page were not read).

- Nesting: "By default, a subagent can spawn subagents of its own, up to three layers below the main conversation. At the depth limit, Claude Code withholds the `Agent` tool from every subagent except a fork..." Setting `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` changes it; "Set `1` to turn nesting off." "If you omit `Agent` from the `tools` list entirely, the agent can't spawn any subagents with the Agent tool." A cleaner does not need `Agent`: leave it out of `tools:`.
- `model` frontmatter: "`model` | No | Model to use: `sonnet`, `opus`, `haiku`, `fable`, a full model ID such as `claude-opus-5-5`, or `inherit`." The doc's own example (data-scientist) uses `model: sonnet`. Resolution order when several set a model: 1. per-invocation `model` parameter on the Agent call, 2. `model` in the definition, 3. `CLAUDE_CODE_SUBAGENT_MODEL`, 4. the main conversation's (or spawning subagent's) model. So the lead's per-call `model: "sonnet"` wins over the file; frontmatter `model: sonnet` is enough otherwise.
- Background sub-agents (the default): "Subagents inherit the built-in tools and MCP tools available in the main conversation, narrowed by two filters... The second reduces the built-in tool set for subagents that run in the background, which is the default." Kept set quoted by the doc: `Read, Grep, Glob, LSP, Bash, PowerShell, Edit, Write, NotebookEdit, WebFetch, WebSearch, TodoWrite, Skill, ToolSearch, EnterWorktree, ExitWorktree, Monitor, TaskStop, SendMessage, Artifact, ListPlugins, ListSkills, SearchPlugins, SearchSkills, REPL`, plus every MCP tool, plus `SubagentHandback` if used. "Don't rely on other built-in tools in a background subagent: Claude Code removes most of them, whether inherited or listed in the `tools` field." `AskUserQuestion` is removed from every sub-agent: a cleaner cannot ask the owner; it must put its question in its report/message to the lead.
- Permission prompts: "Background subagents surface every permission prompt in your main session." So a cleaner command that the permission layer or a hook gates surfaces in the main session.
- SendMessage: the doc states `SendMessage` is in the background kept set. Its quoted role is resuming agents ("Claude uses the `SendMessage` tool with the agent's ID or name as the `to` field to resume it"; "A subagent that has the `SendMessage` tool can send that message too"). The doc text read does NOT state that a background sub-agent messages its parent with it, nor describe the `main` address. That `main` is addressable comes from this session's own SendMessage tool description (not the doc). "A background subagent's results reach Claude as a completion notification in a later turn." Final report channel: `SubagentHandback` per this session's system reminder.
- Does not apply to a cleaner: forks ("A fork can't spawn further forks"), `isolation: "worktree"`.

## Safe command sequence proposal (for cleaner-design)

1. `git worktree list --porcelain`; classify records; main worktree and locked ones are never touched.
2. `git status --porcelain` in the main checkout: dirty -> stop and ask.
3. `git fetch --prune origin`.
4. For each linked worktree whose branch is in `git branch --merged origin/main`: `git worktree remove <path>` (no `--force`); refusal -> list it as "needs owner", continue.
5. `git worktree prune -n` then `git worktree prune` (admin entries only).
6. `git switch main` then `git merge --ff-only origin/main`; non-zero -> stop, report `git status -sb`, never reset.
7. For each branch in `git branch --merged origin/main` except `main` and the current one: `git branch -d <b>`; `[gone]` but not merged -> report, keep.
8. Residue: `mv` listed paths to `~/.Trash/<name>-<timestamp>-<pid>` after `[ ! -e ]` check; prove with `ls -ld`.
9. Report `git worktree list`, `git status -sb`, the Trash paths, and what was kept and why.

## Not verified

- macOS official documentation on Trash semantics, Finder visibility of dot-folders, TCC on `~/.Trash`, "Put Back".
- Ignored-file behaviour in `worktree remove`, non-empty directory collision with `mv`, `git branch -d` on a branch checked out in a worktree, `git switch main` when main is checked out elsewhere (all standard but not re-run).
- Last 13,698 characters of the sub-agents page.
- Squash-merge case.

## Residue

Throwaway test repos in the session scratchpad: `/private/tmp/claude-501/s/659882058226/scratchpad/cr` (subfolders `remote.git`, `work`, `other`, `wt-p`, `t1`, `t2`, `gone`). Kept until the owner validates; to be moved to `~/.Trash` then. Nothing in `~/.Trash`, `~/.claude` or any project repo was written.

## Suggestions

- Suggestion: cleaner lists candidates with `git branch --merged origin/main` after `fetch --prune` and uses `-d` only -> gain: avoids the stale-upstream trap where `-d` succeeds on a branch main does not contain.
- Suggestion: Trash destination with timestamp+pid and `[ ! -e ]` guard -> gain: `mv` overwrites silently on name collision, so the guard prevents losing earlier trashed residue.
- Suggestion: omit `Agent` and `AskUserQuestion` from the cleaner's `tools:` and have it return questions in its report -> gain: no nesting, and no dead tool call on a tool background agents cannot use.
