# fuse-science phase 2 - data-scientist agent outline

Date: 2026-12-17. Status: Draft (design only, no plugin file written). Owner decisions applied: `fuse-science-build` (phase 2 = data-scientist in the same plugin, reusing the base), `science-agent-may-invent-must-prove`, `fuse-science-runtime-bun-first`, `repo-plugins-public-nothing-owner`. Owner words: « il peut inventer mais il doit prouvé que ca marche », « on doit pouvoir ce passé de ca uv non », « ca m'et meme pour mon app de cyber securité ».

Inputs read: `plugins/science-expert/agents/math-physics-expert.md`, `plugins/science-expert/skills/science-statistics-forecasting/` (SKILL.md, forecast-evaluation.md, uv-tier.md), `plugins/marketing-expert/skills/marketing-measurement/SKILL.md`, `plugins/devops-expert/skills/devops-observability/SKILL.md`, `docs/reports/2026-12-17-fuse-science-outline.md`, sibling `docs/reports/2026-12-17-data-scientist-explore.md` (reconciled in section 10). Sibling `-research.md` was not on disk at hand-off: the skill writers read it before writing.

## 1. Problem and success criteria

Problem: phase 1 proves mathematics; nothing in the marketplace turns a user's own data (sales, users, logs) into a cleaned dataset, a detector, a model or a report whose quality is measured honestly. The cyber-security app needs suspicious-login detection with a known false-alarm cost.

Done when the built plugin shows, by executed templates:

