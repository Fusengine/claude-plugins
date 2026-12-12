---
name: shape-scale
description: "Canonical Material 3 shape/corner-radius scale (dp), ten steps from None to Full — the only source of border-radius values for Android mockups."
when-to-use: "Choosing corner-radius values for any shape in an Android mockup."
keywords: android, material3, shape, corner-radius, dp
priority: critical
related: ../SKILL.md, type-scale.md
---

# Shape Scale (Corner Radius)

Source: https://m3.material.io/styles/shape/corner-radius-scale (scale) and the `Shapes`
class of Compose Material 3 1.5.0 (names). Read 2026-12-12. Status: verified.

| Size | Radius (dp) | Compose name |
|---|---|---|
| None | 0 | `RectangleShape` |
| Extra Small | 4 | `MaterialTheme.shapes.extraSmall` |
| Small | 8 | `MaterialTheme.shapes.small` |
| Medium | 12 | `MaterialTheme.shapes.medium` |
| Large | 16 | `MaterialTheme.shapes.large` |
| Large Increased | 20 | `MaterialTheme.shapes.largeIncreased` |
| Extra Large | 28 | `MaterialTheme.shapes.extraLarge` |
| Extra Large Increased | 32 | `MaterialTheme.shapes.extraLargeIncreased` |
| Extra Extra Large | 48 | `MaterialTheme.shapes.extraExtraLarge` |
| Full | fully rounded | `CircleShape` |

`MaterialTheme.shapes.none` and `.full` exist only from 1.6.0-alpha02 (preview).

## Component defaults (Compose Material 3 1.5.0)

| Component | Size |
|---|---|
| Button (round, the default) | Full |
| Chip | Small |
| Card | Medium |
| Dialog | Extra Large |
| Bottom sheet | Extra Large, top corners only |
| FAB / medium FAB / large FAB | Large / Large Increased / Extra Large |

## Rule
Pick radius values from this scale only — no arbitrary border-radius. Start from the
component default and move to another step only for a stated reason. Avoid large or full
corners on information-dense components such as cards. For nested rounded shapes, inner
radius = outer radius − padding, the one case where a value may fall off the scale.
