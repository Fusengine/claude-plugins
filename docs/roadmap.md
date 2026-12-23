# Roadmap

Outcomes only. Reasons and owner decisions: `docs/decisions/` (history before the switch: `docs/decisions.md`). Shipped versions: `CHANGELOG.md`.

## Done

Release 1, refreshed skills:

- Skills and agents brought up to current versions and patched minimums, DevOps included.
- Wrong or invented code examples corrected against the published packages (Next.js, Better Auth, Prisma, React, Astro, TanStack Start and others).
- Translations taught as JSON files, one per language in each module.
- One modular code layout, with the same interface locations, across the rules and the SOLID skills.
- Pages copied from the Prisma site removed; the `prisma-7` skill keeps its own references.
- Four check scripts in `scripts/check/`: skills, packages, snippets, private data.
- Personal information replaced by fictional examples in the published files.

Release 2, common rules and tools:

- Common rules: one challenger pass per delivery, self-verification, residue cleanup.
- Commit protections: no commit on a protected branch, no merge with a failed check.
- Reusable project scripts and the `connect-tool` skill.
- Treg offered in the installer's MCP server list.
- Decisions journal as a JSON index, with one text file per decision, and a check for it.
- Emphasis capitals removed from agents and skills.
- Coherence review of the template, rules, skills, agents and hook texts, and its fixes.
- Repetitions removed from the CLAUDE.md template.
- Digital marketing plugin (`fuse-marketing`): one agent and 15 skills for Meta, TikTok, YouTube, LinkedIn and Google Ads, accounts connected through Treg, acting on the user's request by default.
- Treg available to the other agents that need external data.
(PRD: release-2-finish)

Commit cycle cleanup:

- Automatic cleanup at the end of the commit cycle: new agent `fuse-ai-pilot:cleaner` (Sonnet) moves the mandate's residue and its merged worktree to the Trash and asks one question on any doubt; the commit agent syncs main after every merge. (PRD: commit-cycle-cleaner)

Science plugin:

- Science plugin (`fuse-science`): 2 agents (`math-physics-expert`, `data-scientist`) and 15 skills; every result proven by executed code, Bun first, Python standard library (`python3`) second, uv optional.
  - Math side, 11 skills: exact computation, algorithms, numerics, units and geodesy, physics simulation, optimization, differential testing, security math, accounting, statistics and forecasting, signals and sensors.
  - Data side, 4 skills: data preparation, anomaly detection, simple ML with honest evaluation, traceable reports.
(PRD: fuse-science)
(PRD: data-scientist)

TypeScript, Hermes and Next.js refresh:

- TypeScript skills at 7.1, Hermes skills at Hermes Agent 1.0.7.
- Next.js skills at the December 2026 patched minimums (16.5.2, or 15.5.31 on 15.x); session and proxy examples corrected and run in a real app.
- Prisma 7 and TanStack Start examples corrected.
- Wrong examples found while porting to Codex corrected in the Astro (login now checks a real session, not the mere presence of a cookie), React and TanStack Start skills, each run in a real app or on a real file.
- Motion review-pack script no longer empties a folder it did not create.
(PRD: refresh-ts-hermes-next)

Planning without an MCP server:

- `sequential-thinking` removed from the agents, the skills, the common rule and the installer's MCP catalog (23 servers).
- `prompt-engineer` asks for the answer, then its evidence, instead of written-out thinking; the prefill example, rejected by Claude 4.6 and later, is removed.

## In progress

Separate work:

- Persistent memory plugin.

## Next

- After the marketplace sync, rerun sniper several times in fresh sessions to check whether the `[reasoning_extraction]` refusals stop; their link with `sequential-thinking` is unproven.
- Port `fuse-science` (both agents, `math-physics-expert` and `data-scientist`, and their 15 skills) to Codex, Kimi and Cursor.
- On hold, in the harness: `/watch` repair and the contradicting hook texts.
- Release 4:
  - Blind skill evaluation (no skill, old, new) with a broken-reference check.
  - Learning from the owner's corrections, one rule with its reason.
  - UI stress test with realistic worst-case data.
  - Animation interruption test.
  - Apple Pay and payment-mark code audit.