1. Every new template runs with `bun run` (or `python3 -I`, 3.9-safe) and exits non-zero when its own check fails; uv appears only in fenced ```` ```python uv-only ```` blocks marked "not executed: requires uv".
2. Each template ships a negative control that is executed and fails as expected (leaked feature caught, shuffled labels score at chance, clean data stays under the alert budget, a hand-edited report number is rejected).
3. Forecasting, inference, bootstrap and backtests are loaded from `science-statistics-forecasting`, not rewritten (grep shows no second MASE implementation in the new skills). Exception, decided by the sniper (standalone templates): `bootstrapCi` in `eval-core.ts` and `bootstrap_ci` in `eval_core.py` are accepted copies of the percentile rule of `resample-inference`, each kept so a template runs on its own.
4. `bun scripts/check/skills.ts science-expert`, `packages.ts`, `snippets.ts`, `private.ts` and `scripts/validate-agents.sh` pass.

## 2. Diverge (technique: SCAMPER on the phase-1 layout + analogies with scikit-learn / dbt / Great Expectations)

| # | Option | Kept? |
|---|--------|-------|
| 1 | One mega-skill `science-data-science` | No: 600+ lines of references behind one trigger, weak routing |
| 2 | Four skills by pipeline stage: prepare, detect, model, report | **Recommended** |
| 3 | Five/six skills: separate EDA, segmentation, recommendation, churn | No: segmentation/recommendation/churn share one evaluation protocol; EDA shares the loaded table with preparation; splitting duplicates both |
| 4 | No new agent: add the skills to math-physics-expert | No: owner accepted a separate agent; the mathematician's description is already long, routing would blur |
| 5 | scikit-learn via uv as the main route | No: contradicts `fuse-science-runtime-bun-first` (uv is optional; system Python here is 3.9.6, scikit-learn 1.10.0 needs >=3.12) |
| 6 | DuckDB as the core engine (`@duckdb/node-api` 2.0.1-r.1) | No as default: native addon on Bun not verified; `bun:sqlite` is built in and documented (https://bun.com/docs/runtime/sqlite). Mentioned as optional |
| 7 | Put anomaly detection in fuse-security | No: decision says same plugin; security-expert audits code, it does not model behaviour |
| 8 | Dashboards via a chart library (Vega-Lite, Chart.js) | No as default: zero-dependency SVG from Bun is enough and fully testable; Vega-Lite spec as optional output |

### Converge

| Approach | Pros | Cons | Recommendation |
|----------|------|------|----------------|
| 1. One skill | Fewest files | Triggers too broad, one huge reference list, hard to keep under the line ceiling | Reject |
| 2. Four stage skills | One trigger per question type; evaluation protocol written once (model skill), detection evaluated with the same rules; maps to the owner's list | Four skills to write and check | **Choose** |
| 3. Five/six skills (explore's split) | Very sharp triggers | Duplicated evaluation and split logic, more to port to Codex/Kimi/Cursor | Reject |

## 3. Prefix: `science-`

All four new skills use `science-`. Reasons: (a) every skill of a fusengine plugin shares one prefix (`marketing-*`, `devops-*`, the 11 `science-*`); (b) the agent loads phase-1 skills in the same namespace, so `fuse-science:science-*` lists the whole base in one place; (c) `data-` would sit next to `devops-databases` and `start-routing-data` with a different meaning. The word `data` moves into the skill names where it carries meaning.

## 4. Agent `data-scientist`

### Frontmatter

- **name**: `data-scientist` (file `plugins/science-expert/agents/data-scientist.md`, invoked `fuse-science:data-scientist`)
- **description**: "Use when: the user's own data must answer a question, find what is abnormal, predict or group - loading and cleaning CSV/JSON/log exports, data-quality and exploratory profiles, anomaly detection on logs and time series (suspicious logins, traffic spikes, fraud-like patterns) with a measured false-alarm rate, forecasting sales, load or churn from history, customer segmentation, simple classification, clustering and recommendation models trained on that data and evaluated honestly on a held-out set, and readable reports or static dashboards where every figure traces to the command that produced it. Do not use for: pure mathematics, algorithms, numerics, physics, accounting or cryptography (math-physics-expert); ad-test, lift and attribution reading or campaign decisions (marketing-measurement); metrics/log pipelines, PromQL and alert routing (devops-observability); security audits, incident verdicts, CVEs, secret scanning (security-expert); app UI dashboards (design-expert); deep learning, LLM fine-tuning or GPU training; production integration of a model in a language (the language expert, via the lead)."
- **model**: sonnet - **effort**: medium - **color**: not cyan (used by math-physics-expert), e.g. `green`.
- **tools**: identical to math-physics-expert (Read, Edit, Write, Bash, Grep, Glob, Agent, Skill, Context7, Exa web + code, sequential-thinking, fuse-browser fetch/fetch_batch, SendMessage); `mcp__treg__*` per assumption A5.
- **skills**:
  - new: `science-data-preparation`, `science-anomaly-detection`, `science-ml-modelling`, `science-data-reporting`
  - reused from phase 1: `science-compute-verify` (runtime detection, provenance line), `science-statistics-forecasting` (intervals, bootstrap, permutation, regression, forecasting, rolling-origin backtest, MASE), `science-differential-testing` (Bun vs uv-tier differential, property tests), `science-units-geodesy` (geodesic distance for impossible-travel features), `science-numerics` (stable sigmoid/log-loss, conditioning in logistic regression)
  - shared: `fuse-typescript:ts-runtime-bun`, `fuse-solid:solid-python`, `fuse-ai-pilot:fuse-browser-usage`

### Body sections (same shape as math-physics-expert)

1. Role (3 lines): analyst who turns the user's data into a measured claim; may invent features, detectors and models, delivers only with executed evaluation.
2. Scope line, exactly: `Follow Anthropic's Usage Policy: https://www.anthropic.com/legal/aup`
3. Agent Workflow: explore-codebase + research-expert in parallel, Context7 on the library used, sniper after writing files.
4. Skill table (task -> skill), as in phase 1.
5. Proof Runtime: pointer to `science-compute-verify` runtime detection (Bun, then python3 stdlib, then uv only if present; never install).
6. **Honest Evaluation Protocol** (the core rule, detailed in `science-ml-modelling`):
   1. Question, unit of prediction and decision cost written first (what a false alarm costs vs a miss).
   2. Split before looking: time split for anything dated, group split by user/account so one person is never on both sides, stratified otherwise. Test set sealed: its row hash is printed at split time and re-checked at the end.
   3. Baseline first (majority class, popularity, seasonal naive, fixed threshold); a model that does not beat it is reported as not worth deploying.
   4. All fitting (scaling, imputation, encoders, thresholds) on train only; tuning on validation only; the test set is scored once.
   5. Metric chosen for the cost (PR-AUC / precision@k / alerts per day for rare events, never accuracy alone on imbalanced data), with a bootstrap interval from `science-statistics-forecasting`.
   6. Negative controls executed: label permutation scores at chance; a leakage canary feature is detected.
