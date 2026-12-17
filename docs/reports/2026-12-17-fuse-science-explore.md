# fuse-science: what a new plugin must touch (exploration, read-only)

Date 2026-12-17. Evidence: commits `13e67b7a` (fuse-devops, no hooks) and `57ebd011` + `8afafc14` (fuse-marketing), the release bump `5e441874`, and the check scripts read in full. Marketplace is at 1.40.18, README badges say 29 plugins / 43 agents / 256 skills (README.md:3).

## 1. Checklist (files to create or edit)

Paths relative to the repo root. `S` = skill count, `A` = agent count.

| # | File | Create/Edit | What | Evidence |
|---|------|-------------|------|----------|
| 1 | `plugins/science-expert/.claude-plugin/plugin.json` | create | Keys: `name` (`fuse-science`), `version` `1.0.0`, `description`, `author{name,email,url}`, `homepage`, `repository`, `license` MIT, `keywords[]`. No `hooks`/`skills` key. | `13e67b7a` (devops 1.0.0), `57ebd011` (marketing 1.0.0); shape in `plugins/devops-expert/.claude-plugin/plugin.json`; rule in `.claude/skills/project-claude-plugins/references/conventions.md:35` |
| 2 | `plugins/science-expert/agents/math-physics-expert.md` | create | Frontmatter `name, description ("Use when: ... Do not use for: ..."), model, effort, color, tools, skills:` (list of the science-* skill names, plus `fuse-ai-pilot:fuse-browser-usage` as devops does). Body starts with `<role>`. | `plugins/devops-expert/agents/devops-expert.md:1-12`; `conventions.md:27-29` |
| 3 | `plugins/science-expert/skills/science-*/SKILL.md` (~10) | create | Frontmatter `name` (= folder), `description` starting "Use when", then `versions`, `user-invocable`, `references`, `related-skills`. Model `plugins/go-expert/skills/go-core-idioms/SKILL.md`; devops sample `plugins/devops-expert/skills/devops-ansible/SKILL.md:1-20`. | `conventions.md:15` |
| 4 | `plugins/science-expert/skills/science-*/references/*.md` and `references/templates/*` | create | Detail and templates. A frontmatter in a reference is optional but must parse if the file opens with a key. | `scripts/check/lib/check-plugin.ts:14-33` |
| 5 | `plugins/science-expert/README.md` | create | Plugin README (devops 66 lines, marketing 103). | `13e67b7a`, `57ebd011` |
| 6 | `.claude-plugin/marketplace.json` | edit | Append an entry to `plugins[]`: `name fuse-science`, `source ./plugins/science-expert`, `description`, `version 1.0.0` (same as plugin.json), `author{name,url}`, `homepage`, `repository`, `license`, `keywords`, `category` (devops `development`, marketing `productivity`), `"strict": true`. 27 entries now in `plugins[]` plus 2 in `core[]`. | `13e67b7a` (+27 lines), `57ebd011` (+27 lines); `conventions.md:36` |
| 7 | `docs/plugins/science.md` | create | Plugin page: agent table, safety/proof protocol, skill table (devops page 70 lines, marketing 86). | `13e67b7a`, `57ebd011` |
| 8 | `README.md` (root) | edit | (a) Badge line 3: plugins 29->30, agents 43->44, skills 256->256+S; (b) line 21 "N skills" sentence; (c) the `/plugin install ...` line (add `fuse-science` before `fuse-statusline`); (d) a row in the plugin table, or a new section like "Infrastructure & Operations" which devops got. Version badge is bumped by the commit agent. | `13e67b7a` (README +12/-8: badges 27->28, 41->42, 218->236, install line, new section); `8afafc14` (marketing: 28->29, 42->43, 241->256, install line, table row) |
| 9 | `docs/README.md` | edit | Lines 9 and 11 counters (`43 specialized agents`, `256 specialized skills`) and a new `- [science](plugins/science.md) - ...` line in the Plugins list. | `13e67b7a`, `8afafc14`; current lines `docs/README.md:9,11` |
| 10 | `docs/workflow/agents.md` | edit | Line 3 counter (`43 specialized agents`) and a row `math-physics-expert | fuse-science | ...` in the domain table. | `13e67b7a`, `8afafc14` (+1 row each); `docs/workflow/agents.md:3` |
| 11 | `docs/workflow/skills.md` | edit | Line 3 counter (`256 specialized skills`) and a `## fuse-science (N skills)` section with a table. | `13e67b7a` (+25), `8afafc14` (+24); `docs/workflow/skills.md:3` |
| 12 | `plugins/claude-rules/rules/01-project-detection.md` | edit, optional | Devops got a row plus a Priority-line tier because it is detected by repo files. Marketing got NO row (`57ebd011`, `8afafc14` do not touch it), because it is on demand. For a purely on-demand science agent, follow the marketing precedent: no row. A row only if there is a file indicator (for example `*.ipynb`, `pyproject.toml` + numerics), which would conflict with future python/data routing. If a row is added, the Priority line must also gain the tier. | `13e67b7a` (rule diff: +1 row, Priority line); `57ebd011`/`8afafc14` (absent) |
| 13 | `docs/reference/mcp-servers.md` | edit, only if the agent needs a new MCP | Marketing added a paragraph because it relies on treg. Not needed if science uses only context7/exa/sequential-thinking/fuse-browser. | `8afafc14` (+2 lines) |
| 14 | `docs/roadmap.md` | edit | One outcome line under Done/In progress, PRD link. Roadmap is imported by CLAUDE.md. The skill-creator updates it before the PR. | `docs/roadmap.md`; `8afafc14` (roadmap +15/-6); CLAUDE.md decision `per-project-roadmap-project-skill` |
| 15 | `.claude/skills/project-claude-plugins/` (`SKILL.md`, `references/architecture.md`) | edit, once per mandate | Updated from the mandate's diff at the commit cycle by `skill-creator` (decision `per-project-roadmap-project-skill`); it holds no plugin count or list I could find (grep for counts returned nothing), so the update is content-only. `architecture.md:23` documents the folder/plugin name mapping (`go-expert` is `fuse-go`): add `science-expert` is `fuse-science` only if that table lists plugins. | `.claude/skills/project-claude-plugins/references/architecture.md:23`; last touched by bump commits `f3a87cf7`, `0ba0649b` |
| 16 | `CHANGELOG.md` | edit | New `## [x.y.z] - DD-MM-YYYY` block with `Bumped:` / `new: fuse-science 1.0.0` / `Verified:` / `Not verified:`. Written at release by the commit agent, not by hand (`conventions.md:38`). | `5e441874`; marketing line `CHANGELOG.md:46` ("new: fuse-marketing 1.0.0") |
| 17 | `README.md` version badge + `.claude-plugin/marketplace.json` `metadata.version` | edit at release only | Suite version bump (1.40.18 -> next). Commit-agent job: `5e441874` touched exactly marketplace.json, CHANGELOG.md, README.md. | `5e441874` |
| 18 | `docs/decisions/index.json` + `docs/decisions/2026-12-17-fuse-science-build.txt` | edit/create (already in worktree) | Journal entry; `git status` shows index.json modified and two new `.txt` untracked. Check: `bun scripts/check/decisions.ts`. | git status; `scripts/check/decisions.ts` |

