# Data-scientist agent in fuse-science: exploration (read-only)

Date: 2026-12-17. Repo state: main, fuse-science 1.0.0, suite 1.40.19. Counters verified on disk: 44 agent files (`ls plugins/*/agents/*.md`), 267 `SKILL.md`, 29 `plugin.json` (README badge says plugins-30: one more than the manifests, not caused by science; not investigated).

## 1. What the sibling agent copies vs references

Source: `plugins/science-expert/agents/math-physics-expert.md` (139 lines).

| Element | Sibling `data-scientist` |
|---|---|
| Frontmatter keys | Copy the shape: `name`, `description` (Use when / Do not use for), `model: sonnet`, `effort: medium`, `color` (math uses cyan; pick another), `tools` (same MCP set, plus Agent, Skill, SendMessage), `skills:` |
| `skills:` list | Own list: reused science-* skills + new data skills + `fuse-typescript:ts-runtime-bun`, `fuse-solid:solid-python`, `fuse-ai-pilot:fuse-browser-usage` (same three externals) |
| Runtime order (Bun+TS, then python3 stdlib, then uv optional, never installed, `not verified — needs uv for <lib>`) | Reference, do not restate in full. Owner source: `science-compute-verify/references/runtime-detection.md`. The agent file in math repeats it inline (lines 58-66); the sibling should keep a 3-line pointer. Decision `fuse-science-runtime-bun-first` is binding |
| Proof line `<label> = <value> — <runtime>@<version> — <command> — <source> — <date>` | Reference only: `science-compute-verify/references/provenance-format.md`. Do not copy the format |
| Boundary table | Own table (different owners), but reuse rows by link. Math's table already names `marketing-measurement`, `devops-observability`, `security-expert`, `tdd`. The data scientist needs rows for: `math-physics-expert` (derivations, solvers, numerics, signals), `marketing-measurement` (attribution, ad tests), `devops-observability` (Prometheus/alerts), `security-expert` (log forensics, audits), language experts (production code), `design-expert` (UI dashboards) |
| Workflow block (explore-codebase + research-expert in parallel, then context7 direct, sniper last) | Copy as is (it is the repo convention; `validate-agents.sh` greps for workflow/protocol/process) |
| Sections `## Forbidden` | Mandatory copy of the heading (validate-agents warns without it); content own |
| Output Format keys (status, spec, algorithm, reference, proof, benchmark, handoff, labels, sources_verified, not_verified) | Copy the skeleton, adapt: dataset provenance, split, baseline, metric, leakage check, uncertainty |
| AUP line, SOLID pointer, "No number from memory", Docs > memory chain | Copy (short) |
| Labels | New honesty labels needed, e.g. "exploratory, not confirmatory", "baseline not beaten" |
| Invention rule, Accounting rule | Do not copy (math-specific) |

## 2. Skill reuse and gaps

All 11 science skills: 133-151 lines each, with `references/` and some `references/templates/`. `science-compute-verify` and `science-differential-testing` have no `user-invocable` field (default true); the other nine set `user-invocable: true`. The 11 are listed in this order in the math agent.