7. Invention rule: inherited from the mathematician (reference implementation + differential + property tests + measured behaviour); an invented detector or model is delivered only with the protocol above.
8. Data handling rule: user data stays local; no upload to an external service; reports show aggregates and pseudonymised identifiers (keyed hash) for users and IPs; raw exports are never committed; every example in the plugin uses seeded synthetic data.
9. Delegation boundaries (table, section 6), including "an anomaly score is not a security verdict".
10. Completion criteria, `## Forbidden`, Output Format (status, question, data (file hash, rows in/kept/dropped with reasons), split (method, sizes, sealed hash), baseline, model, metrics with intervals and seeds, negative controls (result), report path, handoff spec, not_verified).

## 5. New skills (4)

Common to all four: `versions:` block like phase 1 (bun 1.4.5 executed; python 3.9.6 stdlib executed; uv-tier libraries listed with PyPI version and `requires_python`, marked not executed); scripts print seed, n and result and exit non-zero on a failed self-check; each template states its exact command and measured output; examples use seeded synthetic data only.

### 5.1 `science-data-preparation`

- **Scope**: load CSV/JSON/NDJSON/log lines; schema inference and assertion; types, time zones and timestamp parsing; missing values (report, then impute on train only); duplicates; outlier flagging (not deletion); joins with key checks; exploratory profile (distributions, cardinality, correlations with caveats, time coverage, what the data cannot say); data-quality report; dataset provenance; pseudonymisation of identifiers.
- **Not**: database administration (devops-databases), ETL scheduling, warehouse modelling.
- **References**: `loading.md` (Bun file APIs, `bun:sqlite`, python `csv`/`json`/`sqlite3`; papaparse 5.7.2 as optional npm parser; no Bun built-in CSV parser named unless verified), `schema-and-types.md`, `time-and-timezones.md` (UTC normalisation, DST gaps; links `science-units-geodesy` time-scales), `missing-duplicates.md`, `joins.md` (row-count conservation, key uniqueness), `exploratory-profile.md` (links statistics primitives, never copies them), `dataset-provenance.md` (file hash, row count, schema, retrieval date; builds on `science-compute-verify/references/provenance-format.md`), `privacy.md` (keyed-hash pseudonymisation with WebCrypto HMAC / python `hmac`, aggregation thresholds), `uv-tier.md` (pandas 3.1.2 / polars 2.2.0 / duckdb 2.0.1, all `requires_python >=3.11`, not executed).
- **Templates**:
  - `profile-and-clean-ts.md` - Bun + `bun:sqlite`: loads a seeded synthetic CSV, profiles, cleans, writes a quality report. **Proof**: row conservation `rows_in == rows_kept + sum(dropped_by_reason)`; schema assertions pass; profile values cross-checked against a SQL aggregate on the same table.
  - `profile_clean-py.md` - python3 stdlib (`csv`, `sqlite3`, `statistics`): same dataset, same output. **Proof**: differential with the Bun template (same counts, same means to 1e-12).
  - **Negative control**: input with 7 injected duplicates, 3 malformed dates and 1 orphan join key must report exactly those counts; a run with the conservation check disabled is caught by the script's final assertion.

