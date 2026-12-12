---
name: color-roles
description: "Canonical Material 3 color roles (accent, error, surface, outline, inverse, add-on) — the only source of color-role names for Android mockups."
when-to-use: "Mapping design-system.md OKLCH tokens to Material 3 color roles for a mockup or handoff spec."
keywords: android, material3, expressive, color, roles, dynamic-color
priority: critical
related: ../SKILL.md, type-scale.md
---

# Material 3 Color Roles

Source: https://m3.material.io/styles/color/roles (roles and usage) and the `ColorScheme`
class of Compose Material 3 1.5.0 (property names). Read 2026-12-12. Status: verified.

## Roles

| Group | `MaterialTheme.colorScheme.*` names |
|---|---|
| Primary | `primary`, `onPrimary`, `primaryContainer`, `onPrimaryContainer` |
| Secondary | `secondary`, `onSecondary`, `secondaryContainer`, `onSecondaryContainer` |
| Tertiary | `tertiary`, `onTertiary`, `tertiaryContainer`, `onTertiaryContainer` |
| Error | `error`, `onError`, `errorContainer`, `onErrorContainer` |
| Surface | `surface`, `onSurface`, `onSurfaceVariant` |
| Surface containers, lowest to highest emphasis | `surfaceContainerLowest`, `surfaceContainerLow`, `surfaceContainer` (default), `surfaceContainerHigh`, `surfaceContainerHighest` |
| Outline | `outline` (important boundaries), `outlineVariant` (dividers, decoration) |
| Inverse | `inverseSurface`, `inverseOnSurface`, `inversePrimary` |
| Scrim | `scrim`, applied at 32% opacity |

Add-on roles, which most products do not need:

- Fixed accents, same tone in light and dark: `primaryFixed`, `primaryFixedDim`,
  `onPrimaryFixed`, `onPrimaryFixedVariant`, mirrored for `secondary` and `tertiary`.
  Avoid them where contrast matters.
- `surfaceBright` and `surfaceDim`.

Material counts 45 roles: the 44 above plus Shadow, which has no `ColorScheme` property in
Compose 1.5.0. Name the elevation level instead.

`ColorScheme` also exposes `background`, `onBackground`, `surfaceVariant` and
`surfaceTint`. They are not on the Material roles page: use the `surface*` roles
instead. Surface tint is deprecated
(https://m3.material.io/styles/elevation/tokens).

## Where the values come from

A source color generates five key colors (primary, secondary, tertiary, neutral, neutral
variant), then tonal palettes, then the roles. The source is hand-picked, taken from
in-app content, or, with dynamic color on Android 12 and above, taken from the wallpaper.
Error roles are static by default: they ignore the source color but still change between
light and dark theme. Detail:
https://m3.material.io/styles/color/system/how-the-system-works.

## Rule
Every color in the mockup and handoff spec references one of these roles — never a raw
hex/RGB value. In the handoff spec this maps directly to `MaterialTheme.colorScheme.*`.

Use roles in their intended pairs (`onX` on `X`). Material's pairs provide a minimum
contrast of 3:1 only, so check body text against 4.5:1 separately.