Things NOT needed (verified):

- No hooks: devops ships without `hooks/hooks.json` (decision `plugin-fuse-devops-ships-without`; marketing has none either, `ls plugins/marketing-expert` = README.md agents skills). `scanPlugins` just reads `plugins/*/hooks/hooks.json` if present (`scripts/src/services/plugin-scanner.ts:22-31`) and `hooks-discovery.ts:18` likewise, so a plugin with no hooks file is ignored without registration.
- No installer list: `setup.sh` and `setup.ps1` contain no `fuse-*` plugin names (grep returned nothing); install is by the `/plugin install ...` line in README only. No `hooks-loader.ts` or settings registration of plugin names (grep of `scripts/hooks-loader.ts` shows only paths).
- No test enumerates plugins: `scripts/check/__tests__/skills.test.ts` builds a demo tree; `listPlugins` finds plugins by the presence of `.claude-plugin/plugin.json` (`scripts/check/lib/plugin-files.ts:15-20`). No CI workflow exists (`.github` absent).
- No `skills:` list in marketplace.json (`conventions.md:18`).
- The Codex, Kimi and Cursor ports are separate repos/sessions (decisions `fuse-devops-ported-codex-kimi`, `port-docs`); not part of this repo's checklist.
- `.claude/apex/prd/<task>-prd.json` is the PRD for a 2+ agent mandate (decision `prd-lead-workflow`); lead-written, not a repo-gate file.

