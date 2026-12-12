---
name: design-android
description: "Use when designing an Android screen or flow — deliverable is a device-framed HTML mockup and developer handoff spec, never Compose code."
when-to-use: "Designing an Android screen or flow — the deliverable is a device-framed HTML mockup and a handoff spec for an Android developer to implement, not working Compose."
keywords: android, material3, expressive, compose, handoff, mockup, window-size-classes, elevation, fab, motion
priority: critical
related: design-method, design-system, design-review
---

<objective>
Produces Android mockups and developer handoff specs: mapping design tokens to the Material 3 Expressive type scale (baseline plus the parallel Emphasized set), the full color-role system (including the surface-container ramp and dynamic color), elevation tokens, the shape scale, window size classes, FAB sizes, and spring motion tokens.

The deliverable is a device-framed HTML mockup at the target window size class plus a Compose-ready handoff spec (colors, typography, shapes, spacing, states, elevation, motion). This skill never writes Jetpack Compose code — implementation is left to an Android developer.
</objective>

## Design Android — Mockup and Handoff, Not Code

### When
After `design-system` tokens exist. This skill never writes Jetpack Compose — it produces
a static HTML mockup at exact device dimensions plus a spec an Android developer implements.

### Input
- `design-system.md` — OKLCH palette, typography direction, motion personality.
- The screen/flow to mock up and the target window size class.

### Steps

1. **Map tokens to Material 3 type roles.** `references/type-scale.md` gives the 15-role
   baseline scale (displayLarge 57/64sp … labelSmall 11/16sp, Roboto). Material 3
   Expressive adds a parallel **15-role Emphasized set** on top (30 roles total) for
   stronger visual rhythm — use baseline by default, reach for Emphasized on selection,
   actions and headlines, or when the tone from `design-method` calls for it. Source:
   https://m3.material.io/styles/typography/type-scale-tokens.
2. **Map tokens to Material 3 color roles.** `references/color-roles.md` lists the **45 roles**:
   accents, error, surface and its five-level **surface-container ramp**, outline,
   inverse, and the add-on fixed/bright/dim roles. Error roles are **static** by default,
   not derived from the source color. With **dynamic color** (Android 12+) the other roles
   can come from the user's wallpaper, so the design must hold with a palette you did not
   pick. Source: https://m3.material.io/styles/color/roles.
3. **Map tokens to shapes.** `references/shape-scale.md` gives the ten steps from None to
   Full (never an arbitrary border-radius). Buttons default to **Full** (pill) unless a
   product reason calls for a smaller radius. Source:
   https://m3.material.io/styles/shape/corner-radius-scale.
4. **Apply elevation as tokens, not ad-hoc shadow.** 6 levels, **0 → 5**, mapping to
   **0 / 1 / 3 / 6 / 8 / 12dp**. Components rest at levels 0–3; levels 4 and 5 are for
   interaction such as hover and drag. Separate surfaces with **tonal difference** first
   (the `surface*` roles); add a shadow only to protect an element on a busy background or
   to invite interaction. Surface tint is **deprecated**. Sources:
   https://m3.material.io/styles/elevation/applying-elevation and
   https://m3.material.io/styles/elevation/tokens.
5. **Pick the window size class** from `references/window-size-classes.md` — mock up at
   the frame size it lists for the target window (phone/foldable/tablet/desktop). Large
   screens ignore orientation locks for apps targeting Android 16 and 17, so a phone
   design needs an Expanded answer too.
6. **Build the HTML mockup**: a device-frame `<div>` sized in dp-equivalent px, following
   the 4dp base / 8dp grid throughout, edge-to-edge behind the system bars.
7. **Verify touch targets and spacing**: 48×48dp minimum touch target, ≥ 8dp spacing
   between adjacent targets — see `references/touch-targets.md`.
8. **FAB: pick one of 3 sizes**, matched to the screen's primary-action weight. The small
   FAB is still available but **no longer recommended**; don't use it. Extended FABs come
   in the same three heights.

   | Size | Container | Corner | Icon | Compose |
   |---|---|---|---|---|
   | FAB | 56dp | 16dp | 24dp | `FloatingActionButton` |
   | Medium | 80dp | 20dp | 28dp | `MediumFloatingActionButton` |
   | Large | 96dp | 28dp | 36dp | `LargeFloatingActionButton` |

   Sources: https://m3.material.io/components/floating-action-button/overview (sizes to
   use) and Compose Material 3 1.5.0 `FloatingActionButtonDefaults` (values).
9. **Motion**: Material 3 uses **springs** (the motion physics system), which replace the
   earlier easing-and-duration tokens; those remain as a fallback and for transitions.
   Pick a scheme: **expressive** (overshoots, for most products) or **standard** (minimal
   bounce, for utilitarian ones). Then name a token per animation: spatial for movement,
   effects for color and opacity, each in fast, default or slow. Never write spring numbers
   by hand: the token carries them. Sources:
   https://m3.material.io/styles/motion/overview/how-it-works and
   https://m3.material.io/styles/motion/overview/specs.
10. **Write the handoff spec** per `references/handoff-compose.md`: colors →
    `MaterialTheme.colorScheme.*`, typography → `MaterialTheme.typography.*`, shapes →
    `MaterialTheme.shapes.*`, motion → `MaterialTheme.motionScheme.*`, custom spacing scale
    in dp, explicit sizing, states + elevation (name the elevation *level*, 0–5, not just
    "raised"/"flat"), and **start/end** (never left/right) for RTL correctness. That file
    also records which library versions these names belong to.

### Failure Handling
- Screenshot/preview tooling unavailable → describe the mockup in the handoff spec with
  exact dp values instead of blocking on a visual.
- A fact needed isn't in the references below → mark it "to reconfirm on
  developer.android.com / m3.material.io" in the output; never invent a number.

### Output
- Device-framed HTML mockup at the target window size class.
- `handoff.md` (or equivalent) with Compose theme mappings, spacing, sizing, states,
  elevation (level 0–5), motion tokens — ready for an Android developer.

### Next → `design-review` (mockup-scoped: screenshot the mockup, verify contrast, no
full site audit loop).

### References
| File | Purpose |
|------|---------|
| `references/type-scale.md` | **Canonical Material 3 type scale** — baseline and Emphasized sets |
| `references/shape-scale.md` | **Canonical shape/corner-radius scale** — None to Full, component defaults |
| `references/color-roles.md` | **Canonical Material 3 color roles** — full list, pairs, dynamic color |
| `references/window-size-classes.md` | **Canonical window size classes** + Android 16/17 large-screen and edge-to-edge rules |
| `references/touch-targets.md` | 48×48dp target + 8dp spacing |
| `references/handoff-compose.md` | Compose-ready handoff spec format + library versions |
