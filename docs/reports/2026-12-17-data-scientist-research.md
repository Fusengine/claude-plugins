# Data-scientist agent (fuse-science): research report

Date: 2026-12-17. Scope: read-only research. Registry data read live from npm (`registry.npmjs.org`) and PyPI (`pypi.org/pypi/<name>/json`) on this date. Runtime: Bun 1.4.5, macOS (Darwin 27.3), system `python3` 3.9.6.

## Verdict

A data-scientist agent is worth building, on the Bun + TypeScript route first (decision `fuse-science-runtime-bun-first`). The JS stack covers CSV, dataframes, stats, k-means, PCA, trees, forests, isolation forest and SVG charts. All of it ran under Bun 1.4.5 with no native build step except `nodejs-polars`, which ships prebuilt binaries. Gaps: the `ml-*` libraries are mostly unmaintained (2019-2022), so the agent must prove every model by executed code (decision `science-agent-may-invent-must-prove`). For cyber-security log work, robust statistics (MAD, EWMA, rate baselines) in plain TS or Python stdlib are enough and need no ML library.

## 1. Bun / TypeScript route

"Bun 1.4.5" column = probe executed in an empty dir with `bun add` of the pinned version, then a script using it (probe files: Residue below).

| Package | Latest | Published | Maintenance | Types | Bun 1.4.5 probe | URL |
|---|---|---|---|---|---|---|
| papaparse | 5.7.2 | 2026-12-14 | active | no bundled (use @types/papaparse, not checked) | OK: header + dynamicTyping parse | https://www.npmjs.com/package/papaparse |
| csv-parse | 7.0.3 | 2026-09-25 | active (adaptive-ecosystem) | bundled | OK: sync parse with columns | https://www.npmjs.com/package/csv-parse |
| arquero | 8.0.3 | 2025-05-29 | slow, stable (UW IDL) | bundled | OK: table + rollup mean | https://www.npmjs.com/package/arquero |
| nodejs-polars | 0.26.2 | 2026-11-08 | active, pre-1.0 | bundled | OK: DataFrame sum (macOS arm64 prebuilt via optionalDependencies; also darwin-x64, linux x64/arm64 gnu+musl, win32-x64, android-arm64; engines node >=20) | https://www.npmjs.com/package/nodejs-polars |
| danfojs | 1.2.0 | 2025-04-03 | stale; drags tfjs, plotly, xlsx, mathjs | no bundled | not probed, not recommended | https://www.npmjs.com/package/danfojs |
| simple-statistics | 8.0.0 | 2026-10-28 | active, no deps | bundled | OK: `medianAbsoluteDeviation([1,2,3,4,100])` = 1 | https://www.npmjs.com/package/simple-statistics |
| ml-matrix | 6.15.1 | 2026-10-19 | active | bundled | transitive OK | https://www.npmjs.com/package/ml-matrix |
| ml-kmeans | 7.0.1 | 2026-06-06 | active | no `types` field in package.json (ESM) | OK: `kmeans(data,2,{seed:1})` | https://www.npmjs.com/package/ml-kmeans |
| ml-pca | 4.1.1 | 2022-11-11 | stale | bundled | OK: explained variance | https://www.npmjs.com/package/ml-pca |
| ml-random-forest | 2.1.0 | 2022-01-27 | stale | bundled | OK with >= 2 features. With 1 feature it throws `column indices are out of range` (also with `maxFeatures:1`): a limit of the lib, not Bun | https://www.npmjs.com/package/ml-random-forest |
| ml-cart | 2.1.1 | 2022-01-14 | stale | no | transitive OK | https://www.npmjs.com/package/ml-cart |
| ml-logistic-regression | 2.0.0 | 2020-05-03 | abandoned | no | not probed | https://www.npmjs.com/package/ml-logistic-regression |
| ml-naivebayes | 4.0.0 | 2019-06-29 | abandoned | no | not probed (naive Bayes by hand is 15 lines, see section 2) | https://www.npmjs.com/package/ml-naivebayes |
| ml-confusion-matrix | 2.0.0 | 2023-01-24 | stale | bundled | not probed | https://www.npmjs.com/package/ml-confusion-matrix |
| isolation-forest | 0.0.9 | 2021-08-01 | abandoned, single maintainer | bundled | OK: scores 0.35 (inlier) vs 0.74 (outlier 50 among ~1) | https://www.npmjs.com/package/isolation-forest |
| ml-isolation-forest | 0.1.0 | 2022-01-26 | abandoned | not checked | not probed | https://www.npmjs.com/package/ml-isolation-forest |
| isolation-forest-ts | 1.0.0 | 2026-08-31 | new, unknown quality | not checked | not probed | https://www.npmjs.com/package/isolation-forest-ts |
| vega | 6.4.3 | 2026-12-16 | active | bundled | OK: headless `new vega.View(vega.parse(spec),{renderer:'none'}).toSVG()` returned a 9,759-char SVG, no canvas needed | https://www.npmjs.com/package/vega |
| vega-lite | 6.5.0 | 2026-10-08 | active | yes (via vega-lite types, not verified) | OK: `vl.compile(spec).spec` | https://www.npmjs.com/package/vega-lite |
| vega-cli | 6.4.3 | 2026-12-16 | active | n/a | NOT recommended: depends on native `canvas` (PNG output). Not installed. | https://www.npmjs.com/package/vega-cli |
| @observablehq/plot | 0.6.19 | 2026-11-05 | active | bundled | not probed; needs a DOM (jsdom) to emit SVG | https://www.npmjs.com/package/@observablehq/plot |
| d3-array | 3.2.5 | 2026-11-03 | active | no | not probed | https://www.npmjs.com/package/d3-array |

