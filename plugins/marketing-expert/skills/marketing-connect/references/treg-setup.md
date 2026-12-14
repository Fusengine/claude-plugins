---
name: treg-setup
description: Getting Treg connected - detecting an existing server and its scope, the installer route, the guided route, token or browser sign-in, connecting accounts, the first read, repair
when-to-use: First connection, "connect my accounts", a treg tool that is missing or refused, or moving to another Treg team
---

# Treg Setup

Verified: 2026-12-12 | Refresh: 30d | Sources: https://treg.to/llms.txt, https://code.claude.com/docs/en/mcp.md, https://code.claude.com/docs/en/plugins/components.md, https://github.com/superdesigndev/treg (`src/treg/mcp.py`, `frontend/src/pages/TeamPage.vue`)

Treg (https://treg.to) holds the connections to the social accounts and serves them to Claude Code through one MCP server. Each user signs in with their **own** Treg account; this plugin ships no account, team or token. The plugin itself does not declare the server, so a user who does not want Treg sees nothing.

## Detect first

```bash
claude mcp get treg 2>&1 | grep -iE "scope|status|no mcp"
```

The filter keeps a configured header out of the conversation. Run it from the folder where the work happens.

| Result | Meaning | Do |
|---|---|---|
| `Scope: User config`, connected | Installed, signed in | Go to "Connect the accounts" |
| `Scope: User config`, needs authentication | Installed, sign-in missing | "Sign in" |
| `Scope: Local config` or project | Added for this folder only | Use it as it is; other projects do not see it |
| `No MCP server named "treg"` | Absent | "Add the server" |

Never add a second `treg`. When one name exists in several scopes, Claude Code uses a single definition, in this order: local, project, user, plugin, claude.ai connector. A second one would hide the first and may ask for another sign-in.

Treg also publishes its own Claude Code plugin. Its tools have another prefix (`mcp__plugin_treg_treg__`), which this agent does not hold. A `treg` server added by the user takes precedence over that plugin's server, since both use the same address.

## Add the server

**Through the marketplace installer.** Run the marketplace's `setup.sh` (`setup.ps1` on Windows) and tick `treg` in the list of MCP servers; it is not ticked by default. The installer adds it in user scope, for every project, and offers to enter a Treg token.

**Guided, from a session:**

```bash
claude mcp add --transport http --scope user treg https://treg.to/mcp/
```

This writes the server to `~/.claude.json`, for all the user's projects. Any agent that holds the `mcp__treg__*` tools can then use it. If the tools do not appear in the running session, start a new one.

Never run Treg's own command-line installer (`curl ... | sh`): the MCP server needs nothing on the machine.

## Sign in

| | Browser sign-in | Token |
|---|---|---|
| How | `claude mcp login treg`, or `/mcp` in a session | Entered in the marketplace installer |
| Who does it | The user, in the browser | The user, in the terminal, in a masked field |
| Team | Picked at sign-in | A team token carries its own team |
| Stored | By Claude Code | `TREG_TOKEN` in `~/.claude/.env`; the server only refers to the variable |
| Fits | Most users | Machines without a browser |

- The user creates a token on treg.to, Team, API Keys tab.
- A token is **never pasted in the chat** and never written in a project file, a command line or `marketing/accounts.md`. If a user pastes one, do not repeat or use it: ask them to revoke it on treg.to and create another.
- With a token configured, a rejected token shows as a failed connection: Claude Code does not fall back to the browser. To replace it, the user edits `TREG_TOKEN` in `~/.claude/.env`, then starts Claude Code from a new terminal. The agent does not open that file.
- The variable must be in the environment Claude Code starts in. Right after the installer, that also means a new terminal: otherwise the name of the variable is sent instead of the token, and the connection fails.
- The installer keeps an existing `treg` as it is. To switch between browser and token, the user sets or deletes `TREG_TOKEN` in that file, removes the server (`claude mcp remove --scope user treg`), then runs the installer again. This does not touch the accounts connected on treg.to.
- **What a token adds.** With `TREG_TOKEN` in the environment, the agent can also reach Treg's HTTP address, for the two things the MCP server does not do: sending a video file to YouTube, and putting a local image or video (30 MB at most) on a temporary public address for Instagram, Facebook or Postiz. A user signed in by browser can add the variable to `~/.claude/.env` and leave the server as it is. Only catalogued ids, and the token passed through standard input, as in [publish-youtube.md](../../marketing-organic-social/references/publish-youtube.md) and [publish-meta.md](../../marketing-organic-social/references/publish-meta.md). Read in Treg's source, not tested.
- If the browser does not open from the agent, give the user the one line to type. `--no-browser` prints the address instead, for a remote machine: the user finishes there, the address stays out of reports and files.

## Connect the accounts

Done by the user on treg.to, one account after the other, choosing the level on each:

1. Say which level the planned work needs ([connection-levels.md](connection-levels.md)). Treg proposes the broadest; since the agent acts on request, the level is the real limit.
2. Meta's consent screen names the application "Crewlet": it belongs to the same company as Treg.
3. For Facebook, the user picks the Page; for Instagram, a professional account is required.
4. To measure results (`marketing-tracking`), also connect `google-analytics`, and `google-tag-manager` if the site uses it. Analytics is read by property: note its numeric id in `marketing/accounts.md`.

## First read

1. `balance`: team name and credit. `my_tools`: the connected tools.
2. One free read per account, for example `youtube.youtube.channel.profile`, `tiktok.tiktok.user.profile`, `linkedin.linkedin.user.profile`, `meta-ads.accounts`. Show name, id and level found.
3. Write `marketing/accounts.md` from its [template](templates/accounts.md): names, ids and levels, never a token, a key or a sign-in address.
4. If the folder is a git repository, propose adding `marketing/` to `.gitignore`: it holds account ids, figures and captures. Do it if the user agrees; if files are already tracked, say so, since ignoring does not remove them from the history.

The user's connected accounts are free to call. New Treg teams start with a small credit; public data is paid from the prepaid balance ([acting-on-request.md](acting-on-request.md), "Paid reads").

## Repair

| Symptom | Likely cause | Fix |
|---|---|---|
| No `mcp__treg__` tool | Server absent, or session older than the setup | "Detect first", then a new session |
| Needs authentication | Sign-in expired | `claude mcp login treg` |
| Failed to connect, token set | Variable not loaded, or token refused | Start Claude Code from a new terminal; if it still fails, the user replaces the token ("Sign in") |
| Missing scope or permission | Level too low | Connect the account again with the level needed |
| Page or account empty | Facebook Page not picked, or Instagram account not professional | Fix on treg.to |
| `insufficient_balance` | Credit used up | Give the link returned by Treg; the user decides |
| Error about an API version | Connector out of date | [platform-coverage.md](platform-coverage.md), "Caps and dates" |
