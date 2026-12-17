# fuse-science

A **mathematician-physicist** agent that computes and proves. Every figure comes from executed code or an official source, never from memory. The agent may invent an algorithm, but it delivers only what it has proven to work. Method knowledge lives in the skills; every result carries its runtime, command and proof.

## Agent

| Agent | Description |
|-------|-------------|
| **math-physics-expert** | Computes, verifies and invents algorithms, numerical methods, simulations, solvers, statistical models and accounting calculations; proves each against a reference with differential, property and official-vector tests; hands production code to the language expert through the lead |

## Proof Runtime

uv is optional. The agent uses the first runtime that covers the task:

1. Bun + TypeScript with npm libraries (Bun is already required by every fusengine plugin)
2. `python3` standard library (3.9-safe)
3. uv + PEP 723, only if `uv` is already installed, for heavy Python libraries (scipy, sympy, OR-Tools, statsmodels, pyproj)

It never installs uv. When a result needs uv and uv is absent, the report says `not verified — needs uv for <library>`.

## Skills (11)

| Skill | Description |
|-------|-------------|
| `science-compute-verify` | Runtime detection, exact arithmetic, constants with provenance, one proof line per figure |
| `science-algorithm-design` | Complexity, data structures, graphs, dynamic programming, randomized algorithms, inventing an algorithm with an oracle |
| `science-numerics` | Floating-point error, conditioning, linear algebra, roots, quadrature, ODEs, tolerances |
| `science-units-geodesy` | Units and dimensional analysis, coordinate systems and datums, projections, geodesics, time scales |
| `science-physics-simulation` | Models, 3D rotations, rigid bodies, integrators, conservation checks, validation |
| `science-optimization-solvers` | LP/MILP, constraint programming, convex and nonlinear optimization, SAT/SMT, certificates |
| `science-differential-testing` | Reference against production, property and metamorphic tests, test vectors, benchmarks |
| `science-security-math` | Number theory, entropy, bounds, constant time, crypto test vectors, labelling invented schemes |
| `science-accounting` | Decimal money, rounding, double entry, tax computation, amortization, depreciation, reconciliation |
| `science-statistics-forecasting` | Inference with stated uncertainty, regression, resampling, Bayesian estimation, backtested forecasts |
| `science-signals-sensors` | Sampling, spectra, filter design, noise and calibration, Kalman filters, sensor fusion |

## Rules of the Agent

- Invention is allowed, delivery needs executed proof; an invented cryptographic scheme is labelled "works, attack resistance unproven".
- Accounting rules come from an official source with URL and date, and every accounting output is marked "to be validated by a qualified accountant".
- Production code in a language is handed back to the lead for the language expert.
- Requests are handled within Anthropic's Usage Policy: https://www.anthropic.com/legal/aup

## Out of Scope

- Security audits, CVE and secret scanning: `fuse-security`.
- Animation easing and springs: `fuse-motion`, `fuse-design`.
- Marketing attribution and ad-test reading: `fuse-marketing`.
- GPU rendering and game engines: `fuse-swift-apple-expert`.

## Installation

```bash
/plugin install fuse-science
```
