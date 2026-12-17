# fuse-science research (2026-12-17)

Registry sources: PyPI `https://pypi.org/pypi/<pkg>/json`; npm `https://registry.npmjs.org/<pkg>` (`/latest` + `time`); crates.io `https://crates.io/api/v1/crates/<crate>`; Go `https://proxy.golang.org/<module>/@latest`; Packagist `https://repo.packagist.org/p2/<vendor>/<pkg>.json`; GitHub `https://api.github.com/repos/<owner>/<repo>` (SwiftPM has no registry: GitHub tags + Swift Package Index). All queried 2026-12-17.

## 1. Tooling facts (uv, PEP 723)

- uv latest 0.13.17 (PyPI `https://pypi.org/pypi/uv/json`; GitHub release 2026-12-16; Homebrew stable 0.13.17 via `brew info uv`). Machine has Python 3.9.6 and no uv.
- Official install, macOS: `curl -LsSf https://astral.sh/uv/install.sh | sh`, or `brew install uv` ("available in the core Homebrew packages"). Pin a version: `curl -LsSf https://astral.sh/uv/0.13.17/install.sh | sh`. Source: https://docs.astral.sh/uv/getting-started/installation/
- Inline metadata block (PEP 723, status Final, canonical spec https://packaging.python.org/en/latest/specifications/inline-script-metadata/):
  ```
  # /// script
  # requires-python = ">=3.12"
  # dependencies = ["numpy", "scipy"]
  # ///
  ```
  `uv add --script file.py 'pkg'` writes the block; `uv run file.py` builds an on-demand env; "uv also respects Python version requirements" (`requires-python`). With inline metadata, project dependencies are ignored (no `--no-project` needed). In a project without metadata use `uv run --no-project file.py` (flag before the script name).
- Shebang: `#!/usr/bin/env -S uv run --script`.
- Reproducibility: `[tool.uv] exclude-newer = "<RFC 3339 timestamp>"` in the inline block (lock-by-date). Source for all three: https://docs.astral.sh/uv/guides/scripts/
- Pitfall: current numpy 2.5.5, scipy 1.18.1, networkx 3.7, pint 0.26.2, pyproj 3.8.0, pulp 4.3.1, scikit-learn 1.10.0 require Python >=3.12, pandas 3.1.2 and cvxpy 1.9.4 >=3.11. The system Python 3.9.6 cannot run them, so every science script needs `requires-python = ">=3.12"` and uv must fetch a Python. Not verified: the exact behaviour/flags of `uv run --python X` and uv's auto-download of Python (doc passage not read).
- `decimal` (stdlib): default precision 28, exact decimal, "preferred in accounting applications which have strict equality invariants", rounding modes via context. https://docs.python.org/3/library/decimal.html

## 2. Python libraries (PyPI, version / release date / requires-python)

| Package | Version | Date | Python |
|---|---|---|---|
| numpy | 2.5.5 | 2026-11-15 | >=3.12 |
| scipy | 1.18.1 | 2026-08-21 | >=3.12 |
| sympy | 1.14.0 | 2025-04-27 | >=3.9 |
| mpmath | 1.4.1 | 2026-03-15 | >=3.9 |
| pandas | 3.1.2 | 2026-11-30 | >=3.11 |
| statsmodels | 0.15.0 | 2026-08-27 | >=3.10 |
| scikit-learn | 1.10.0 | 2026-12-09 | >=3.12 |
| hypothesis | 6.177.1 | 2026-12-17 | >=3.11 |
| pytest | 9.2.0 | 2026-10-27 | >=3.10 |
| networkx | 3.7 | 2026-09-21 | >=3.12 |
| cvxpy | 1.9.4 | 2026-11-28 | >=3.11 |
| pulp | 4.3.1 | 2026-11-19 | >=3.12 |
| ortools | 9.15.6755 | 2026-01-14 | >=3.9 |
| z3-solver | 5.5.0.0 | 2026-12-05 | n/a |
| pint | 0.26.2 | 2026-10-19 | >=3.12 |
| pyproj | 3.8.0 | 2026-09-05 | >=3.12 |
| geographiclib | 2.1 | 2025-08-21 | >=3.7 |
| shapely | 2.2.0 | 2026-10-07 | >=3.11 |
| astropy | 8.0.3 | 2026-11-17 | >=3.11 |
| uncertainties | 3.2.3 | 2025-04-21 | >=3.8 |
| numpy-quaternion | 2024.0.13 | 2025-11-24 | >=3.10 |
| numpy-financial | 1.1.0 | 2026-09-15 | >=3.13 |
| cryptography | 51.0.1 | 2026-12-04 | >=3.9 |
| pycryptodome | 4.8.0 | 2026-12-13 | >=3.9 |
| pyod (anomaly) | 3.6.9 | 2026-11-22 | >=3.9 |
| arch (GARCH) | 9.0.0 | 2026-11-11 | >=3.10 |
| prophet | 1.6.0 | 2026-12-10 | >=3.10 |
| rapidfuzz | 3.14.7 | 2026-12-01 | >=3.11 |
| filterpy | 2.0.0 | 2026-10-26 | none |
| pykalman | 0.11.2 | 2026-01-31 | >=3.10,<3.15 |
| simdkalman | 1.0.4 | 2023-12-16 | none |

Each row's URL: `https://pypi.org/pypi/<package>/json`. Docs: numpy.org/doc, docs.scipy.org, docs.sympy.org, mpmath.org, hypothesis.readthedocs.io, networkx.org, cvxpy.org, developers.google.com/optimization, pint.readthedocs.io, pyproj4.github.io/pyproj, cryptography.io (URLs from memory, doc pages not fetched, so "not verified").

Flags:
- filterpy: PyPI history 1.4.5 (2018-10-10) then 2.0.0 on 2026-10-26; GitHub rlabbe/filterpy pushed 2026-10-27, not archived (https://api.github.com/repos/rlabbe/filterpy). It looks revived, not dead. Still treat as thin: pin the version, and validate any filter against an independent closed-form/numpy Kalman reference.
- simdkalman: last release 2023-12-16, stale. sortedcontainers last release 2021-05-16 (stable, finished), pybloom-live 2022-10-15 (stale; write own Bloom filter and prove false-positive rate by simulation).
- numpy-financial 1.1.0 requires Python >=3.13: for loans/NPV prefer own `decimal` implementation, with numpy-financial only as a float cross-check.
- numpy-quaternion releases are year-versioned (2024.0.13); scipy.spatial.transform.Rotation covers most quaternion needs, so prefer scipy.

## 3. Property / differential testing per app language

| Language | Library | Version | Date | Source |
|---|---|---|---|---|
| Python | hypothesis | 6.177.1 | 2026-12-17 | PyPI |
| TypeScript | fast-check | 5.0.0 | 2026-12-16 | npm; `@fast-check/vitest` 0.6.2 (2026-12-08) |
| Rust | proptest | 1.12.0 | 2026-10-10 | crates.io; quickcheck 1.1.0 (2026-02-10) |
| Go | pgregory.net/rapid | v1.3.0 | 2026-03-30 | proxy.golang.org; gopter v0.2.11 (2024-04-03, stale) |
| PHP | giorgiosironi/eris | 1.4.0 | 2026-12-07 | Packagist, requires php ^8.1; phpunit/phpunit 13.5.4 (2026-12-16) |
| Swift | x-sheep/swift-property-based (product `PropertyBased`) | 2.1.0 | 2026-11-25 | Swift Package Index https://swiftpackageindex.com/x-sheep/swift-property-based |

Swift answer: yes, maintained. `PropertyBased` 2.1.0 (Swift 6.2+/Xcode 26, MIT, works through swift-testing, shrinking, 16 releases). Alternative: nesevis/exhaust (`#exhaust` macro, requires Swift 6.4+/Xcode 27+, 27 stars, version "from: 1.0.0", https://github.com/nesevis/exhaust), young. SwiftCheck (typelift) is dead: last release 0.12.0 2019, last push 2022-04-03 (GitHub API); do not recommend. swift-testing ships with the toolchain (swiftlang/swift-testing, Swift 6.4.4 release 2026-12-16); its parameterized `@Test(arguments:)` gives table tests but no shrinking.
Go: rapid is the maintained one (gopter stale). PHP: Eris is maintained (1.4.0 two weeks old). All six have a maintained option.

Differential recipe the skill should state: Python reference prints JSON test cases (inputs, expected outputs, with seed) via `uv run`; app tests load the JSON and compare under a stated tolerance (floats) or exact equality (decimals/ints); property tests cover invariants (round trip, monotonicity, conservation of cents).

## 4. Per-language numerics / money (versions checked)

- TypeScript: decimal.js 10.6.0 (npm time 2025-07-06), big.js 7.0.1 (2025-04-21), dinero.js 2.0.2 (2026-03-13, money in integer minor units), mathjs 15.3.0 (2026-11-23), simple-statistics 8.0.0 (2026-10-28), ml-matrix 6.15.1 (2026-10-19). Stale: jstat 1.9.6 (2022-11-21), kalman-filter 2.3.0 (2023-05-25).
- Rust: rust_decimal 1.43.0 (2026-09-02), bigdecimal 0.4.11 (2026-09-28), num-bigint 0.5.1, nalgebra 0.35.0 (2026-05-24), ndarray 0.17.2, statrs 0.19.1, argmin 0.11.0 (2025-09-28), rustfft 6.4.1 (2025-09-18), rand 0.10.5. adskalman 0.18.0 (2026-08-07) is the maintained Kalman crate; crate `kalman-filter` 0.1.2 is from 2018, avoid.
- Go: shopspring/decimal v1.6.0 (2026-10-18), cockroachdb/apd/v3 v3.2.3 (2026-03-23), govalues/decimal v0.1.36 (2025-01-18), gonum v0.17.0 (2025-12-29), golang/geo (pseudo-version 2026-12-11), bits-and-blooms/bloom/v3 v3.7.2 (2026-11-19). Go Kalman repos found on GitHub are all stale (konimarti/kalman last push 2022-03-25): write from the Python reference.
- PHP: brick/math 1.0.0 (2026-09-12), brick/money 0.15.2 (2026-09-29, pre-1.0 API), markrogoyski/math-php v2.13.0 (2025-10-24, slow release cadence).
- Swift: apple/swift-numerics 1.1.1 (2025-09-25, pushed 2026-11-18), apple/swift-crypto 5.3.0 (2026-12-16). Surge (mattt) is archived (pushed 2020, archived=true), use Accelerate. Swift Kalman repos found are stale (last pushes 2021-2022). Foundation `Decimal` for money: standard-library knowledge, doc page not fetched, so "not verified".

## 5. Test-vector sources (security math)

- NIST CAVP (block cipher modes, GCM/CCM/CMAC specs, validation docs): https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/cavp-testing-block-cipher-modes (fetched). Other CAVP pages (hashes, MAC, DRBG) share the same site; their exact URLs were not fetched.
- Project Wycheproof (C2SP, community-managed JSON vectors + JSON schemas): https://github.com/C2SP/wycheproof. Covers AES-GCM, ChaCha20-Poly1305, ECDSA, EdDSA, ECDH, X25519/X448, HKDF, HMAC, PBKDF2, RSA, SipHash, ML-KEM, ML-DSA, and attacks (invalid curve, biased nonce, Bleichenbacher). Reads as the best cross-language source: JSON, loadable from Swift/TS/PHP/Go/Rust.
- RFC vectors (rfc-editor.org/rfc/rfcNNNN): RFC 4231 (HMAC-SHA2), RFC 5869 (HKDF), RFC 6070 (PBKDF2-SHA1), RFC 7748 (X25519/X448), RFC 8032 (Ed25519), RFC 8439 (ChaCha20-Poly1305). Numbers from memory, pages not fetched: not verified.
- Pitfalls: vectors are for known algorithms; an invented construction has none, so the skill must require (a) a reference implementation, (b) differential tests, (c) property tests (round trip, avalanche, uniformity via statistical tests) and the label "works, attack resistance unproven". Constant-time comparison: Python `hmac.compare_digest`, not `==`; timing claims must be measured, not asserted.

## 6. Pitfalls the skills should state

- Never use binary float for money: use stdlib `decimal` (Python), integer minor units, or the decimal types above; allocate with largest-remainder so cents never vanish; fix rounding mode (e.g. half-even) explicitly per jurisdiction rule.
- Float comparisons: state tolerance (abs+rel) and the ulp-based check; tests compare against mpmath/Decimal at higher precision.
- Python float output differs from JS/Swift formatting: exchange reference data as strings or hex floats, not printed floats.
- Pin versions with `exclude-newer` for reproducible vectors; record library versions in the output.
- Randomized tests need a recorded seed; hypothesis prints reproduction; proptest/fast-check/rapid persist seeds.
- Geodesy: pyproj/geographiclib vs haversine differ up to about 0.5%; state the ellipsoid (WGS84).
- Statistics/security: anomaly thresholds and false-positive rates must be shown by simulation on stated distributions, not asserted.

## Verification
Commands: curl against the registry URLs listed above (outputs read 2026-12-17); fuse-browser fetch of docs.astral.sh (scripts, installation), peps.python.org/pep-0723, csrc.nist.gov CAVP page, github.com/C2SP/wycheproof, docs.python.org decimal; Exa search for Swift PBT (swiftpackageindex.com, github.com/nesevis/exhaust). Context7 was not used: the research tools cap and registry JSON gave the verified versions; stated here.

## Not verified
- `uv run --python` exact behaviour and uv's Python auto-download.
- RFC numbers for vectors; other CAVP URLs; Foundation `Decimal`.
- Library doc URLs in section 2 (written from memory, not fetched).
- packaging.python.org inline-metadata spec body (fetch returned only nav); the block syntax was confirmed from docs.astral.sh instead.
- Not checked: Packagist `brick/math` 1.0.0 API stability; Swift/Go/PHP Kalman or statistics alternatives beyond GitHub star searches.
- npm `latest` dates are the `time` entry of the latest tag; PyPI date is the first file's upload time.
- confidence: medium (versions high; docs partial).

## 7. Amendment: Bun-first, uv optional (decision fuse-science-runtime-bun-first)

uv is not required. Route order per skill: (A) Bun 1.4.5 (`bun --version` on this machine = 1.4.5) + TypeScript + npm libs; (B) Python 3.9.6 stdlib; (C) uv + PEP 723 only for heavy libs. npm versions/dates: `https://registry.npmjs.org/<pkg>` (dist-tags latest + `time`), 2026-12-17.

Stdlib Python 3.9 (from memory, only `decimal` doc fetched; the rest "not verified" until docs.python.org/3.9 pages are read): fractions, decimal, statistics (fmean, NormalDist, correlation; `linear_regression` is 3.10+), math (comb, perm, isqrt, lcm, dist, prod; `sumprod` 3.12+ and `fma` 3.13+ unavailable), cmath, random (seeded), secrets, hmac (`compare_digest`), hashlib, heapq, bisect, itertools, graphlib (3.9+), struct, json. Run with `python3 -I`.

Bun test runner: `bun test` (`bun:test`) with fast-check 5.0.0 (MIT, 2026-12-16, maintained, https://fast-check.dev/). Not verified: fast-check 5 + bun:test (the `@fast-check/vitest` bridge targets vitest); plain `fc.assert(fc.property(...))` inside a bun `test()` is the expected route, to be proven by the first executed test.

| Skill | Bun/npm route (version, date, status) | stdlib-Python route | No good Bun/stdlib route (uv-optional or not verified) |
|---|---|---|---|
| science-compute-verify | bun:test + fast-check 5.0.0; decimal.js 10.6.0 (2025-07-06, stable, slow); mathjs 15.3.0 (2026-11-23, maintained, https://mathjs.org) | fractions, decimal, math | symbolic proof (sympy) and mpmath-grade transcendental reference: none in Bun (mathjs BigNumber/Fraction partly); else uv |
| science-algorithm-design (graphs) | graphology 0.26.0 (2025-01-26), graphology-shortest-path 2.1.0 (2024-03-27), slowing; own code with proofs is the default | heapq, bisect, graphlib, itertools | maintained NetworkX-class library: none; write two independent algorithms and cross-test |
| science-numerics | decimal.js 10.6.0, big.js 7.0.1 (2025-04-21), native `bigint`, fraction.js 5.3.4 (2025-08-22), complex.js 2.4.3 (2025-11-14) | decimal (prec 28), fractions | none: Decimal at raised precision is the reference |
| science-units-geodesy | proj4 2.23.0 (2026-11-12, maintained), geographiclib-geodesic 2.2.0 (2025-08-22), js-quantities 1.9.0 (2026-12-03); stale: geodesy 2.4.0 (2022), convert-units 2.3.4 (2018) | math (haversine, own Vincenty) | authoritative PROJ/pyproj oracle: uv-optional (pyproj needs Python >=3.12) |
| science-physics-simulation | gl-matrix 3.4.4 (2025-08-08, stable), quaternion 2.2.0 (2025-09-17), ml-matrix 6.15.1 (2026-10-19, maintained) | math, cmath, own RK4/Verlet | scipy `solve_ivp` oracle: uv-optional; otherwise prove by conservation laws and convergence order |
| science-optimization-solvers | yalps 0.6.4 (2025-12-24, LP/MIP), javascript-lp-solver 1.2.0 (2026-11-28) | none (own simplex/DP/branch and bound with proofs) | industrial solvers (OR-Tools, cvxpy, Z3): uv-optional only; no verified npm equivalent |
| science-differential-testing | fast-check 5.0.0, bun:test | json, subprocess | none |
| science-security-math | @noble/hashes 2.5.0 (2026-12-06), @noble/curves 2.5.0 (2026-12-07), maintained; bloomfilter 1.2.0 (2026-10-18) / bloom-filters 3.0.4 (2024-11-21) or own proven Bloom; Bun WebCrypto/`node:crypto` not verified | hashlib, hmac.compare_digest, secrets, random | none for vectors (JSON, section 5); Python `cryptography` 51.0.1 optional via uv |
| science-accounting | decimal.js 10.6.0, big.js 7.0.1, dinero.js 2.0.2 (2026-03-13, integer minor units), native bigint; stale: currency.js 2.0.4 (2021); financial 0.2.4 (2024-07-20, slowing) | decimal (exact, rounding modes), fractions: strongest route | none: fully doable with decimal/bigint + largest-remainder allocation |
| science-statistics-forecasting | simple-statistics 8.0.0 (2026-10-28), d3-array 3.2.5 (2026-11-03), ml-regression 6.3.0 (2025-05-16), ml-distance 5.0.0 (2026-09-08), ml-kmeans 7.0.1 (2026-06-06), arima 0.2.8 (2026-02-15, young, doubtful); stale: jstat 1.9.6 (2022), ml-pca 4.1.1 (2022), ml-random-forest 2.1.0 (2022) | statistics (fmean, stdev, NormalDist), random | statsmodels/scikit-learn/prophet-class models (ARIMA, GARCH, PCA, forests): no verified maintained Bun route, uv-optional; the agent says so rather than faking |
| science-signals-sensors | kalman-filter 2.3.0 (2023-05-25, stale), fft.js 4.0.4 (2021-01-11, stale), ml-fft 1.3.5 (2016, dead), ml-matrix 6.15.1; so write Kalman/FFT in TypeScript with proofs (Kalman vs closed-form scalar case, FFT vs naive DFT) | cmath, math (own DFT/Kalman) | maintained FFT/filter libs: none verified; scipy.signal oracle uv-optional |

Verdict: accounting, numerics, algorithm design, security-math (hashes/curves/vectors), differential testing and basic statistics need neither uv nor Python libs. Only symbolic algebra, industrial solvers, PROJ oracle, ODE oracle, advanced time-series/ML and scipy.signal references need uv; all stay optional with fallback "own reference + property tests" or "not verified".
Not verified: Bun features (`bun:test`, WebCrypto), fast-check 5 with bun; stdlib module details except `decimal`; maintenance judged from registry dates only.

## Residue
None (no files created apart from this report; scratch commands only).
