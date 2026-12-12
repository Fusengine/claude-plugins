---
name: api-surface
description: Current Claude Code API surface used by our plugins - single source of truth for compatibility checks
when-to-use: When comparing new Claude Code versions against our current usage
keywords: api, hooks, plugins, schema, frontmatter, compatibility
priority: high
related: templates/migration-guide.md
---

# Current API Surface (Fusengine Plugins)

Baseline: Claude Code 2.1.346. Each section names its official page; minimum versions come from that page or the changelog.
"Ours" columns are measured in this repo, so re-measure them when plugins change.

## Hook Types Used

Source: https://code.claude.com/docs/en/hooks

"Stack plugins" = go, hermes, laravel, nextjs, php, react, rust, shadcn, swift-apple, tailwindcss, tanstack-start, typescript.

| Hook Type | Plugins Using It |
|-----------|-----------------|
| `PreToolUse` | ai-pilot, core-guards, design-expert, motion-expert, security-expert, solid, stack plugins |
| `PostToolUse` | ai-pilot, cartographer, changelog-watcher, core-guards, design-expert, fuse-lessons, motion-expert, security-expert, seo, solid, stack plugins |
| `PostToolUseFailure` | core-guards, motion-expert |
| `UserPromptSubmit` | claude-rules, core-guards, fuse-lessons, motion-expert |
| `SubagentStart` | ai-pilot, claude-rules, core-guards, design-expert, fuse-lessons, motion-expert |
| `SubagentStop` | ai-pilot, core-guards, design-expert, motion-expert |
| `SessionStart` | cartographer, claude-rules, core-guards, fuse-lessons, solid |
| `SessionEnd` | ai-pilot, core-guards |
| `Stop` | core-guards (command and `prompt`), fuse-lessons, motion-expert |
| `TeammateIdle` | core-guards |
| `TaskCompleted` | core-guards |
| `PermissionRequest` | core-guards |
| `PreCompact` | core-guards |
| `InstructionsLoaded` | core-guards |
| `Notification` | core-guards |

