---
name: exa-queries
description: Optimized Exa search queries for Claude Code community monitoring
when-to-use: When searching for community feedback about Claude Code
keywords: exa, search, queries, community, sentiment, feedback
priority: high
related: templates/pulse-report.md
---

# Exa Query Reference

`web_search_exa` takes a `query` that describes the page you want, and an `objective` that says which results rank first, which to exclude and what to extract. It is not a keyword engine: write a sentence, not `OR` lists.
Replace `{month} {year}` with the current ones.

## Update Tracking

```
article announcing or explaining a recent Claude Code release, {month} {year}
Anthropic announcement of a Claude Code update, {month} {year}
post explaining a Claude Code breaking change and how to migrate
```

## Bug Reports

```
GitHub issue or forum post about a Claude Code bug or regression, {month} {year}
developer explaining that Claude Code hooks stopped working after an update
Claude Code plugin that fails to load, with the error message
```

## Community Experience

```
developer review of Claude Code after daily use
lessons learned from developing a Claude Code plugin
tutorial on writing Claude Code hooks
experience report on Claude Code agent teams and subagents
```

## Feature Requests

```
feature request for Claude Code with user discussion
post about limitations or missing features in Claude Code
```

## Competitor Comparison

```
comparison of Claude Code and Cursor, {year}
comparison of Claude Code, Windsurf and GitHub Copilot
developer explaining why they switched to or from Claude Code
```

## Deep Mode Prompt

Use it as the `objective` of several `web_search_exa` calls, one per topic:
```
Analyze recent community feedback about Claude Code CLI tool.
Focus on: plugin system changes, hooks API stability,
breaking changes reported by developers, and overall
developer satisfaction trends in the last 30 days.
```

## Query Tips

- Include the current month and year when freshness matters, then check the date on the page
- One topic per query; run several queries rather than one broad one
- Name preferred sources in `objective` (GitHub issues, Hacker News, Reddit, engineering blogs)