Findings for the agent design:
- Recommended default set: `papaparse` (or `csv-parse`) + `simple-statistics` + `ml-matrix` + `ml-kmeans` + `vega`/`vega-lite` (SVG). `nodejs-polars` and `arquero` are optional for large tables.
- Charts without a browser: Vega-Lite spec -> `vega.View` with `renderer:'none'` -> `toSVG()`. PNG needs `canvas` (native) or an external rasterizer: not verified; SVG is the portable output. Plain hand-written SVG also works for a few chart types.
- Random forest, isolation forest, logistic regression: libs exist but are stale. Because every result must be proven by executed code, the agent should write a differential test (lib vs a hand reference, or vs a stdlib implementation) and report the lib version used. Isolation forest in particular is a ~60-line algorithm (Liu, Ting, Zhou 2008) that the agent can implement and seed itself.
- `ml-kmeans` takes a `seed` option (probe used it); `ml-random-forest` takes `seed` (probe used it): reproducibility is available.

## 2. Python stdlib route (system python3 3.9.6)

Checked with `python3 -I -c "import statistics..."` on 3.9.6:

| Item | Present in 3.9 |
|---|---|
| `statistics.fmean`, `quantiles`, `NormalDist`, `geometric_mean`, `multimode` | yes |
| `statistics.correlation`, `linear_regression`, `covariance` | NO (added in 3.10); write Pearson and OLS by hand |
| `csv`, `json`, `random.Random(seed)`, `math`, `collections`, `hashlib` | yes |

