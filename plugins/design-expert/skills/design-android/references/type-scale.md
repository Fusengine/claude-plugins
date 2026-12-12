---
name: type-scale
description: "Canonical Material 3 type scale: 15 baseline styles (size, line height, tracking, weight) plus the 15 Emphasized styles added by Material 3 Expressive."
when-to-use: "Mapping design-system.md typography to Material 3 type roles for a mockup or handoff spec."
keywords: android, material3, typography, expressive, sp
priority: critical
related: ../SKILL.md, color-roles.md
---

# Material 3 Type Scale

Sources, read 2026-12-12: https://m3.material.io/styles/typography/type-scale-tokens (two
sets of 15 styles), https://developer.android.com/develop/ui/compose/designsystems/material3
(size and line height), Compose Material 3 1.5.0 type tokens (weight) and the 1.6.0-alpha02
release note (tracking). Status: verified.

## Baseline scale (Roboto, sp)

| Style | Size / line height | Tracking | Weight |
|---|---|---|---|
| `displayLarge` | 57 / 64 | -0.25 | 400 |
| `displayMedium` | 45 / 52 | 0 | 400 |
| `displaySmall` | 36 / 44 | 0 | 400 |
| `headlineLarge` | 32 / 40 | 0 | 400 |
| `headlineMedium` | 28 / 36 | 0 | 400 |
| `headlineSmall` | 24 / 32 | 0 | 400 |
| `titleLarge` | 22 / 28 | 0 | 400 |
| `titleMedium` | 16 / 24 | 0.15 | 500 |
| `titleSmall` | 14 / 20 | 0.1 | 500 |
| `bodyLarge` | 16 / 24 | 0.5 | 400 |
| `bodyMedium` | 14 / 20 | 0.25 | 400 |
| `bodySmall` | 12 / 16 | 0.4 | 400 |
| `labelLarge` | 14 / 20 | 0.1 | 500 |
| `labelMedium` | 12 / 16 | 0.5 | 500 |
| `labelSmall` | 11 / 16 | 0.5 | 500 |

Tracking is the Material value. Compose Material 3 1.5.0 (stable) ships slightly different
tracking for `displayLarge`, `titleMedium`, `bodyMedium`, `displayLargeEmphasized` and
`bodyLargeEmphasized`; 1.6.0-alpha02 corrects them.

## Emphasized styles
Material 3 Expressive (May 2025) adds 15 Emphasized styles, one per baseline style
(`displayLargeEmphasized` … `labelSmallEmphasized`, 30 styles in total). In the Compose
tokens they keep the size, line height and tracking above (after the 1.6.0-alpha02
tracking fix), with a heavier weight:

- 500 for display, headline, `titleLarge` and body
- 700 for `titleMedium`, `titleSmall` and label

The two sets are meant to be used together. Use baseline by default, and Emphasized for
selection, actions, headlines and editorial moments, more often when the tone from
`design-method` calls for a bolder rhythm. In Compose they are stable from Material 3
1.5.0.

## Rule
Reference styles by their Compose name in the handoff spec
(`MaterialTheme.typography.headlineLarge`), with sizes in sp, never px.
