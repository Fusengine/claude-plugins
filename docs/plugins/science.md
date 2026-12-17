# fuse-science

Mathematician-physicist agent that computes and proves — algorithms, numerics, units and geodesy, physics simulation, optimization, differential testing, security mathematics, accounting calculations, statistics and signals.

## Agent (1)

| Agent | Description |
|-------|-------------|
| `math-physics-expert` | Computes, verifies and invents algorithms and models; every result carries its runtime, command and proof (differential, property and official-vector tests); production code is handed to the language expert through the lead |

## Proof Protocol

Spec → algorithm and complexity → reference implementation on the first available runtime → handoff spec for production code → differential and property tests → measured benchmark → report with the command behind every figure. No number is stated from memory.

## Proof Runtime

| Order | Runtime | Use |
|-------|---------|-----|
| 1 | Bun + TypeScript, npm libraries | Default; Bun is already required by every fusengine plugin |
| 2 | `python3` standard library, 3.9-safe | `decimal`, `fractions`, `math`, `statistics` |
| 3 | uv + PEP 723, only if already installed | scipy, sympy, OR-Tools, statsmodels, pyproj |

uv is never installed by the agent. Without it, a tier-3 result is reported `not verified — needs uv for <library>`.

## Invention Rule

The agent may invent an algorithm; it delivers only with an executed reference, a differential test against a known-good baseline, property tests and measured complexity. An invented cryptographic scheme is labelled "works, attack resistance unproven". Accounting output states the official source (URL and date) and "to be validated by a qualified accountant".

## Skills (11)

| Skill | Description |
|-------|-------------|
| `science-compute-verify` | Runtime detection, exact arithmetic, constants with provenance |
| `science-algorithm-design` | Complexity, graphs, dynamic programming, inventing with an oracle |
| `science-numerics` | Floating-point error, conditioning, linear algebra, ODEs |
| `science-units-geodesy` | Units, datums, projections, geodesics, time scales |
| `science-physics-simulation` | Models, 3D rotations, integrators, conservation checks |
| `science-optimization-solvers` | LP/MILP, CP-SAT, convex, SAT/SMT, certificates |
| `science-differential-testing` | Reference against production, property tests, vectors, benchmarks |
| `science-security-math` | Number theory, entropy, bounds, constant time, crypto vectors |
| `science-accounting` | Decimal money, double entry, tax, amortization, reconciliation |
| `science-statistics-forecasting` | Inference, regression, resampling, backtested forecasts |
| `science-signals-sensors` | Sampling, spectra, filters, Kalman, sensor fusion |

## Out of Scope

- Security audits, CVE and secret scanning: `fuse-security`.
- Animation easing and springs: `fuse-motion`, `fuse-design`.
- Marketing attribution and ad-test reading: `fuse-marketing`.
- GPU rendering and game engines: `fuse-swift-apple-expert`.
- Legal or tax advice that replaces an accountant.

Requests are handled within Anthropic's Usage Policy: https://www.anthropic.com/legal/aup

## Detection

No project file marks a science project; the agent is chosen by the request, like `marketing-expert` and `hermes-expert`.

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking
- fuse-browser (fast-path fetch of official standards and test vectors)

## SOLID Rules

- TypeScript references follow `fuse-typescript:ts-runtime-bun`, Python references `fuse-solid:solid-python`
- Plugin ships no hooks of its own

## Installation

```bash
/plugin install fuse-science
```
