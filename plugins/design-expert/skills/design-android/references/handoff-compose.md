---
name: handoff-compose
description: "Format for the Compose-ready handoff spec — target versions, theme mappings, spacing, sizing, states, elevation, motion, and RTL-safe start/end direction. This is the deliverable an Android developer implements from."
when-to-use: "Writing the final handoff document after the Android mockup is built."
keywords: android, handoff, compose, spec, material3, motion, rtl
priority: critical
related: ../SKILL.md, color-roles.md, type-scale.md, shape-scale.md, window-size-classes.md
---

# Compose Handoff Spec Format

## Versions the names below refer to

Read 2026-12-12. Re-read the release notes before quoting a version in a spec.

| Item | Stable | In preview | Source |
|---|---|---|---|
| Compose Material 3 | 1.5.0 (2026-11-18) | 1.6.0-alpha02 (2026-12-02) | https://developer.android.com/jetpack/androidx/releases/compose-material3 |
| Compose BOM | 2026.12.00 (maps to Material 3 1.5.0) | — | https://developer.android.com/develop/ui/compose/bom/bom-mapping |
| Material 3 adaptive | 1.3.0 | 1.4.0-alpha03 | https://developer.android.com/jetpack/androidx/releases/compose-material3-adaptive |
| Android | 17 (API level 37), released 2026-06-16 | 18 Beta 1 (API level 38, 2026-12-03) | https://android-developers.googleblog.com/2026/06/Android-17.html, https://developer.android.com/about/versions/18/release-notes |

The Expressive theme, Emphasized type styles, increased shapes, motion scheme and medium
FAB are public and stable in 1.5.0. They are not public in 1.4.0: a project still on 1.4.0
needs the baseline equivalents. `LoadingIndicator` and `MaterialShapes` are still experimental in
1.5.0; say so in the spec when the design uses them.

## Required sections

1. **Color** — every color mapped to `MaterialTheme.colorScheme.*` via the role names in
   `color-roles.md`. Never a raw hex/RGB value.
2. **Typography** — every text element mapped to `MaterialTheme.typography.*` via the
   role names in `type-scale.md`.
3. **Shape** — every corner radius mapped to `MaterialTheme.shapes.*` via
   `shape-scale.md`. None and Full have no `shapes` property in 1.5.0: name
   `RectangleShape` and `CircleShape`. For a nested inner radius that falls off the scale,
   give the dp value and the formula.
4. **Spacing** — a custom spacing scale in dp, aligned to the 4/8dp grid, referencing
   `design-system.md`'s density profile.
5. **Sizing** — explicit per element (fixed dp / wrap-content / fill).
6. **States** — disabled, hovered, focused, pressed, dragged where it applies. State
   layers use the content color at 8% (hover), 10% (focus), 10% (press), 16% (drag)
   (https://m3.material.io/foundations/interaction/states/state-layers). Disabled text and
   icons are at 38%; disabled container opacity depends on the component (10% for a filled
   button, 38% for a filled card), so refer to the component default. Name the
   **elevation level** (0–5) at rest and any change per state. Separate surfaces with
   tonal `surface*` roles first, and add a shadow only where it is needed; do not ask for
   a surface-tint overlay, which is deprecated.
7. **Motion** — the scheme (`MotionScheme.expressive()` or `MotionScheme.standard()`) and,
   per animation, the token: `defaultSpatialSpec()`, `fastSpatialSpec()`,
   `slowSpatialSpec()` for position, size, rotation and corners; `defaultEffectsSpec()`,
   `fastEffectsSpec()`, `slowEffectsSpec()` for color and opacity.
   `MaterialTheme` defaults to standard, `MaterialExpressiveTheme` to expressive.
8. **Direction** — always **start/end**, never left/right, so the layout mirrors
   correctly under RTL locales.
9. **Adaptive behavior** — what changes per window size class and what sits behind the
   system bars, per `window-size-classes.md`.

## Rule
If an Android developer has to guess a value or a direction, the spec is incomplete — go
back and name it, and use start/end consistently throughout.