Suggested order (mirrors devops): files 1-5 and 7, then 6, then 8-11, 12-14 as decided, then the commit agent does 16-17.

## 2. What each check script enforces

Run from the repo root. All read-only.

`bun scripts/check/skills.ts [plugin]` (`scripts/check/skills.ts`, `lib/check-plugin.ts`, `lib/markdown.ts`):

- Scans every `*.md` of the plugin, except `node_modules` and `_archive`.
- Frontmatter, for `SKILL.md` and `agents/*.md` only: block present and closed (`^---` ... `---`), parses as a YAML mapping (`Bun.YAML.parse`), and `name` and `description` non-empty. Nothing else is required: no name-equals-folder test, no `model`/`tools` field test, no description length or "Use when" test (those are convention only).
- A `references/*.md` file may have no frontmatter; if it opens with `key:` it must parse.
- `references:` frontmatter entries (comma string or YAML list) must exist on disk, resolved from the file's folder, with exact case (`existsExactly`, macOS vs Linux).
- Relative Markdown links `](path)` and link definitions must exist; `http:`, `#`, `/`-absolute are ignored.
- Counts emphasis capitals outside code, informational only (does not fail).
- Exit 0 / 1 defect / 2 bad argument. No line or size limit is enforced by this script.

`bun scripts/check/packages.ts [plugin]` (`packages.ts`, `lib/package-mentions.ts`, `lib/registry.ts`):

- npm only. It reads code fragments in Markdown for `npm|pnpm|yarn|bun install/add`, `npx|bunx|pnpm dlx|npm exec`, `npm create|npm init` (`COMMAND`, `package-mentions.ts:11`), MCP `command: "npx"|"bunx", args:[...]` (`SERVER_COMMAND`, line 15) and `package.json` `dependencies` maps (`DEPENDENCIES`, line 16), then GETs `registry.npmjs.org/<pkg>/latest` (`registry.ts:28`).
- Exit 1 if a named package is missing; exit 2 if the network lookup fails (unchecked). Placeholders (`your-package`, `@myorg/ui`, `foo`) and path/URL/workspace specs are ignored (`package-spec.ts:7-12`).
- Answer to the question: yes, npm only. PyPI is not checked. `pip install numpy`, `uv add scipy`, `python -m ...` are not matched, so Python package names in skills are not verified by any script.

`bun scripts/check/snippets.ts [plugin[:skill]]` (`snippets.ts`, `lib/snippet-blocks.ts:8`):

- Compiles fenced `ts`, `typescript`, `tsx`, `js`, `javascript`, `jsx` blocks only, against installed npm packages (installed in `~/.cache/claude-plugins-check`, `bun install --ignore-scripts`). A block starting with `// fragment` is skipped; a first line `// path/file.ts` names a project file.
- Not covered (stated in the header, `snippets.ts:34-37`): other languages (sh, json, yaml, php, swift...), so Python blocks are not compiled or syntax-checked by any script here.
- Exit 1 wrong example, 2 not judged (package not checkable, unparsable block). Any TS/JS snippet in a science skill (for example Math.js, Decimal.js for accounting) must compile or be marked `// fragment`.

`bun scripts/check/private.ts` (`private.ts`, `lib/identity.ts`, `lib/private-scan.ts`):