Reuse as is (load by name from the new agent's `skills:` list, no copy):

| Skill | Why |
|---|---|
| `science-statistics-forecasting` | Already the base: inference, regression, resampling, Bayesian, time series, rolling-origin backtests, `forecast-evaluation.md` has a leakage checklist and naive/seasonal-naive baselines, templates `forecast-backtest.md`, `resample-inference.md`, `stdlib-inference.md`. Its SKILL.md line 39 says "written to be loaded by a later data-scientist agent" and its description says ML pipelines are for "the later data-scientist agent"; `references/forecast-evaluation.md:43` points the same way. These forward references must be turned into real links, not duplicated |
| `science-compute-verify` | Runtime detection, exact arithmetic, provenance line |
| `science-differential-testing` | Property/metamorphic tests, benchmarks (proof that a pipeline matches a reference) |
| `science-numerics` | Conditioning, tolerances, least squares, sparse |
| `science-signals-sensors` | Sampling, spectra, filters, Kalman (innovation gating at `kalman.md:43` is outlier handling for state-space only) |
| `science-optimization-solvers` | Hyperparameter-free fitting, assignment, scheduling when a model needs a solver |
| `science-algorithm-design` | Complexity of a clustering or nearest-neighbour method |
| `science-security-math` | Entropy and randomness quality (seeding, reproducibility) only if relevant |
| `science-units-geodesy` | Units and time scales of a dataset (time zones, timestamps) |
| `science-accounting`, `science-physics-simulation` | Unlikely; do not list in the data scientist `skills:` |

Grep over the plugin for anomaly, outlier, cluster, classification, train/test, leakage, baseline, csv, chart, plot, dataframe: only hits are time-series leakage and baselines (forecast-evaluation, time-series), spectral leakage (a different concept), regression diagnostics, one outlier line in `inference.md:30`. No file covers the gaps below. Repo-wide, no skill covers anomaly detection, clustering or classification either (only shadcn `chart.md` for UI charts, `prompt-library/templates/agents/data-analyst.md` as a prompt template, devops Grafana/Loki in `devops-observability`).

Gaps (new skills, suggested split, final set is the lead's):

| Gap | Proposed skill | Notes |
|---|---|---|
| Data loading and cleaning (CSV, JSON, JSONL, logs, encodings, dates, missing values, duplicates, schema checks, provenance of the dataset: file hash, row count) | `data-wrangling` | Bun (`Bun.file`, `Bun.CSV`-style parsing needs checking) and Python `csv`/`json`/`datetime`; never pandas without uv |
| Exploratory analysis (profiling, distributions, correlations with caveats, summary tables, what the data cannot say) | `data-exploration` | Stats primitives stay in `science-statistics-forecasting`; link them |
| Anomaly detection on logs and time series (robust z/MAD, IQR, seasonal residuals, change points, EWMA/CUSUM, log-template rates) with false-positive rate stated, backtest on labelled or injected anomalies | `data-anomaly-detection` | Must evaluate against injected anomalies (the repo's proof model) |
| Clustering, classification, simple ML with honest evaluation (stratified/time split, leakage checklist, baselines such as majority class and logistic regression, calibration, confidence intervals on metrics, no tuning on test) | `data-ml-evaluation` | Pure-TS or stdlib implementations (k-means, k-NN, naive Bayes, logistic regression, decision stump/tree) proven against a reference; heavy models (scikit-learn, XGBoost) = uv tier only |
| Reporting, charts, dashboards | `data-reporting` | Output = Markdown tables, SVG/HTML chart written by script; UI dashboards in an app go to `design-expert`; Grafana/Prometheus to `devops-observability`. A chart claim needs the data behind it |

Five new skills, one agent: 44 to 45 agents, 267 to 272 skills (if the lead keeps five).

## 3. Overlaps elsewhere

| Where | What exists | Rule for the data scientist |
|---|---|---|
| `fuse-marketing:marketing-measurement` (`plugins/marketing-expert/skills/marketing-measurement`, refs attribution, incrementality, test-statistics, report templates) | Attribution, lift, A/B reading, ROAS, weekly/monthly reports | Delegate attribution and ad-test reading; the existing `science-statistics-forecasting` description already says "Not for ad-test and attribution reading (marketing-measurement)". Math agent boundary table already has this row. The marketing agent routes measurement to its own skill (`marketing-expert/agents`, line 50), no mention of science today |
| `fuse-security:security-expert` (skills agentic-security, auth-audit, cve-research, dependency-audit, security-headers, security-scan) | Audits, scanning | No log-analysis skill exists there. The data scientist may do statistics on logs; forensic or incident conclusions go to the security agent. State "anomaly score is not a security verdict" |
| `fuse-devops:devops-observability` | Prometheus, PromQL, Alertmanager, Grafana, Loki, retention, alert thresholds | Delegate metrics pipelines and alert rules; the data scientist can analyse an exported series offline. Math agent already lists this row |
| Dataviz | None as a skill. `nextjs-shadcn/references/chart.md` (UI charts), `design-expert` for dashboards | Report tables/SVG only; UI = design-expert |
| `prompt-engineer` library `data-analyst.md` | Prompt template, not an agent | No overlap in behaviour |
| Math agent | statistics, forecasting, signals, optimization | The new agent must say who owns what: derivations, estimators, solvers, filters stay with `math-physics-expert`; data handling, exploration, ML evaluation go to `data-scientist`; the lead dispatches both and they never both own the same file |

## 4. Precedent: two agents in one plugin (motion-expert)

- Files: `plugins/motion-expert/agents/motion-expert.md` and `motion-critic.md`; `plugin.json` has no `agents` field (auto-discovery by folder, same for science-expert). Marketplace entry is per plugin (`.claude-plugin/marketplace.json`, fuse-science at line 506), no per-agent entry, so marketplace.json needs no agent edit (version bump and description at most).
- Docs: `plugins/motion-expert/README.md` has one table with both agents; `docs/plugins/motion.md` has `## Agents (2)` with a row per agent; `docs/workflow/agents.md` has one row per agent (motion-expert and motion-critic at lines 39-40, math-physics-expert line 43), all in the "Framework Experts" table.
- Boundary wording between the pair: the first agent names the second in its description ("judging a film (use motion-critic)") and in a "never judge your own" sentence. The data scientist should do the same pair-wise with math-physics-expert, in both agent files (a two-way edit: the math agent file also needs a row for data-scientist in its boundary table and description "Do not use for"; same plugin, same owner).

## 5. Files that must change to add 1 agent + N skills (N = 5 assumed)

Current science doc state: README/docs say "Agent (1)" and "Skills (11)". Counters: 44 agents, 267 skills.

| # | File | Change |
|---|---|---|
| 1 | `plugins/science-expert/agents/data-scientist.md` | New |
| 2 | `plugins/science-expert/skills/data-*/SKILL.md` + `references/` + `references/templates/` | New (N skills) |
| 3 | `plugins/science-expert/agents/math-physics-expert.md` | Boundary row + "Do not use for" mention of data-scientist (analysis/ML moves out); keep `skills:` unchanged |
| 4 | `plugins/science-expert/skills/science-statistics-forecasting/SKILL.md` (lines 3 and 39) and `references/forecast-evaluation.md:43` | Replace "later data-scientist agent" with the real name/link |
| 5 | `plugins/science-expert/.claude-plugin/plugin.json` | Version 1.0.0 to 1.1.0 (new capability), description and keywords (data, machine-learning, anomaly-detection) |
| 6 | `.claude-plugin/marketplace.json` (fuse-science entry, line 506) | Mirror version, description and keywords with plugin.json (the release mirrors it; metadata.version is bumped by the release) |
| 7 | `plugins/science-expert/README.md` | `## Agent` table second row, `## Skills (11)` to (11+N), `Out of Scope` data lines |
| 8 | `docs/plugins/science.md` | `## Agent (1)` to `## Agents (2)`, second row, `## Skills (11)` to (11+N) with N rows, boundary lines |
| 9 | `docs/workflow/agents.md` | Line 3 "44 specialized agents" to 45; new row `data-scientist | fuse-science | ...` after line 43 |
| 10 | `docs/workflow/skills.md` | Line 3 "267" to 267+N; line 374 `## fuse-science (11 skills)` to 11+N and N table rows (after line 388) |
| 11 | `docs/README.md` | Line 9 "44 specialized agents" to 45; line 11 "267 specialized skills" to 267+N; line 35 science description (add data) |
| 12 | `README.md` | Line 3 badges `agents-44` to 45, `skills-267` to 267+N; line 21 "267 skills" to 267+N; line 98 fuse-science row description; plugins badge unchanged (plugin count same) |
| 13 | `docs/workflow/commands.md` line 82 | "175 of 267 (147 with `user-invocable: true`, 28 without the field...)" must be recomputed: the current sentence matches the sniper "known issue" noted earlier for this file. Count only skills with the field true or absent; every new skill with `user-invocable: true` adds N to both 175 and 267 and to the 147 |
| 14 | `docs/roadmap.md` | Move "Data-scientist agent in fuse-science" (line 44) from Next to Done at the commit cycle (lead-owned) |
| 15 | `CHANGELOG.md` | New top entry (commit agent at release) |
| 16 | `docs/decisions/` | Nothing new unless the owner changes the scope; `fuse-science-build` and `fuse-science-runtime-bun-first` already cover it |
| 17 | `.claude/skills/project-<name>/` | Per decision `per-project-roadmap-project-skill`, updated at the commit cycle if the project skill exists (not checked here) |

Checked, no change needed: `plugins/claude-rules/rules/01-project-detection.md` (no row for science; routing by request, as marketing and hermes), `setup.sh`/`scripts/src` (plugin scanner reads the folder; per `docs/devops-plugin-structure.md` 2.14, not re-verified here for science), hooks (science has no `hooks/`; motion has one because of its harness scope, not needed here), `.cartographer` (git-ignored, auto-generated).

Doc counters that are already stale and unrelated: `docs/devops-plugin-structure.md` mentions older counts (historical); README badge plugins-30 vs 29 manifests.

## 6. Check scripts and constraints

- `scripts/validate-agents.sh` (bash, loops `plugins/*/agents/*.md`): errors on missing `name:`, `description:`, `model:`, `color:`, `tools:`; warns on missing `## Forbidden`, on workflow/protocol/process words missing; checks Edit/Write tool coherence and valid model value (section 4-5). So the new agent needs those five keys, a `## Forbidden` heading and a workflow word. Exit 1 only on critical errors.
- `bun scripts/check/skills.ts science-expert` (folder name, not plugin name): every `SKILL.md` and agent needs parseable `name` and `description`; relative Markdown links and `references:` entries must exist with exact case; a reference file with a frontmatter must parse; also counts emphasis capitals (reported, not a defect). Run for new skills and for the edited math agent and statistics skill links.
- `bun scripts/check/packages.ts science-expert`: every npm/PyPI package named in the skills must exist at the stated version (missing = exit 1). Matters for any new TS/Python library named in the new skills (e.g. a CSV parser, `simple-statistics`, `ml-*` libraries); use only packages that exist.
- `bun scripts/check/snippets.ts science-expert`: compiles code blocks in the skills; "wrong examples" must be 0. Python blocks that need uv are fenced `python uv-only` (see the sniper known issue on `uv-tier.md`); keep new uv-tier blocks fenced the same way.
- `bun scripts/check/private.ts`: no owner names, paths or accounts; examples must be fictional (datasets, hostnames, people).
- `bun scripts/check/decisions.ts` unchanged. Root `bun test` was 665 pass at release; the check scripts have their own tests in `scripts/check/__tests__`.
- Hook limit: `FUSE_SOLID_MAX_LINES` applies to scripts in references/templates; skills of the plugin run 133-151 lines, references 90-120 lines.
- Public repo: no secrets, no real data in examples.

## Decisions and risks to flag once

- Runtime bind: ML in pure Bun/TS or stdlib limits model families; heavy ones (scikit-learn, pandas, statsmodels) are uv-tier only with `not verified — needs uv for <library>`. Honest evaluation (split, baseline, leakage, interval on the metric) is the value, not model breadth.
- Version: plugin 1.0.0 to 1.1.0 (minor, new agent) per the repo's MINOR convention (marketplace suite bumped by the release).
- Agent name used in the roadmap and decisions: `data-scientist`; file `plugins/science-expert/agents/data-scientist.md`, invoked as `fuse-science:data-scientist`.

Suggestion: add an "injected anomaly" test template to `data-anomaly-detection` that plants known anomalies in a synthetic series and reports precision/recall → gain: detection claims carry a measured false-positive rate, the same proof model as math-physics-expert.
Suggestion: a `references/dataset-provenance.md` in `data-wrangling` (file hash, row count, schema, date of retrieval) built on `provenance-format.md` → gain: every figure from a dataset is re-runnable.

Not verified: whether `Bun` offers a built-in CSV parser (check docs before naming it in a skill); that the project skill under `.claude/skills/project-*` exists; the README plugins badge discrepancy (30 vs 29 manifests); whether `docs/devops-plugin-structure.md` 2.14 still holds for `setup.sh`.

Residue: none.