### 5.2 `science-anomaly-detection`

- **Scope**: point, contextual and collective anomalies in logs, events and time series: robust z-score (median/MAD), IQR, seasonal baselines (residual of the Holt-Winters model owned by `science-statistics-forecasting`), EWMA and CUSUM change detection, rate and burst detection (Poisson tail for counts), isolation forest implemented in Bun, rare-category detection (new device, new country, new ASN for this user), **login security features** (failed-login bursts, password spraying across accounts, impossible travel = geodesic distance from `science-units-geodesy` / elapsed time, off-hours against this user's history), alert budgeting (threshold chosen from a target alerts/day on clean history) and evaluation (precision, recall, precision@k, PR-AUC, time to detect) on labelled or injected anomalies.
- **Rule stated in the skill**: an anomaly score is not a security verdict; incident and forensic conclusions go to security-expert.
- **Not**: writing SIEM/Prometheus alert rules or routing (hand a rule spec to devops-observability or the app's language expert); security audit of the app's code (security-expert); sensor fusion (science-signals-sensors).
- **References**: `methods.md` (choice table by data shape), `robust-baselines.md`, `change-detection.md` (EWMA, CUSUM), `isolation-forest.md` (algorithm, path-length normaliser c(n); sources: Liu, Ting, Zhou 2008 and https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html), `login-security.md` (feature catalogue, per-user baselines, cold start), `alert-budget.md`, `evaluation.md` (injection protocol, metrics, time-split rule shared with `science-ml-modelling`), `uv-tier.md` (scikit-learn 1.10.0 `IsolationForest`, `requires_python >=3.12`, not executed).
- **Templates**:
  - `robust-detector-ts.md` - MAD + seasonal residual detector on a seeded series with injected spikes and a level shift. **Proof**: recall on injected anomalies >= stated target, false alarms on the clean segment <= budget, printed with seed.
  - `isolation-forest-ts.md` - Bun implementation. **Proof**: property tests (score in (0,1], an isolated far point scores above every inlier, invariance to feature order), differential against the uv-only scikit-learn block on ranking (Spearman), reported `not verified` while uv is absent.
  - `login-anomaly-ts.md` - synthetic login log (fictional users, documentation-range IPs, coordinates, outcome) with injected spraying, impossible travel and brute-force bursts. **Proof**: per-attack recall, precision@k, alerts/day on the clean week, detection time per injected attack.
  - **Negative controls**: (a) clean data only -> alerts/day at or below budget; (b) timestamps shuffled -> seasonal detector fails its own known-answer check; (c) a detector tuned on the test week is rejected by the split-hash check.

### 5.3 `science-ml-modelling`

- **Scope**: simple supervised and unsupervised models on tabular data: logistic regression (gradient descent, L2), naive Bayes, decision stump/tree for explainability, k-nearest neighbours, k-means++ clustering and RFM segmentation, item-item co-occurrence recommendation, churn propensity; feature engineering without leakage; the **honest evaluation protocol** (section 4, item 6) in full: splits (time, group, stratified), sealed test set, baselines, metric selection for imbalance, calibration (reliability table, Brier score), threshold choice from decision cost, bootstrap intervals (loaded from `science-statistics-forecasting`), model card. Sales/load forecasting is loaded from `science-statistics-forecasting`; churn as a classification lives here.
- **Not**: deep learning, LLM fine-tuning, GPU training (out of scope, said plainly); attribution and ad tests (marketing-measurement); optimisation solvers (science-optimization-solvers).
- **References**: `protocol.md` (the protocol, leakage checklist, sealed-test hash), `splits.md`, `baselines.md`, `metrics.md` (ROC-AUC vs PR-AUC, precision@k, hit-rate@k, silhouette, adjusted Rand), `calibration-thresholds.md`, `linear-models.md`, `trees-knn-bayes.md`, `clustering-segmentation.md` (k-means++ seeding, stability across seeds, RFM), `recommendation.md` (co-occurrence, popularity baseline, time-held-out evaluation), `model-card.md`, `uv-tier.md` (scikit-learn 1.10.0 `Pipeline`, `TimeSeriesSplit` https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html, pitfalls https://scikit-learn.org/stable/common_pitfalls.html; not executed).
- **Templates**:
  - `classify-honest-ts.md` - logistic regression on a seeded synthetic churn table with group-by-user time split. **Proof**: beats the majority baseline on PR-AUC with a bootstrap interval excluding the baseline; known-answer test (separable data -> near-perfect score; coefficient signs match the generator).
  - `segment-kmeans-ts.md` - k-means++ on synthetic RFM data with 3 planted segments. **Proof**: adjusted Rand index vs planted labels >= target; stability across 10 seeds.
  - `recommend-cooccurrence-ts.md` - item-item on synthetic baskets. **Proof**: hit-rate@10 on the last-period hold-out beats the popularity baseline, with interval.
  - `classify_honest-py.md` - python3 stdlib port of the classifier. **Proof**: differential with the Bun template (same split, same metric to 1e-9).
  - **Negative controls**: (a) label permutation -> PR-AUC within the interval of the positive rate (chance); (b) a leakage canary (feature computed from the label or from the future) -> test score far above validation is flagged and the script exits non-zero; (c) random row split on grouped data -> the group-overlap check fails.

### 5.4 `science-data-reporting`

- **Scope**: turning results into a report the owner reads: structure (question, answer first, evidence, uncertainty, limits, next action), chart choice by question, honest charts (zero baseline for bars, uncertainty bands, same scales when compared, no dual axes), zero-dependency SVG generation from Bun, a static single-file HTML dashboard (no external script), optional Vega-Lite JSON spec, figure traceability (every number in the report exists in the results JSON produced by a named command), user-visible text from i18n JSON when the report ships in several languages (rule 04).
- **Not**: application UI dashboards and design systems (design-expert); Grafana dashboards (devops-observability); marketing weekly/monthly reports (marketing-measurement owns those templates; this skill may supply charts to them).
- **References**: `report-structure.md`, `chart-choice.md`, `honest-charts.md`, `svg-charts.md`, `html-dashboard.md`, `traceability.md`.
- **Templates**:
  - `svg-chart-ts.md` - line chart with band and bar chart from a results JSON. **Proof**: SVG parses as XML; every data point's coordinate maps back to its value within one pixel (inverse scale check); bar baseline at y(0).
  - `report-trace-ts.md` - builds `report.md` + `dashboard.html` from `results.json`. **Proof**: every number in the rendered text is found in `results.json` with its producing command.
  - **Negative control**: one number hand-edited in the report -> the trace check exits non-zero naming the line; a bar chart with a non-zero baseline -> the honest-chart check fails.

## 6. Delegation boundaries

| Topic | Owner | data-scientist's part |
|-------|-------|-----------------------|
| Algorithms, numerics, physics, accounting, crypto math, derivation of a new estimator or statistical method | math-physics-expert | Loads the same skills; a new general statistical method is added to `science-statistics-forecasting`, not copied. The lead never gives both agents the same file |
| Ad tests, lift, attribution reading, campaign decisions | `fuse-marketing:marketing-measurement` | Segments, churn/propensity scores and CLV models on exported customer data; a data-driven attribution model only when the lead asks for one, its figures handed to marketing-measurement for the decision |
| Metrics/log collection, PromQL, Loki, Alertmanager, alert routing | `fuse-devops:devops-observability` | Chooses thresholds and detectors from exported history; hands a rule spec (expression, threshold, expected alerts/day) |
| Code audit, CVEs, secrets, auth hardening, incident verdict | `fuse-security:security-expert` | Behavioural detection on login/event logs; an anomaly score is evidence, not a verdict |
| App dashboards, UI | `fuse-design:design-expert` | Static analytical report/HTML only |
| Scoring function inside the cyber app (TS, Go, PHP...) | language expert via the lead | Spec + test vectors + reference implementation; differential test against the production port |

## 7. Plugin changes

- New: `plugins/science-expert/agents/data-scientist.md`, four skill folders under `plugins/science-expert/skills/`.
- Edit: `plugins/science-expert/agents/math-physics-expert.md` description "Do not use for" + boundary table gain a `data-scientist` row (two-way, as motion-expert / motion-critic do); `science-statistics-forecasting` SKILL.md (description + objective) and `references/forecast-evaluation.md:43` turn "the later data-scientist agent" into real links to `data-scientist` / `science-ml-modelling`. Same plugin, so one owner per file, sequenced after the new skills exist.
- Counters and docs: 44 -> 45 agents, 267 -> 271 skills; `docs/workflow/commands.md` count sentence, `docs/workflow/agents.md`, `docs/plugins/science.md`, plugin README, `plugin.json` description and keywords ("data science", "anomaly detection", "machine learning"), CHANGELOG. Full list: `2026-12-17-data-scientist-explore.md` section 5.
- Plugin version 1.0.0 -> 1.1.0 (new agent, minor). Ports to Codex, Kimi, Cursor later per `fuse-science-build`.

## 8. Assumptions (decided instead of asking)

- A1. "Simple ML" = the classical tabular models above; deep learning is out of scope and the agent says so.
- A2. Bun implementations are written by hand (short, proven) rather than depending on npm ML packages; `simple-statistics` 8.0.0 (already used by phase 1) may serve statistics helpers.
- A3. The cyber app's stack and log format are unknown: the deliverable is a detector spec + Bun reference + vectors; integration goes to the app's language expert.
- A4. Agent model sonnet / effort medium, like math-physics-expert.
- A5. Treg: `treg-runs-full-autonomy-any` adds `mcp__treg__*` to agents needing external data; data-scientist works on the user's local data, so it is not added by default. The lead may add it if external datasets (e.g. IP geolocation) are wanted.
- A6. Login geolocation (IP -> coordinates) comes from the user's own data or a database they supply; the plugin neither ships nor fetches one.

No binary question to the lead: nothing above contradicts the owner's words.

## 9. Verification of facts in this outline (2026-12-17)

- PyPI JSON: scikit-learn 1.10.0 (`>=3.12`), pandas 3.1.2 (`>=3.11`), polars 2.2.0 (`>=3.11`), duckdb 2.0.1 (`>=3.11.0`).
- npm registry: simple-statistics 8.0.0, papaparse 5.7.2, @duckdb/node-api 2.0.1-r.1.
- Local: `bun --version` 1.4.5, `python3 --version` 3.9.6, `command -v uv` absent.
- Docs fetched: https://bun.com/docs/runtime/sqlite (`bun:sqlite` `Database`), https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html, https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html, https://scikit-learn.org/stable/common_pitfalls.html, https://www.papaparse.com/docs.
- Not verified: `@duckdb/node-api` on Bun (native addon); a Bun built-in CSV parser; no template executed (design only); challenger not run on this outline (the lead's single pass per delivery covers it).

## 10. Reconciliation with the explore report

- Explore proposed five `data-*` skills (wrangling, exploration, anomaly-detection, ml-evaluation, reporting). Kept four `science-*`: exploration is merged into `science-data-preparation` (profiling runs on the same loaded table and the statistics primitives stay in `science-statistics-forecasting`, so a separate skill would mostly be links); prefix per section 3.
- Taken from explore: dataset provenance reference, "anomaly score is not a security verdict", two-way boundary edit in the math agent and forward-reference fixes, naive Bayes in the model list, validator requirements, version 1.1.0, counters.
