---
name: community-pulse
description: "Use when gauging community sentiment, bug reports, or feature requests about Claude Code via Exa search."
argument-hint: "[--deep] [topic]"
user-invocable: true
---

<objective>
Gathers and analyzes community feedback about Claude Code — real-world usage patterns, bug reports, and feature requests from blogs, forums, and social media — using Exa search tools. Two modes: quick (default, `web_search_exa` for recent mentions) or deep (`--deep`, every category plus full-page reads). Searches five priority categories (updates, bugs, plugins, comparisons, tips), classifies each result's sentiment (positive/neutral/negative), and reports actionable insights with sources.
</objective>

# Community Pulse Skill

## Overview

Gathers and analyzes community feedback about Claude Code using Exa search tools.

## Modes

- **Quick** (default): Exa `web_search_exa` for recent mentions
- **Deep** (--deep): every category with `web_search_exa`, then the best pages read in full with `web_fetch_exa`, or `browser_fetch_batch` when the Exa connection does not offer it

Deprecated by Exa but still served when the connection URL requests them, so not used here: `get_code_context_exa`, `deep_researcher_start`, `deep_researcher_check`, `company_research_exa`, `linkedin_search_exa`.

## Search Categories

| Category | Exa Query | Priority |
|----------|-----------|----------|
| Updates | `article about a recent Claude Code release, {month} {year}` | HIGH |
| Bugs | `developer reporting a Claude Code bug or regression, {month} {year}` | HIGH |
| Plugins | `experience report on writing Claude Code plugins or hooks` | MEDIUM |
| Comparison | `comparison of Claude Code with Cursor or Windsurf` | LOW |
| Tips | `blog post on Claude Code workflow and best practices` | MEDIUM |

## Workflow

1. **Search** using category-specific Exa queries
2. **Filter** for recent results (last 30 days); check the date on the page when Exa returns none
3. **Analyze** sentiment (positive/neutral/negative)
4. **Extract** actionable insights
5. **Report** with sources and recommendations

## Sentiment Classification

| Signal | Classification |
|--------|---------------|
| "love", "amazing", "game changer" | Positive |
| "update", "released", "changed" | Neutral |
| "broken", "bug", "regression", "worse" | Negative |

## References

- [Exa Queries Reference](references/exa-queries.md)
- [Pulse Report Template](references/templates/pulse-report.md)
