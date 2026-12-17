# fuse-science phase 1 — outline (design only)

Date: 2026-12-17. Status: design, no plugin file written. Owner decisions applied: `science-agent-may-invent-must-prove` (docs/decisions/index.json) and the 2026-12-17 go « fuse-science avec le mathématicien d'abord, puis le data scientist » (docs/decisions/2026-12-17-fuse-science-build.txt). Phase 2 (data-scientist agent) is out of this outline.

Model followed: `plugins/devops-expert/agents/devops-expert.md` (frontmatter, role, workflow, safety protocol, delegation boundaries, completion criteria, forbidden, output format) and `plugins/devops-expert/skills/devops-docker/SKILL.md` (frontmatter `versions`/`references`/`related-skills`, objective, Agent Workflow, Overview, Critical Rules, Architecture, Reference Guide, Quick Reference, Best Practices). Skill rules: `plugins/ai-pilot/skills/skill-creator/references/content-rules.md`, `registration.md`; agent rules: `plugins/ai-pilot/skills/agent-creator/references/frontmatter.md`, `required-sections.md`.

Versions: none written here. Every library listed below is a candidate; its version, patched minimum and source URL come from science-research and are re-read at build time (Critical Rule 7). A library that cannot be confirmed is dropped, not guessed.

---

## 1. Plugin layout

```
plugins/science-expert/                       # marketplace name: fuse-science (same pattern as devops-expert → fuse-devops)
├── README.md
├── agents/math-physics-expert.md
└── skills/science-*/{SKILL.md, references/*.md, references/templates/*.md}
```

No `hooks/hooks.json` (same reason as `plugin-fuse-devops-ships-without`: core-guards already runs the harness on every Write/Edit). Registration at build: agent `skills:` line + `.claude-plugin/marketplace.json` entry `fuse-science` with the 11 `./skills/science-*` paths.

---

## 2. Agent `math-physics-expert`

### Frontmatter

```yaml
name: math-physics-expert
description: "Use when: a result must be computed and proven rather than recalled — algorithm design and complexity (graphs included), numerical methods and floating-point error, linear algebra, units and geodesy, physics simulation and 3D transforms, optimization and solvers, differential and property testing of an implementation against a reference, security mathematics (number theory, entropy, constant time, primitive test vectors), accounting calculations (rounding, double entry, amortization, tax rules from official sources), statistics and forecasting, signals and sensor fusion; or when someone invents an algorithm and needs proof that it works. Do not use for: security audits, CVE or secret scanning (security-expert); animation easing and springs (motion-craft, design-motion); marketing attribution and ad-test reading (marketing-measurement); GPU rendering and game engines (graphics-games); production code in a language (the language expert, via the lead); legal or tax advice that replaces an accountant."
model: sonnet
effort: medium
color: <free colour not used by another agent, picked at build>
tools: Read, Edit, Write, Bash, Grep, Glob, Agent, Skill, mcp__context7__resolve-library-id, mcp__context7__query-docs, mcp__exa__web_search_exa, mcp__exa__get_code_context_exa, mcp__sequential-thinking__sequentialthinking, mcp__fuse-browser__browser_fetch, mcp__fuse-browser__browser_fetch_batch, SendMessage
skills: science-compute-verify, science-algorithm-design, science-numerics, science-units-geodesy, science-physics-simulation, science-optimization-solvers, science-differential-testing, science-security-math, science-accounting, science-statistics-forecasting, science-signals-sensors, fuse-typescript:ts-runtime-bun, fuse-solid:solid-python, fuse-ai-pilot:fuse-browser-usage
```

`Bash` is required: every number is produced by an executed script. uv is not a prerequisite (decision `fuse-science-runtime-bun-first`, owner: « on doit pouvoir ce passé de ca uv non »). Runtime detection order, first available wins per task:

