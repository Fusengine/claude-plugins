---
name: window-size-classes
description: "Canonical Android window size classes (dp) for choosing the mockup width and adaptive layout behavior, plus the Android 16/17 large-screen and edge-to-edge rules."
when-to-use: "Picking which device class to mock up for, or deciding when a layout must adapt (phone vs foldable vs tablet)."
keywords: android, window-size-classes, breakpoints, adaptive, dp, tablet, foldable, edge-to-edge
priority: critical
related: ../SKILL.md
---

# Window Size Classes

Source: https://developer.android.com/develop/adaptive-apps/guides/use-window-size-classes.
Read 2026-12-12. Status: verified. Material now calls them "breakpoints", with the same
width values (https://m3.material.io/foundations/layout/breakpoints/overview).

| Class | Width (dp) | Height (dp) |
|---|---|---|
| Compact | < 600 | < 480 |
| Medium | 600–839 | 480–899 |
| Expanded | 840–1199 | ≥ 900 |
| Large | 1200–1599 | — |
| Extra Large | ≥ 1600 | — |

Width usually decides. Check height too for a phone in landscape: the width can be Medium
or more while the height is Compact, and two panes are then not practical.

## Frame sizes

Reference devices of Compose previews (`Devices` and `PreviewScreenSizes` in
`androidx.compose.ui:ui-tooling-preview` 1.13.1):

| Frame (dp) | Device | Width class |
|---|---|---|
| 411 × 891 | Phone | Compact |
| 673 × 841 | Unfolded foldable | Medium |
| 800 × 1280 | Tablet, portrait | Medium |
| 891 × 411 | Phone, landscape | Expanded, with Compact height |
| 1280 × 800 | Tablet, landscape | Large |
| 1920 × 1080 | Desktop | Extra Large |

No reference device gives a tall Expanded window. Choose a width between 840 and 1199dp
and record it in the spec as a project choice.

The class describes the window, not the device: split screen, desktop windowing and
folding all change it at runtime. In Compose it comes from `currentWindowAdaptiveInfoV2()`
(Material 3 adaptive 1.3.0, which deprecates `currentWindowAdaptiveInfo()`).

## Platform rules that shape the mockup

- **No orientation lock on large screens.** For apps targeting Android 16 (API level 36)
  or higher, orientation, resizability and aspect-ratio limits are ignored on displays
  with a smallest width of 600dp or more. Android 16 allowed a temporary opt-out; apps
  targeting Android 17 (API level 37) no longer have it. Exceptions: games, smaller
  screens, and users who choose the app's default behavior in the aspect-ratio settings.
  Sources: https://developer.android.com/about/versions/16/behavior-changes-16 and
  https://developer.android.com/about/versions/17/changes/ff-restrictions-ignored.
- **Edge-to-edge.** Apps targeting API level 36 or higher can no longer opt out on
  Android 16 or higher: draw backgrounds and scrolling content behind the system bars, and keep tappable
  elements out of the system insets. Source:
  https://developer.android.com/about/versions/16/behavior-changes-16 and
  https://developer.android.com/design/ui/mobile/guides/layout-and-content/edge-to-edge.

## Rule
Mock up at the dp width matching the target class, not an arbitrary "mobile" breakpoint.
A layout intended to adapt (e.g. list-detail) should be mocked at both Compact and
Expanded to show the adaptive behavior in the handoff spec. A "portrait only" phone
design still needs an Expanded answer, because large screens ignore the lock.