Executed probe (`stdlib_probe.py`, 3.9.6, `python3 -I`), results:
- Anscombe sets I and IV: mean_x 9, var_x 11, mean_y 7.501, var_y 4.127 / 4.123, r 0.816 / 0.817, OLS y = 3.0 + 0.5x. Matches the published figures (mean y 7.50, var y 4.125 +-0.003, r 0.816, y = 3.00 + 0.500x; https://en.wikipedia.org/wiki/Anscombe%27s_quartet).
- Modified z-score (0.6745*(x-median)/MAD > 3.5) flags the single spike in a 10-point series (index 7); EWMA lambda 0.3 computed.
- Gaussian naive Bayes by hand on UCI Iris with a seeded 100/50 split: holdout accuracy 0.94 vs majority baseline 0.35 (seed `random.Random(0)`).
- k-means by hand with one random init (seed 1) landed in a poor local minimum (cluster sizes 24/30/96 vs the true 50/50/50 species). Honest limit: a hand k-means must use k-means++ or several restarts and report inertia. This is exactly the kind of result the agent must not present as good without checking.

Feasible in stdlib: robust z/MAD, EWMA, quantile/IQR, rolling windows, Pearson/OLS, k-means (with restarts), Gaussian naive Bayes, seeded train/test split and k-fold, precision/recall/F1/PR-curve/average precision, log parsing with `re`. Not practical: forests on big data, SVD/PCA at scale (needs numpy), seasonal decomposition (statsmodels).

## 3. uv tier (optional, heavy libraries only)

PyPI, 2026-12-17. Python minimum from `requires_python`.

| Package | Latest | Uploaded | requires_python | URL |
|---|---|---|---|---|
| numpy | 2.5.5 | 2026-11-15 | >=3.12 | https://pypi.org/project/numpy/ |
| scipy | 1.18.1 | 2026-08-21 | >=3.12 | https://pypi.org/project/scipy/ |
| pandas | 3.1.2 | 2026-11-30 | >=3.11 | https://pypi.org/project/pandas/ |
| polars | 2.2.0 | 2026-11-24 | >=3.11 | https://pypi.org/project/polars/ |
| scikit-learn | 1.10.0 | 2026-12-09 | >=3.12 | https://pypi.org/project/scikit-learn/ |
| statsmodels | 0.15.0 | 2026-08-27 | >=3.10 | https://pypi.org/project/statsmodels/ |
| pyod | 3.6.10 | 2026-12-17 | >=3.9 | https://pypi.org/project/pyod/ |
| matplotlib | 3.11.2 | 2026-09-11 | >=3.11 | https://pypi.org/project/matplotlib/ |

Notes:
- Without uv, the system python3 is 3.9.6, below every minimum above except pyod (>=3.9, but it needs numpy/scipy/scikit-learn, which are not installable on 3.9 at these versions). So the uv tier means "uv fetches a managed Python >=3.12", and the PEP 723 header must say `requires-python = ">=3.12"` for the sklearn/numpy/scipy stack.
- Existing project issue (SubagentStart context): `uv-tier.md` uses `requires-python = ">=3.12"` with statsmodels + numpy. Consistent with the table: statsmodels alone needs >=3.10, numpy 2.5.5 needs >=3.12.
- This means a Bun-first agent should state "not verified" for sklearn-only methods when uv is absent, as the recorded decision says.

## 4. Methods, with sources

| Topic | Rule the agent must apply | Source |
|---|---|---|
| Leakage | Split into train/test first, before any preprocessing; never `fit`/`fit_transform` on test data; use a `Pipeline` so fitting happens on the training fold only | https://scikit-learn.org/stable/common_pitfalls.html (12.2.1, 12.2.2, read 2026-12-17) |
| Preprocessing consistency | Apply the same fitted transform to test and production data | same page, 12.1 |
| Holdout, hyperparameter overfit | Tuning on the test set leaks it; keep a separate validation set or use cross-validation | https://scikit-learn.org/stable/modules/cross_validation.html |
| Time series CV | Use time-ordered splits (training set is always before the test fold); `TimeSeriesSplit` training sets are supersets of earlier ones; never shuffle logs | https://scikit-learn.org/stable/modules/generated/sklearn.model_selection.TimeSeriesSplit.html |
| Baselines | Always report a majority-class / naive baseline (probe: 0.94 accuracy vs 0.35 baseline) | probe (own execution); scoring guidance https://scikit-learn.org/stable/modules/model_evaluation.html |
| Imbalanced metrics | Prefer precision, recall, PR curve and average precision over accuracy; AP = sum (R_n - R_{n-1}) P_n, not interpolated; trapezoid area under the PR curve "can be too optimistic" | https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html |
| Outlier vs novelty | Outlier detection = training data contains anomalies; novelty detection = clean training data and new points scored. Anomaly label -1, inlier 1; `contamination` sets the threshold | https://scikit-learn.org/stable/modules/outlier_detection.html |
| Robust z / MAD | Plain z-score is misleading for small n (max is (n-1)/sqrt(n)); modified z M = 0.6745 (x - median)/MAD; label |M| > 3.5 as potential outliers (Iglewicz and Hoaglin); this is labeling, not proof of error; assumes roughly normal data | https://www.itl.nist.gov/div898/handbook/eda/section3/eda35h.htm |
| EWMA | EWMA_t = lambda*Y_t + (1-lambda)*EWMA_{t-1}; lambda usually 0.2-0.3 (Hunter 1986), small lambda detects small gradual drift, lambda=1 degrades to Shewhart | https://www.itl.nist.gov/div898/handbook/pmc/section3/pmc324.htm |
| Isolation forest | Available in scikit-learn (`sklearn.ensemble.IsolationForest`) and as stale npm packages; page was fetched but only navigation text returned, so its parameters are NOT verified here | https://scikit-learn.org/stable/modules/generated/sklearn.ensemble.IsolationForest.html |
| Seasonal baselines | Baseline per hour-of-week bucket (median + MAD per bucket), then robust z against that bucket; statsmodels STL/seasonal decomposition in the uv tier | convention, not verified against an official page |
| Drift | Compare a reference window to a current window per feature: two-sample KS test (`scipy.stats.ks_2samp`, uv tier) or, in stdlib, a hand-written KS statistic / population stability index on fixed bins | scipy page fetched but only navigation text returned: parameters NOT verified; PSI is an industry convention with no official source found |
| Log parsing | Failed logins: regex on auth log lines, count per source IP per sliding window, flag by robust z against that IP population or a per-hour baseline; rate spikes: EWMA or MAD on per-minute counts | method derived from the sources above; no single official source |
| Reproducibility | Fixed seeds (`random.Random(seed)`, `random_state`, `seed` option of ml-kmeans and ml-random-forest), pinned package versions, input checksum recorded, split indices recorded | scikit-learn common pitfalls (random_state), probe runs |

Pointers worth adding in the skill but not fetched here: scikit-learn "Controlling randomness" section of common pitfalls; NIST handbook section 6.3.2.4 for EWMA control limits.

## 5. Public datasets for test vectors

| Dataset | Licence | Stable URL | Checksum (measured 2026-12-17) | Notes |
|---|---|---|---|---|
| UCI Iris (`iris.data`) | CC BY 4.0 (stated on the UCI page) | https://archive.ics.uci.edu/ml/machine-learning-databases/iris/iris.data (also https://archive.ics.uci.edu/dataset/53/iris) | sha256 `6f608b71a7317216319b4d27b4d9bc84e6abd734eda7872b71a458569e2656c0`, 4,551 bytes; file ends with two newlines (an empty last line, so `wc -l` shows 151, 150 data rows) | UCI states samples 35 and 38 differ from Fisher's article; the file is the UCI version, not Fisher's. A blank trailing line must be skipped by the parser (the probe did). |
| UCI Iris zip | same | https://archive.ics.uci.edu/static/public/53/iris.zip | sha256 `d11fe30213d36434a0879aab7cb00ce3c812eb7ba2495874438abff7b7b762e9`, 3,738 bytes | the zip may be re-generated by UCI; prefer the raw file or embed the data |
| Anscombe's quartet | 1973 data (Anscombe, The American Statistician 27(1), pp. 195-199; cited at https://www.itl.nist.gov/div898/handbook/eda/section4/eda43.htm); 44 numbers, small enough to embed. Copyright status of the numbers not verified by a licence text | https://en.wikipedia.org/wiki/Anscombe%27s_quartet | embed the 4x11 values in the repo and test against the published summary statistics (mean x 9, var x 11, mean y 7.50, var y 4.125 +-0.003, r 0.816, y = 3.00 + 0.500x). Probe reproduced sets I and IV | best test vector: no download, no checksum drift |

Recommendation for test vectors: embed Anscombe (44 values) and, for Iris, either embed the 150 rows or fetch and verify the sha256 above before use. For security demos generate synthetic logs with a seeded generator (no real data, no licence question).

## Suggestions

- Suggestion: ship a tiny `scripts/` helper set (robust-z, EWMA, seeded split, PR/AP metrics, k-means with restarts) in TS and in stdlib Python 3.9, each proven against Anscombe/Iris and a fixed seed -> gain: the agent never depends on stale `ml-*` packages for the common 80%.
- Suggestion: have the agent always print a "baseline + seed + data checksum" header with every model result -> gain: prevents the leakage and cherry-picking failures the sklearn pitfalls page lists.
- Suggestion: for the cyber-security app, prefer per-source-IP and per-hour-of-week robust baselines over ML first; add isolation forest only when a labeled or replayed incident set exists to measure precision/recall -> gain: explainable alerts and a measurable false-positive rate.

## Not verified

- sklearn `IsolationForest` and `scipy.stats.ks_2samp` pages: only navigation text came back; parameters, defaults and scoring semantics not read.
- Types availability of vega-lite and papaparse (`@types/papaparse`) not confirmed.
- PNG rendering without a browser or native canvas: not tested.
- `nodejs-polars` on Linux and Windows under Bun: only macOS arm64 probed (prebuilt packages exist per `optionalDependencies`).
- `ml-logistic-regression`, `ml-naivebayes`, `ml-confusion-matrix`, `ml-isolation-forest`, `isolation-forest-ts`, `d3-array`, `@observablehq/plot`: registry data only, no execution.
- Python uv tier: versions and `requires_python` read from PyPI, no package installed or executed.
- Seasonal-baseline and PSI methods: no official source found.
- Anscombe data values were typed from memory and checked by computing the published summary statistics (matches to the published precision for sets I and IV; sets II and III not computed).

## Residue

Scratchpad, evidence only (nothing outside it):
- `/private/tmp/claude-501/s/659882058226/scratchpad/ds-probe/` (package.json, bun.lock, node_modules, t.mjs, t3.mjs)
- `/private/tmp/claude-501/s/659882058226/scratchpad/dl/` (iris.data.raw, iris.data, iris.zip, stdlib_probe.py)