- Scans tracked, untracked and staged text for the git name/email/account/home folder (read at run time), `/Users/<name>/`, `/home/<name>/` and `C:\Users\<name>\` paths (example names like `alice`, `user`, `runner` allowed, `private-scan.ts:9-11`), and token patterns from `plugins/security-expert/skills/security-scan/references/secrets-patterns.md`. The company words from marketplace.json owner are allowed. Reports `file:line` and the kind only.
- Matters for science: test vectors, example keys and hashes in crypto skills can match the secret patterns; check them and use obviously fake or documented vectors. Public repo rule in `conventions.md:5`: examples invented, no real account.

`bun scripts/check/decisions.ts` (wrapper of `plugins/ai-pilot/scripts/decisions/check.ts`): validates `docs/decisions/index.json` and the per-decision `.txt` files. The lead already changed index.json; run it before the commit.

Other gates: `bash scripts/validate-agents.sh` (agent coherence, loops `plugins/*/agents/*.md`, frontmatter structure; I read only the first 40 lines), `bun test` in `scripts` and the root (suite 658 pass per `5e441874`), and the hook gates at write time (`FUSE_SOLID_MAX_LINES` only; the file-size ceiling applies to code files, not Markdown, per `conventions.md:8`). Per decision `publication-without-complete-test-real`, no push/release without a complete real-conditions run (a real Claude Code run loading the plugin).

## 3. Python / uv in the repo

- No tracked Python file anywhere: `git ls-files` for `*.py`, `pyproject*`, `uv.lock`, `requirements*.txt` returns 0 outside skill text; `find` for `*.py` outside `node_modules` returns nothing.
- `pyrightconfig.json` at the root exists (pythonVersion 3.11, basic) with `extraPaths` `plugins/_shared/scripts`, `plugins/security-expert/scripts`, `plugins/shadcn-expert/scripts`. None of these three folders holds a `.py` file now (the find shows none), so it is a leftover config.
- Python appears only as fenced code in Markdown (`plugins/prompt-engineer/skills/agent-design/references/patterns.md`, `guardrails/references/*.md`, hermes templates), which no script checks.
- No `uv run|pip|venv|add|sync` usage in `scripts/`, `src/`, `test/`, setup scripts or plugin hooks (grep empty). The toolchain is Bun/TypeScript end to end (`scripts/package.json`, `bun test`).
- Consequence: executed-proof for science skills ("prove each algorithm by executed code", decision `science-agent-may-invent-must-prove`) has no existing Python harness in the repo. A new plugin script would go under `scripts/<category>/` or the plugin's own folder per rule 08 "Reusable Scripts", and nothing in the CI-less gate set would run it.

## 4. Gaps and risks

1. Marketing set the precedent that README/docs counters are updated in a follow-up docs commit (`8afafc14`, 2 days after `57ebd011`, which touched only the plugin, the marketplace entry and `docs/plugins/marketing.md`). Devops did it in one commit. Do it in one commit: counters drift otherwise.
2. Counters are hand-edited in 6 places (README badge, README line 21, docs/README.md x2, agents.md:3, skills.md:3) and nothing checks them; the skill count must be re-measured (`find plugins/*/skills -name SKILL.md | wc -l`) before editing rather than assuming 256+S (devops commit moved 218 -> 236 for 18 skills; marketing 241 -> 256 for 15).
3. `01-project-detection.md`: decide route. Without a row the agent is reachable only by name or by description matching (marketing precedent). A routing row based on file indicators would have to rank below frameworks/languages and may collide with python or notebooks projects.
4. Python snippets are unverified by tooling (see section 3): either mark science code blocks carefully and run them in the proof step, or write TypeScript examples that `snippets.ts` compiles. If a skill names npm packages (mathjs, decimal.js), `packages.ts` checks them; PyPI packages (numpy, scipy, sympy, pandas) are checked by nothing.
5. `docs/reference/creating-skills-agents.md:36,80,117` and the `skill-creator` `references/registration.md` still ask for a `skills` list in marketplace.json; no entry has one (`pitfalls.md:41`). Do not add it.
6. `scripts/validate-agents.sh` was only partly read; I did not run it (read-only mandate) so its exact constraints on agent frontmatter are not verified.
7. I ran none of the checks (read-only mandate and no plugin exists yet); the constraints above come from reading the scripts, not from a run.

Suggestion: add a `scripts/check/counts.ts` that recomputes plugins/agents/skills and compares them with the README badge and the three docs counters -> gain: removes the 6 hand-edited counters and the two-commit drift seen in `13e67b7a` vs `57ebd011`/`8afafc14`. Not grounded further; not built.

## Verification

- Commits read: `13e67b7a`, `57ebd011`, `8afafc14`, `5e441874`, `0ba0649b` via `git show --stat`/`git show`.
- Scripts read in full: `scripts/check/skills.ts`, `packages.ts`, `snippets.ts`, `private.ts`, `decisions.ts`, `lib/check-plugin.ts`, `lib/plugin-files.ts`, `lib/package-spec.ts`, `lib/package-mentions.ts`, `lib/registry.ts`, `lib/snippet-blocks.ts`, `lib/identity.ts`, `lib/private-scan.ts`, parts of `lib/markdown.ts`.
- Greps for plugin names in `setup.sh`, `setup.ps1`, `scripts/`, `src/`, `test/`: no hits for devops/hermes/motion names.
- Not verified: `validate-agents.sh` full behaviour, the `decisions/check.ts` rules, any check run result.