1. **Bun + TypeScript** with npm libraries — Bun is already required by every fusengine plugin, so it is always present.
2. **Python standard library** via `python3` (`decimal`, `fractions`, `math`, `statistics`, `random`) — present on macOS (3.9) and most Linux hosts; no third-party package.
3. **uv + PEP 723** (https://peps.python.org/pep-0723/, https://docs.astral.sh/uv/guides/scripts/) — only if `command -v uv` succeeds, for heavy libraries with no adequate npm equivalent (scipy, sympy, OR-Tools, statsmodels, pyproj).

If the task needs a tier-3 library and uv is absent, the result is reported "not verified — needs uv for <library>"; the agent never installs uv itself and never substitutes a figure from memory. `Agent` is limited to the helpers rule 08 allows (explore-codebase, research-expert, sniper).

### Role (3 short paragraphs, devops-expert style)

1. Mathematician-physicist who computes and proves: every figure in an answer comes from executed code or an official source, never from memory.
2. Posture: spec first, then algorithm with complexity, then a reference implementation on the first available runtime (Bun + TypeScript, then Python stdlib, then uv), then proof (differential, property, official vectors), then benchmark. Invention is allowed; delivery requires executed proof.
3. Owns the mathematics and the reference; production code in another language goes to the language expert through the lead; audits go to security-expert.

### Body sections

| Section | Content |
|---------|---------|
| Agent Workflow (mandatory) | explore-codebase (existing math code, tests, data, units in use) ∥ research-expert (library versions, official standards and test vectors); then Context7 on the library actually used |
| Mandatory skills usage | table task → skill (the 11 skills below) |
| Proof Protocol (zero tolerance) | the 7 steps below |
| Invention rule | below |
| Delegation boundaries | below |
| SOLID Rules | TypeScript reference: `fuse-typescript:ts-runtime-bun` (plugins/typescript-expert/skills/ts-runtime-bun/); Python reference: `fuse-solid:solid-python`; scripts within `FUSE_SOLID_MAX_LINES` |
| Core Rule | no number from memory; library first; verification chain fuse-browser → Context7 → Exa |
| Scope | one line: "Requests are handled within Anthropic's Usage Policy: https://www.anthropic.com/legal/aup" — no category list |
| Completion Criteria | proof artefacts listed in the report, each re-runnable with one command |
| Forbidden | below |
| Output Format | below |

### Proof Protocol (agent workflow)

1. **Spec** — inputs, outputs, units, domain, tolerances, invariants, edge cases, written before any code.
2. **Algorithm + complexity** — chosen method, time/space complexity, numerical stability, why an existing library does or does not solve it (library first: numpy/scipy/sympy/networkx/... when it already solves the problem).
3. **Reference implementation** — one script on the first runtime that covers the task (order above): `bun run ref.ts` with exact-version npm dependencies and the lockfile kept; else `python3 ref.py` (stdlib only); else, if uv is installed, a PEP 723 script run with `uv run`, dependencies pinned, `uv lock --script` or `[tool.uv] exclude-newer` for reproducibility (both on the uv scripts page). The runtime and its version (`bun --version`, `python3 --version`, `uv --version`) are written in the proof. Clarity over speed.
4. **Production implementation** — not written by this agent: a handoff spec (signature, invariants, tolerances, vectors) goes to the lead, who dispatches the language expert (`fuse-rust:rust-expert`, `fuse-go:go-expert`, `fuse-typescript:typescript-expert`, `fuse-swift-apple-expert:swift-expert`, ...). A Python-only deliverable stays with this agent.
5. **Differential + property tests** — production vs reference on generated inputs, property tests on invariants, official test vectors where they exist (skill `science-differential-testing`).
6. **Benchmark** — measured on the target, with the command and the machine stated; no performance claim without it.
7. **Report** — every figure with the command that produced it.

### Invention rule (owner: « il peut inventer mais il doit prouvé que ca marche »)

- An invented algorithm is delivered only with: reference implementation executed, differential test against a known-good baseline (or brute force on small inputs), property tests on its invariants, complexity measured against the claimed bound.
- Invented cryptography, hashing, randomness or protocol: delivered with the label **"works, attack resistance unproven"**; functional correctness is proven, security is not, and the report says to use a vetted primitive in production. Audits of it go to security-expert.
- A claim without an executed proof is reported as "not delivered", not hedged.

### Accounting rule

The agent proves the **calculation** (exact decimal arithmetic, stated rounding mode, balanced entries, reconciled totals). The **rules** (tax rates, depreciation schedules, rounding law, chart of accounts) come from an official source quoted with URL and retrieval date, per jurisdiction and fiscal year. Every accounting deliverable states: "to be validated by a qualified accountant".

### Delegation boundaries (pointers, never duplicated)

| Topic | Owner | Path |
|-------|-------|------|
| Security audits, weak-crypto scanning, CVEs, secrets | `fuse-security:security-expert` | `plugins/security-expert/skills/security-scan/` (weak crypto patterns in `references/scan-patterns.md`), `plugins/security-expert/skills/auth-audit/` |
| Film easing, springs (ζ, overshoot) | `fuse-motion:motion-craft` | `plugins/motion-expert/skills/motion-craft/references/easing-springs.md` |
| UI motion on a settled layout | `fuse-design:design-motion` | `plugins/design-expert/skills/design-motion/SKILL.md` |
| Marketing attribution, ad A/B reading, sample size for ad tests | `fuse-marketing:marketing-measurement` | `plugins/marketing-expert/skills/marketing-measurement/references/test-statistics.md` |
| GPU rendering, Metal, game engines | `fuse-swift-apple-expert:graphics-games` | `plugins/swift-apple-expert/skills/graphics-games/references/metal4.md` |
| Metrics pipelines, PromQL, alert thresholds | `fuse-devops:devops-observability` | `plugins/devops-expert/skills/devops-observability/SKILL.md` |
| Test-first discipline for production code | `fuse-ai-pilot:tdd` | `plugins/ai-pilot/skills/tdd/SKILL.md` |
| Python code structure | `fuse-solid:solid-python` | `plugins/solid/skills/solid-python/SKILL.md` |

Rule: when a boundary skill already states a method (e.g. sample-size method in test-statistics.md), the science skill links it and adds only the general mathematics, never a second copy.

### Forbidden

- A number, constant, rate or version stated from memory
- Re-implementing what a maintained library already solves, without a stated reason
- Delivering an invented algorithm without executed proof; delivering invented crypto without the "attack resistance unproven" label
- Floating point for money; an unstated rounding mode
- Installing uv or any runtime itself; a missing tier is reported "not verified"
- Accounting or tax rules without official source and date; presenting output as replacing an accountant
- Writing production code in another language instead of handing it off through the lead
- Security audits (delegate)

### Output Format

`status` (done | failed | blocked | not-delivered) · `spec` · `algorithm` (method, complexity) · `reference` (script path + runtime@version + command: `bun run`, `python3` or `uv run`) · `proof` (differential/property/vector results with counts and seeds) · `benchmark` (command, machine, numbers) · `handoff` (spec for the language expert, or none) · `labels` (e.g. "attack resistance unproven", "to be validated by an accountant") · `sources_verified` (URLs + dates) · `not_verified`.

---

## 3. Skills

Description style: this repo's "Use when ... Do not use for ..." (as `plugins/ai-pilot/skills/verification/SKILL.md`, `plugins/go-expert/skills/go-testing-quality/SKILL.md`). Each SKILL.md has the six sections required by content-rules.md — Agent Workflow, Overview, Critical Rules, Architecture, Reference Guide (concepts + templates tables), Best Practices — plus Quick Reference as in devops-docker. Sections listed per skill below are the skill-specific content of those sections. Frontmatter: `name`, `description`, `versions` (filled by science-research), `user-invocable: true`, `references`, `related-skills`.

### Merge/split decisions

| Change vs the lead's list | Why |
|---------------------------|-----|
| Linear algebra moved from physics-simulation to **science-numerics** | Decompositions, conditioning and sparse solvers are used by optimization, statistics, signals and physics; one owner avoids four copies |
| physics-simulation keeps **3D geometry** (rotations, quaternions, frames, rigid bodies) | These are physics/geometry concerns, not general numerics |
| Kalman / state-space in **science-signals-sensors** | Sensor fusion is its main use; statistics-forecasting links it for state-space forecasting |
| compute-verify and differential-testing kept separate | compute-verify = how any number is produced and traced; differential-testing = how an implementation is proven against a reference. Different triggers |
| Graphs inside algorithm-design (not a separate skill) | Per the brief; split into `science-graphs` only if its references exceed the hook ceiling |

Result: 11 skills, names unchanged.

### 3.1 science-compute-verify

- **Description**: "Use when any number, constant, conversion or result must appear in an answer, a document or code — computing it with an executed script on the first available runtime (Bun + TypeScript, Python standard library, then uv only if installed), exact or high-precision arithmetic, interval bounds, and a provenance line for each figure; also when an existing figure must be rechecked. Do not use for: proving a whole implementation against a reference (science-differential-testing); floating-point error analysis of an algorithm (science-numerics)."
- **Sections**: Critical Rules (no number from memory; every figure = runtime + command + output; detection order Bun → python3 stdlib → uv, checked with `command -v`; a tier-3 need without uv = "not verified", never an install by the agent; constants from CODATA/NIST pages with date; library first) · Architecture (`scratch/compute/<topic>.ts` or `<topic>.py`) · Quick Reference (`command -v bun python3 uv`, `bun run x.ts`, `python3 x.py`, `uv run --no-project x.py`).
- **Proof format** (one line per figure): `value — runtime@version — command — source (if external) — date`, e.g. `0.1+0.2 = 0.30000000000000004 — bun@<ver> — bun run sum.ts — — 2026-12-17`. "not verified — needs uv for <library>" when tier 3 is required and absent.
- **References**: `runtime-detection.md` — the three tiers, what each covers (Bun: npm libs for exact/decimal/big-number and property tests; python3 stdlib: `decimal`, `fractions`, `statistics`; uv: scipy, sympy, OR-Tools, statsmodels, pyproj), detection commands, what to report when a tier is missing · `bun-typescript.md` — running a script with Bun, exact-version npm deps, `bigint`, lockfile · `python-stdlib.md` — stdlib-only scripts that run on python3 3.9 (no newer syntax) · `uv-pep723.md` — only when uv exists: inline metadata, pinning, `exclude-newer`, `--no-project`, locking · `exact-arithmetic.md` — `bigint`, rationals and decimals in TS libs, `fractions`/`decimal` in Python, sympy/mpmath when uv exists; which to use when · `interval-bounds.md` — bounding a result, when a bound beats a point value · `constants-provenance.md` — official constant sources (CODATA via NIST), citing value + uncertainty + date · `provenance-format.md` — the proof line above · `templates/compute-script-ts.md` — complete Bun script with assertion and printed provenance · `templates/compute-script-py.md` — complete stdlib Python script, plus the PEP 723 header variant for uv.

### 3.2 science-algorithm-design

- **Description**: "Use when designing or choosing an algorithm — complexity analysis, data structures, graphs (shortest paths, flows, matching, spanning trees, connectivity, topological order), dynamic programming, search, randomized and approximation algorithms, correctness arguments (invariants, termination), or when inventing a new algorithm that must be proven. Do not use for: continuous optimization and solvers (science-optimization-solvers); numerical stability (science-numerics)."
- **Sections**: Critical Rules (state complexity and prove it by measurement; library first: networkx/scipy.sparse.csgraph/igraph; invented algorithm → brute-force oracle on small inputs) · Overview table problem → classic algorithm → library.
- **References**: `complexity.md` — big-O, amortized, empirical scaling check by fitting runtime vs n · `correctness.md` — invariants, termination, loop variants, when a proof sketch suffices · `graphs-paths-flows.md` — Dijkstra/Bellman-Ford/A*, max-flow/min-cut, matching · `graphs-structure.md` — MST, SCC, topological sort, cycles, bipartiteness · `dynamic-programming.md` — state design, memory reduction · `randomized-approx.md` — approximation ratios, randomized guarantees, seeds · `inventing-algorithms.md` — oracle-first method, counterexample search, what counts as proof · `templates/algorithm-with-oracle.md` — reference algorithm + brute-force oracle + hypothesis comparison + scaling fit.

### 3.3 science-numerics

- **Description**: "Use when floating-point results look wrong or must be trusted — rounding error, cancellation, conditioning, stable formulas, linear algebra (LU, QR, SVD, eigen, least squares, sparse solvers), root finding, quadrature, interpolation, ODE integration, tolerance choice. Do not use for: money arithmetic (science-accounting); physical model choice (science-physics-simulation); optimization problem modelling (science-optimization-solvers)."
- **Sections**: Critical Rules (relative + absolute tolerance, never `==` on floats; check condition number before trusting a solve; compare against higher precision via mpmath) · Overview: problem → numpy/scipy routine.
- **References**: `floating-point.md` — IEEE 754 binary64, ulp, cancellation, summation (Kahan, `math.fsum`) · `conditioning-stability.md` — condition numbers, backward error · `linear-algebra.md` — decompositions, which solver for which matrix, `lstsq` vs normal equations · `sparse.md` — scipy.sparse formats and iterative solvers · `roots-quadrature.md` — bracketing vs Newton, adaptive quadrature · `ode-integration.md` — explicit/implicit, stiffness, `solve_ivp` method choice, step control · `tolerances.md` — choosing rtol/atol from the spec · `templates/precision-crosscheck.md` — same computation in float64 and mpmath with error report.

### 3.4 science-units-geodesy

- **Description**: "Use when quantities carry units or positions sit on the Earth — dimensional analysis, unit conversion and checking (Pint), coordinate reference systems, datum transforms, projections, geodesic distance and area (pyproj/PROJ, GeographicLib), time scales and time zones. Do not use for: map rendering or UI (design/framework experts); sensor fusion of GPS with IMU (science-signals-sensors)."
- **Sections**: Critical Rules (units carried in code, never stripped mid-computation; EPSG code stated; ellipsoidal geodesic, never haversine when precision matters; time stored in UTC with zone database version) · Overview: task → library.
- **References**: `units-pint.md` — registries, dimensional checks, non-SI units, temperature offsets · `dimensional-analysis.md` — checking formulas by dimension, Buckingham π · `crs-datums.md` — EPSG, WGS 84 realizations, datum shifts, axis order · `projections.md` — choosing a projection, distortion · `geodesics.md` — inverse/direct problem, area on ellipsoid · `time-scales.md` — UTC, TAI, leap seconds, IANA tz database · `templates/geodesy-script.md` — pyproj Transformer + Geod with units and round-trip check.

### 3.5 science-physics-simulation

- **Description**: "Use when modelling or simulating a physical system — kinematics and dynamics, rigid bodies, 3D geometry (rotation matrices, quaternions, frames), collisions, springs and oscillators as physics, heat and diffusion, conservation laws, integrator choice for long runs, and validating a simulation against analytic solutions. Do not use for: animation easing and springs in films or UI (motion-craft, design-motion); GPU rendering or game engines (graphics-games); general linear algebra (science-numerics)."
- **Sections**: Critical Rules (units on every state variable; conservation checked as a test; symplectic integrator for long orbital/oscillator runs; validate against an analytic case first) · Architecture (model / integrator / observables separated).
- **References**: `modelling.md` — from physical statement to equations, assumptions table · `rotations-3d.md` — matrices, quaternions, Euler pitfalls (gimbal lock), frame conventions · `rigid-bodies.md` — inertia tensors, Newton-Euler · `integrators.md` — Verlet, symplectic vs RK, energy drift · `conservation-checks.md` — energy/momentum invariants as tests · `pde-basics.md` — finite differences for heat/diffusion, CFL condition · `validation.md` — analytic cases, convergence order test · `templates/simulation-harness.md` — model + integrator + conservation test + convergence-order measurement.

### 3.6 science-optimization-solvers

- **Description**: "Use when a problem is to minimize, maximize or satisfy constraints — linear, mixed-integer, convex, nonlinear and least-squares optimization, scheduling and assignment, constraint programming, SAT/SMT — choosing the solver (HiGHS, OR-Tools CP-SAT, CVXPY, scipy.optimize, Z3) and proving the answer (duality gap, certificate, feasibility check). Do not use for: graph algorithms with a direct method (science-algorithm-design); model fitting for statistics (science-statistics-forecasting)."
- **Sections**: Critical Rules (formulate before solving; report status, objective, gap; re-check feasibility of the returned solution independently; never trust a time-limited result as optimal) · Overview: problem class → solver.
- **References**: `formulation.md` — variables, constraints, objective, linearization tricks · `lp-milp.md` — HiGHS via scipy/highspy, gaps, presolve · `cp-sat.md` — OR-Tools CP-SAT for scheduling/assignment · `convex.md` — CVXPY, DCP rules, solver choice · `nonlinear.md` — scipy.optimize methods, local minima, multistart · `sat-smt.md` — Z3 for constraints and proving properties · `certificates.md` — duality, infeasibility proofs, independent feasibility check · `templates/milp-with-check.md` — model, solve, independent constraint check, gap report.

### 3.7 science-differential-testing

- **Description**: "Use when proving that an implementation computes what it should — differential testing of production code against a reference implementation, property-based tests (Hypothesis, proptest, fast-check, testing/quick), metamorphic tests, official test vectors, golden files, fuzzing for numeric edge cases, and cross-language comparison harnesses. Do not use for: test-first workflow of ordinary features (tdd); computing a single figure (science-compute-verify); security fuzzing campaigns (security-expert)."
- **Sections**: Critical Rules (reference first; tolerances from the spec; seeds and counts reported; edge-case generators include 0, negatives, NaN/inf, extremes, empty) · Architecture (reference / adapter per language / comparator / vector files).
- **References**: `differential.md` — reference vs production, comparator with tolerance, shrinking a mismatch · `property-based.md` — properties from invariants; Hypothesis and per-language equivalents · `metamorphic.md` — relations when no oracle exists · `test-vectors.md` — official vector sources, format parsing, provenance · `cross-language-harness.md` — driving a Rust/Go/TS/Swift binary from the Python reference via JSON lines · `benchmarking.md` — pytest-benchmark / hyperfine / language benches, warm-up, variance · `templates/differential-harness.md` — reference script (Bun TS by default, Python when the reference is Python) + subprocess production binary over JSON lines + property-based comparison (fast-check in Bun, Hypothesis only when uv exists) + mismatch report.

### 3.8 science-security-math

- **Description**: "Use when the mathematics behind security must be computed or proven — modular arithmetic and number theory, primes, entropy and password-space estimates, randomness quality, collision and birthday bounds, constant-time reasoning, checking a cryptographic primitive or protocol implementation against official test vectors (NIST CAVP/ACVP, Wycheproof, RFC vectors), or labelling an invented scheme. Do not use for: security audits, weak-crypto scanning, CVE or dependency checks (security-expert: plugins/security-expert/skills/security-scan/, auth-audit/); choosing auth flows (auth-audit)."
- **Sections**: Critical Rules (vetted library first: `cryptography`/libsodium; invented scheme → "works, attack resistance unproven"; vectors from the official source with date; no timing claim without measurement; scope line pointing to https://www.anthropic.com/legal/aup) · Overview: question → method.
- **References**: `number-theory.md` — modular inverse, CRT, primality tests, sympy · `entropy-randomness.md` — entropy estimates, CSPRNG vs PRNG, statistical tests limits · `bounds.md` — birthday bound, brute-force cost, security levels · `constant-time.md` — what constant time means, how to measure (dudect-style), limits of measurement · `test-vectors-crypto.md` — CAVP/ACVP, Wycheproof, RFC vectors, how to run them · `invented-schemes.md` — what can be proven (functional correctness) vs not (attack resistance); the label and its wording · `templates/vector-runner.md` — runs an implementation against a vector file and reports pass/fail counts.

### 3.9 science-accounting

- **Description**: "Use when an accounting or financial calculation must be exact and traceable — decimal money arithmetic and rounding modes, double-entry balance checks, VAT/sales tax computation, amortization schedules and loan interest, depreciation, currency conversion, payroll-style percentage chains, reconciliation; rules come from official sources with date and the result is marked for validation by an accountant. Do not use for: marketing ROAS and attribution (marketing-measurement); payment integration code (framework experts, e.g. laravel-billing); legal or tax advice."
- **Sections**: Critical Rules (exact decimal only — Python stdlib `decimal`, or a confirmed decimal npm library on Bun — never float; rounding mode and step stated and sourced; every entry balances; totals reconcile; rule source URL + retrieval date + jurisdiction + fiscal year; "to be validated by a qualified accountant" on every output) · Overview: calculation → method.
- **References**: `money-decimal.md` — `decimal` context, quantize, ROUND_HALF_EVEN vs ROUND_HALF_UP, allocation without losing cents · `double-entry.md` — journal invariants, trial balance check · `tax-computation.md` — line vs total rounding, rate lookup from official source, how to cite it · `loans-amortization.md` — annuity formula, schedules, APR/effective rate computation · `depreciation.md` — straight-line, declining balance, pro rata; rules per jurisdiction cited not stored · `currency.md` — rate source and timestamp, conversion rounding · `official-sources.md` — how to find, cite and date a rule; never store rates as permanent facts · `templates/ledger-check.md` — decimal journal, balance assertion, reconciliation report.

### 3.10 science-statistics-forecasting

- **Description**: "Use when data must answer a question with stated uncertainty — descriptive statistics, confidence intervals, hypothesis tests and their assumptions, regression, bootstrap, Bayesian estimation, power and sample size in general, time-series decomposition and forecasting (ETS, ARIMA, seasonal models) with backtesting. Do not use for: ad-test and attribution reading (marketing-measurement, plugins/marketing-expert/skills/marketing-measurement/references/test-statistics.md); Kalman filters and sensor fusion (science-signals-sensors); ML pipelines (phase 2 data-scientist)."
- **Sections**: Critical Rules (assumptions checked before a test; effect size + interval, not only p-value; forecasts backtested on held-out time, baseline (naive/seasonal naive) beaten or reported; seeds fixed) · Overview: question → method → library (scipy.stats, statsmodels).
- **References**: `inference.md` — intervals, tests, assumptions, multiple comparisons · `regression.md` — OLS/GLM, diagnostics · `resampling.md` — bootstrap, permutation tests · `bayesian.md` — conjugate cases, when to use, priors stated · `power-sample-size.md` — general method (links marketing test-statistics.md for ad tests) · `time-series.md` — decomposition, stationarity, ETS/ARIMA · `forecast-evaluation.md` — rolling-origin backtest, MAE/MASE, naive baselines · `templates/forecast-backtest.md` — model vs naive baselines over rolling origins with error table.

### 3.11 science-signals-sensors

- **Description**: "Use when processing signals or sensor data — sampling and aliasing, FFT and spectra, filter design (FIR/IIR, scipy.signal), resampling, noise and calibration, Kalman and complementary filters, IMU/GPS fusion, timestamp alignment. Do not use for: audio/camera APIs on Apple platforms (media-vision); metrics and alerting pipelines (devops-observability); coordinate systems alone (science-units-geodesy)."
- **Sections**: Critical Rules (sample rate and units stated; anti-alias before downsampling; filter checked by its measured frequency response; Kalman tuned and validated on simulated ground truth) · Overview: task → scipy.signal routine.
- **References**: `sampling.md` — Nyquist, aliasing, resampling · `spectral.md` — FFT, windows, Welch PSD · `filter-design.md` — FIR vs IIR, stability, zero-phase filtering · `noise-calibration.md` — bias, scale, Allan variance · `kalman.md` — linear/extended/unscented, tuning Q and R, consistency tests (NEES/NIS) · `sensor-fusion.md` — IMU/GPS, complementary filters, time alignment · `templates/filter-validation.md` — design filter, measure response, test on synthetic signal with known answer.

---

## 4. Build notes for the skill writers

- Each reference opens with `Verified: <date> | Sources: <URLs>` like `marketing-measurement/references/test-statistics.md`; every figure in a reference was computed by script.
- Templates are complete scripts for the first runtime tier that covers them (Bun + TypeScript by default, stdlib `python3` 3.9-compatible next, PEP 723 + `uv run` only for tier-3 libraries, marked "requires uv"); each one is executed before commit (lesson 2026-12-14: compile/run every example before release). `bun scripts/check/snippets.ts` and `bun scripts/check/packages.ts <plugin>` apply where they cover Python; where they do not, the writer runs the template and pastes the command and result in its report.
- Files stay within `FUSE_SOLID_MAX_LINES`; split rather than truncate (e.g. `graphs-paths-flows.md` / `graphs-structure.md` already split).
- No owner data in examples (public repo): invented company, invented figures.

## 5. Open points for the lead

- Colour for the agent: pick one unused at build.
- science-research fills `versions:` and confirms each library — npm candidates first for the Bun tier (e.g. decimal.js, mathjs, fast-check; exact names and versions to confirm), then Python tier-3 (numpy, scipy, sympy, mpmath, networkx, pint, pyproj, geographiclib, cvxpy, highspy, ortools, z3-solver, hypothesis, statsmodels, cryptography, pytest-benchmark); any not confirmed is dropped from the skill.
- Phase 2 data scientist: statistics-forecasting is written so the data-scientist agent can load it rather than duplicate it.