Events we do not use are listed under [Available Hook Events](#available-hook-events-not-used).

## Hook Handler Types

| `type` | Purpose | Notes |
|--------|---------|-------|
| `command` | Shell command, or a direct spawn with `args` | Default timeout 600s |
| `http` | Webhook backend | POSTs hook JSON to a URL, response parsed as hook output. Default timeout 600s |
| `mcp_tool` | Invoke an MCP tool as a hook | Needs `server` and `tool`. A plugin's own server is `plugin:<plugin-name>:<server-name>`. Default timeout 600s |
| `prompt` | Single-turn LLM check | Default timeout 30s. Accepts model aliases since v2.1.330 |
| `agent` | LLM check with tools, up to 50 turns | Experimental. Default timeout 60s. Not run on `PermissionRequest` (v2.1.280) |

Event-specific default timeouts: 30s for `UserPromptSubmit`, `Interrupt`, `PreModelSwitch` and `PostModelSwitch`; 10s for `MessageDisplay`; a shared 1.5s budget for `SessionEnd`.
`SessionStart` accepts only `command` and `mcp_tool`, `Setup` only `command`. `prompt` and `agent` run on a subset of events (see "Prompt-based hooks" on the source page).

### Common handler fields

| Field | Notes |
|-------|-------|
| `if` | One permission rule, such as `Bash(git *)` (v2.1.85). Evaluated only on `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `PermissionRequest`, `PermissionDenied`, `PreSkillShellCommand`; on any other event the hook does not run. `dir/**` means `<cwd>/dir` only (v2.1.214) |
| `timeout` | In seconds |
| `statusMessage` | Spinner text while the hook runs |
| `once` | Honored only in skill frontmatter; ignored in settings files and agent frontmatter |
| `onFailure` | `"continue"` or `"block"`, on `command` and `http` (v2.1.295) and `mcp_tool` (v2.1.328). Unset, a hook that crashes, times out or cannot start usually lets the action through. No effect on `Stop`, `SubagentStop`, `TaskCompleted`, `TeammateIdle`, or background hooks |
| `continueOnBlock` | `prompt` hooks only: feeds an `ok: false` reason back to Claude instead of ending the turn |

### Command hook fields (v2.1.139+)

```json
{
  "type": "command",
  "command": "node",
  "args": ["${CLAUDE_PLUGIN_ROOT}/scripts/check.js", "--flag"],
  "timeout": 10,
  "statusMessage": "Running checks…",
  "onFailure": "block"
}
```

- `args`: exec form, `command` is the executable and no shell is involved. Without `args`, quote path placeholders.
- `async`: runs in the background; it cannot block, and its `timeout` is not enforced.
- `asyncRewake`: runs in the background and wakes Claude on exit code 2.
- `shell`: `"bash"` or `"powershell"`, ignored when `args` is set.
- `${user_config.*}` is substituted in exec form only (v2.1.207); shell form reads `$CLAUDE_PLUGIN_OPTION_<KEY>`.

## Hook Response Formats

### PreToolUse

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "allow|deny|ask|defer",
    "permissionDecisionReason": "Reason shown to Claude on deny",
    "updatedInput": {},
    "additionalContext": "Extra context for Claude"
  }
}
```

- Precedence between hooks: `deny` > `defer` > `ask` > `allow`.
- Top-level `decision` / `reason` are deprecated on this event.
- `updatedInput` replaces the whole input and is validated like Claude's own input (v2.1.300): unknown keys are dropped, input the tool rejects denies the call.

### Top-level decision

`UserPromptSubmit`, `UserPromptExpansion`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Stop`, `SubagentStop`, `ConfigChange`, `PreCompact`, and on `TeammateIdle`, `TaskCreated` and `TaskCompleted` as an alternative to exit code 2:

```json
{
  "decision": "block",
  "reason": "Reason shown to Claude"
}
```

`"block"` is the only value; omit `decision` to let the action proceed.
`PostToolUse` also reads `updatedToolOutput` (all tools since v2.1.121, must match the tool's output shape) and `classifierContext` (v2.1.236) inside `hookSpecificOutput`.

### Context and universal fields

| Field | Place | Purpose |
|-------|-------|---------|
| `additionalContext` | `hookSpecificOutput`, with `hookEventName` | Context for Claude, on `SessionStart`, `SubagentStart`, `UserPromptSubmit`, `UserPromptExpansion`, `PreToolUse`, `PostToolUse`, `PostToolUseFailure`, `PostToolBatch`, `Stop`, `SubagentStop`, `PostModelSwitch` |
| `continue`, `stopReason` | top level | `continue: false` ends the turn; it does not block a `PreToolUse` call by itself |
| `systemMessage` | top level | Warning shown to the user |
| `terminalSequence` | top level | Allowlisted OSC sequence or BEL emitted to the terminal (v2.1.141) |
| `suppressOutput` | top level | No effect |

`additionalContext`, `systemMessage` and plain stdout are capped at 10,000 characters each. Above that, Claude gets a file path and a preview of up to 2,000 characters.

### Exit codes

0 = success, JSON on stdout applies. 2 = blocking error on events that can block, stderr is the reason. Any other code = non-blocking error unless valid JSON decides otherwise or `onFailure` is `"block"`.
`PermissionRequest` does not read exit code 2 as a decision.

### Stop (prompt/agent type)

```json
{
  "ok": false,
  "reason": "What was missed"
}
```

A prompt hook may add `"impossible": true` on `Stop` and `SubagentStop` to let the turn end.

### Stop (command type)

```json
{
  "decision": "block",
  "reason": "Reason"
}
```

Or exit code 2 with stderr message. Check `stop_hook_active` in the input to avoid blocking repeatedly.

## Hook Input

| Field | Notes |
|-------|-------|
| `session_id`, `transcript_path`, `cwd`, `hook_event_name` | Common to all events |
| `prompt_id` | Absent until the first user input |
| `scratchpad_dir` | v2.1.257, absent when the session has no scratchpad |
| `permission_mode` | Not on every event. Manual mode arrives as `"default"` |
| `effort.level` | Events with a tool-use context (v2.1.133) |
| `agent_id`, `agent_type` | Inside a subagent or in-process teammate. Plugin agents report `<plugin>:<agent>` |
| `last_assistant_message` | `Stop`, `SubagentStop` |
| `agent_transcript_path` | `SubagentStop` |

In auto mode, a subagent delivers its report through the `SubagentHandback` tool (v2.1.271). `last_assistant_message` is then not the report: read `tool_input.message` in a `PreToolUse` or `PostToolUse` hook matched on `SubagentHandback`.

Auto mode is the built-in default for interactive terminal and VS Code sessions on every plan since v2.1.283. Earlier versions, from v2.1.228 (v2.1.233 on native Windows), used it only on Pro, Max, Ultra and Team plans in sessions that fetch feature flags. `claude -p` and the Agent SDK start in `default`. `--permission-mode`, `permissions.defaultMode` and `disableAutoMode` change this. Source: https://code.claude.com/docs/en/permission-modes

## Hook Schema

```json
{
  "hooks": {
    "<HookType>": [
      {
        "matcher": "<matcher>",
        "hooks": [{ "type": "command", "command": "<cmd>", "if": "<ToolName>(<pattern>)" }]
      }
    ]
  }
}
```

`if` belongs to each handler, not to the matcher group.

### Matcher semantics

| Matcher value | Behavior |
|---------------|----------|
| `"*"`, `""`, or omitted | Match all tool/event names |
| Only letters, digits, `_`, `-`, spaces, `,` and `\|` | Exact name, or a list of exact names separated by `\|` or `,` |
| Anything containing other characters | JavaScript regex, unanchored |

- Commas work since v2.1.191. Hyphenated names match exactly since v2.1.195: `mcp__brave-search` no longer matches that server's tools, `mcp__brave-search__.*` does.
- `FileChanged` and `StopFailure` keep the narrower set: letters, digits, `_` and `|` only.
- A `Bash` matcher on `PreToolUse` and `PermissionRequest` also covers shell commands started by `Monitor` (v2.1.314): the hook can deny or ask, not allow or rewrite. `PostToolUse` does not.
- `Task` is an alias of `Agent` in settings and agent definitions (renamed in v2.1.63). Our matchers name both.

## PermissionRequest Response

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PermissionRequest",
    "decision": {
      "behavior": "allow",
      "updatedInput": {}
    }
  }
}
```

| Field | Values / Notes |
|-------|----------------|
| `decision.behavior` | `"allow"` or `"deny"` |
| `decision.updatedInput` | With `allow`: replaces the tool input |
| `decision.updatedPermissions` | With `allow`: permission updates to apply, such as `addRules` with a `destination` |
| `decision.message` | With `deny`: reason given to Claude |
| `decision.interrupt` | With `deny`: `true` stops Claude |

## Tools We Name

Source: https://code.claude.com/docs/en/tools-reference

| Tool | State |
|------|-------|
| `Agent` | Current name; `Task` still works as an alias. Its `mode` parameter is ignored (v2.1.212) |
| `Glob`, `Grep` | Absent by default on macOS, Linux and WSL, where searches go through `Bash`. A subagent that lists them still lacks them when its `tools` also lists `Bash`, unless the session was started with them in `--tools` or `--allowedTools` |
| `TaskCreate`, `TaskGet`, `TaskList`, `TaskUpdate` | Not offered by default on newer models (v2.1.233, v2.1.268). `CLAUDE_CODE_ENABLE_TODO_TOOLS=1` restores them; our installer sets it |
| `TeamCreate`, `TeamDelete` | Removed in v2.1.178. Spawn a teammate with the `name` parameter of `Agent` |
| `TaskOutput` | Removed in v2.1.277. Read the background task's output file |
| `MultiEdit` | Not in the tools reference. Harmless where a matcher still lists it |
| `WebFetch` | Where the built-in `web-fetch` subagent is active (v2.1.287+, claude.ai sign-in), the main conversation and teammates have no `WebFetch`; they call `Agent` with it instead |
| `SendMessage`, `Skill`, `Read`, `Write`, `Edit`, `NotebookEdit`, `Bash`, `WebSearch` | Current |

## Agent Frontmatter Fields

Source: https://code.claude.com/docs/en/sub-agents and https://code.claude.com/docs/en/plugins/components

| Field | Required | Values |
|-------|----------|--------|
| `name` | Yes | string, at most 256 characters, no `:` |
| `description` | Yes | string |
| `model` | No | `sonnet`, `opus`, `haiku`, `fable`, a full model ID, or `inherit` |
| `effort` | No | `low`, `medium`, `high`, `xhigh`, `max` (plugin agents since v2.1.78) |
| `color` | No | `red`, `blue`, `green`, `yellow`, `purple`, `orange`, `pink`, `cyan` |
| `tools` | No | comma-separated string or YAML list; inherits when omitted |
| `disallowedTools`, `maxTurns` | No | v2.1.78 for plugin agents |
| `skills` | No | preloaded skills, at most 32 (v2.1.295) |
| `memory`, `background`, `isolation` | No | not used by our agents |
| `omitClaudeMd` | No | v2.1.271 |
| `autoCompactWindow` | No | v2.1.296 |
| `experimental.cacheTtl` | No | `5m` or `1h` (v2.1.248) |

Ignored in plugin agents: `hooks`, `mcpServers`, `permissionMode`, `initialPrompt`. Put hooks in the plugin's `hooks/hooks.json`.
Our agents set `name`, `description`, `model`, `effort`, `color`, `tools`, `skills`; one also sets `rules`, which is not a documented field.

### Subagent limits

| Variable | Default |
|----------|---------|
| `CLAUDE_CODE_MAX_SUBAGENT_SPAWN_DEPTH` | 3 layers below the main conversation (v2.1.219) |
| `CLAUDE_CODE_MAX_CONCURRENT_SUBAGENTS` | at least 20 (v2.1.217) |
| `CLAUDE_CODE_SUBAGENT_MODEL` | Default model only: a per-spawn model and the agent's `model` win (v2.1.251). `CLAUDE_CODE_SUBAGENT_MODEL_FORCE=1` overrides them (v2.1.257) |

## Skill SKILL.md Frontmatter

Source: https://code.claude.com/docs/en/skills

No field is required; `description` is recommended. `description` plus `when_to_use` is cut at 1,536 characters in the skill listing.

Documented: name, description, when_to_use, argument-hint, arguments, disable-model-invocation, user-invocable, allowed-tools, disallowed-tools, model, effort, context, agent, background, hooks, paths, shell, metadata, license, compatibility

Ours, not documented by Claude Code (read by our own tooling only): versions, version, references, related-skills, related, keywords, priority, when-to-use, color

- `context: fork` runs in the background by default since v2.1.218; `background: false` waits for the result.
- Frontmatter over 64 KB keeps a project or plugin skill, command or agent from loading (v2.1.340).
- In auto mode, approvals returned by hooks of skills, commands and agents are ignored (v2.1.345); blocks still apply.

## Plugin Manifest (plugin.json)

Source: https://code.claude.com/docs/en/plugins/manifest-reference

Required by Claude Code: name. The manifest file itself is optional.
Required by us: name, version, description, author, license
Optional: homepage, repository, keywords, displayName, defaultEnabled, dependencies, engines (v2.1.323), network (v2.1.328), userConfig, channels, metadata
Components: skills, commands, agents, hooks, mcpServers, lspServers, outputStyles, workflows, experimental (themes, monitors, evals)
Marketplace entry only: category, strict, tags, relevance, source. In `plugin.json`, `category` and `strict` are ignored with a validation warning.
Directories: `bin/` — executables added to the Bash tool's PATH (v2.1.91). claude.ai and Cowork refuse a plugin that has it.

`agents` and `commands` replace the default folder scan, `skills` adds to it, `hooks` and `mcpServers` merge with the default file.
A plugin name may not start with `claude-`, `anthropic-`, `anthropics-` or `cc-plugin-`.

## Plugin Variables

| Variable | Description | Since |
|----------|-------------|-------|
| `${CLAUDE_PLUGIN_ROOT}` | Directory of the installed version, `~/.claude/plugins/cache/<marketplace>/<plugin>/<version>/` for a marketplace plugin. `..` is not the marketplace's `plugins/` folder | — |
| `${CLAUDE_PLUGIN_DATA}` | Persistent data directory (survives updates) | v2.1.78 |
| `${CLAUDE_PROJECT_DIR}` | Project root | — |

They are substituted in hook commands and in skill, command and agent bodies, but are not set in the environment of commands run through the Bash tool.

## Reference Frontmatter

Our own convention, not read by Claude Code.

Required: name, description
Optional: when-to-use, keywords, priority, related

## CLI Flags Used in Scripts

Source: https://code.claude.com/docs/en/cli-reference

| Command | Used by |
|---------|---------|
| `claude mcp add-json --scope=user` | `scripts/src/services/mcp-installer.ts` |
| `claude mcp get`, `claude mcp login` | `scripts/src/services/mcp-installer.ts`. `get` prints `[REDACTED]` for secret values (v2.1.346) |
| `claude plugin install` | `scripts/src/services/plugin-repair.ts` |
| `claude plugin validate [--strict] [--json]` | Manual check of a manifest, skills, agents and commands |

Hooks call the harness CLI with `bun`, not shell scripts.

## Available Hook Events (not used)

| Event | Since | Description |
|-------|-------|-------------|
| `Setup` | v2.1.10 | `--init-only`, or `--init` / `--maintenance` with `-p` |
| `ConfigChange` | v2.1.49 | Configuration file changed during the session |
| `WorktreeCreate` | v2.1.50 | Worktree being created; replaces the default git behavior |
| `WorktreeRemove` | v2.1.50 | Worktree made by a `WorktreeCreate` hook being removed |
| `Elicitation` | v2.1.76 | MCP server requests user input |
| `ElicitationResult` | v2.1.76 | User answered an MCP elicitation |
| `PostCompact` | v2.1.76 | After context compaction |
| `StopFailure` | v2.1.78 | Turn ended on an API error |
| `CwdChanged` | v2.1.83 | Working directory changed |
| `FileChanged` | v2.1.83 | Watched file changed on disk |
| `TaskCreated` | v2.1.84 | Task being created with `TaskCreate` |
| `PermissionDenied` | v2.1.89 | Auto mode denied a tool call |
| `MessageDisplay` | v2.1.152 | Assistant text being displayed; can replace what is shown |
| `DirectoryAdded` | v2.1.219 | Directory added with `/add-dir` |
| `PreModelSwitch` | v2.1.251 | Before a requested model switch; can block |
| `PostModelSwitch` | v2.1.251 | After the session's model changed |
| `PreSkillShellCommand` | v2.1.332 | Before a skill's inline shell command; can block. Older versions open a dialog at start when a settings file names it |
| `Interrupt` | v2.1.335 | Turn interrupted |
| `UserPromptExpansion` | not in changelog | Before a typed command expands; can block |
| `PostToolBatch` | not in changelog | After a batch of parallel tool calls; can block |

## Last Updated

Date: 2026-12-12
Claude Code Version: 2.1.346
