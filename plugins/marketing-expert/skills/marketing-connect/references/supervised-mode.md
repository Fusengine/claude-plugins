---
name: supervised-mode
description: Option for users who want to approve each action - ask rules, a separate publishing connection, read-level connections, a Treg team policy, and the exact limits of each
when-to-use: Only when the user asks to approve publications, ad changes or reads before they happen
---

# Supervised Mode (Option)

Verified: 2026-12-12 | Refresh: 30d | Sources: https://code.claude.com/docs/en/permissions.md, https://code.claude.com/docs/en/settings-reference.md, https://code.claude.com/docs/en/settings.md, https://code.claude.com/docs/en/mcp.md, https://code.claude.com/docs/en/sub-agents.md, https://developers.facebook.com/documentation/development/permissions, https://github.com/superdesigndev/treg (`src/treg/mcp.py`, `src/treg/domain/governance/access.py`, `frontend/src/pages/TeamPage.vue`)

Off by default. Set it up only when the user asks for it, and record `Mode: supervised` in `marketing/accounts.md`. The default is [acting on request](acting-on-request.md).

In this mode the agent shows the [action record](templates/action-record.md) as a preview, waits for an explicit yes to that block, then acts. Any edit means a new preview. A refused prompt ends the action: report it and look for no other route.

## The layers, strongest first

| Layer | Enforced by | Limit |
|---|---|---|
| 1. Read levels at connection | The platform | Some levels are wider than their name ([connection-levels.md](connection-levels.md)) |
| 2. Team policy on `graph.facebook.com` | Treg, for every role, owner included | Set by a team admin. Effect on a live call not tested |
| 3. Publishing accounts in a second team, behind `treg-publish` | Treg and the platform | Depends on two sign-ins living side by side: unverified |
| 4. Ask rules | Claude Code | Below |
| 5. Preview and go | Nothing: guidance | The agent follows it |

Layer 4 is enough to approve each action. Layers 1 to 3 add protection if a rule is removed or answered by something else.

## Ask rules

Merge [settings-ask-rules.json](templates/settings-ask-rules.json) into the settings file; keep every key already there. Treg sends reads and writes through the same tools, `call` and `call_media`, and settings files skip `mcp__` rules that carry parameters, so **reads prompt too**.

**The rules must cover every place where the server is usable:**

| Scope of the server (`claude mcp get <name>`) | File |
|---|---|
| User: usable in all projects | `~/.claude/settings.json`, applied to every project on the machine |
| Local: usable in one project | That folder's `.claude/settings.json`, read when the session starts in that folder |

For a user-scope `treg`, rules in the marketing folder alone leave every other project without a prompt. Show the user the lines for their user settings and let them add these lines, or add them when the user asks for exactly that. To check, read only the rules, since the file can hold secrets:

```bash
jq '.permissions.ask' ~/.claude/settings.json
```

If `mcp__treg__call` or `mcp__treg__call_media` is missing there, and no wider rule such as `mcp__treg__*` covers both, refuse writes in this mode and say which line is missing.

What the rules do and do not do:
- They prompt in every mode that would otherwise approve, `bypassPermissions` included. In `dontAsk` mode the call is denied. Ask wins over a more specific allow.
- A `PermissionRequest` hook or an installed mod can answer for the user.
- They apply without accepting the folder's trust dialog, and edits are picked up by the running session.
- A prompt from a background sub-agent appears in the main session. An answer that lasts beyond one call applies to the whole session: approve one call at a time.
- An agent holding `Edit` or `Bash` can change the file or reach a platform another way, most easily in `bypassPermissions` mode. Use another mode here.

Coverage of the ad servers: the Meta patterns were compared with its seven tool pages, where every tool left out is a read; some reads inside `ads_catalog_*`, `ads_experiment_*` and `ads_pixel_*` prompt. The Google patterns match the default tool names only; a `tools_config.yaml` can rename them. The TikTok server prompts on everything.

## Separate publishing connection

```bash
claude mcp add --transport http --scope local treg-publish "https://treg.to/mcp/?entry=publish"
claude mcp login treg-publish
```

The ask rules are in place **before** this step, not after a failed check. Then:
1. The user creates a second Treg team, connects there only the accounts to publish from, and picks that team at sign-in. Accounts in the first team are connected again with the read level.
2. Call `balance` on both servers: two different teams must appear.
3. Use `treg` for read ids only, `treg-publish` for the rest.

The query string is deliberate: Claude Code treats a different query string as a different server and stores sign-ins per endpoint. Both addresses answer "sign-in required" (HTTP 401, 2026-12-12). **Unverified:** that a full sign-in works through it and that both stay separate.

If `balance` shows the same team twice, remove `treg-publish` and keep a single connection. LinkedIn is then connected on it: it has a single write level, so there is no read level to raise. The ask rules are the only enforced protection in that case; tell the user.

## Team policy

Closes the gap left by Meta's read levels. On treg.to, Team, Policy tab (team admins), two blocks, each with "Block":

| Host | Method |
|---|---|
| `graph.facebook.com` | `POST` |
| `graph.facebook.com` | `DELETE` |

Treg applies these rules to everyone in the team, owner included, and also matches a request that asks for the method through an override header or parameter. Only on a team that never publishes to Facebook: the rules also block wanted posts. They do not cover `graph.instagram.com`, where Instagram Login connections go.

To prove it, with the user's go, attempt a harmless Meta `POST`: the refusal must say "blocked by a policy rule". A refusal by Meta proves nothing about the rule.

## Leaving supervised mode

At the user's request: the user removes the rules from the file that holds them, then set `Mode: on request` in `marketing/accounts.md`. The other layers can stay.
