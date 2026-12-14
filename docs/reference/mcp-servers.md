# MCP Servers

24 Model Context Protocol servers available for global installation. This page mirrors the installer catalog, `scripts/mcp/mcp.json`.

## Installation

During setup, select MCP servers to install globally:

```
◆  Select MCP servers to install globally:
│  ◻ sequential-thinking  Dynamic problem-solving with step-by-step reasoning
│  ◻ memory               Knowledge graph-based persistent memory system
│  ◻ context7 [✓]         Up-to-date documentation lookup to reduce AI hallucinations
│  ◻ exa [⚠ key missing]  AI-powered web search, code context and deep research
```

Servers with `[✓]` have API keys configured. Servers with `[⚠ key missing]` require an API key; the installer asks for it after the selection and stores it in `~/.claude/.env`.

Preselected: the servers marked `default: true` in the catalog, plus any other server that needs no key or whose key is already configured. A server marked `default: false` is never preselected, whatever is configured. Servers are installed with user scope (`claude mcp add-json --scope=user`).

## No API Key Required

| Server | Description | Preselected |
|--------|-------------|-------------|
| sequential-thinking | Dynamic problem-solving with step-by-step reasoning | yes |
| memory | Knowledge graph-based persistent memory system | yes |
| filesystem | Secure local file operations with configurable access | no |
| fuse-browser | Stealth browser automation: snapshots, multi-step plans, themed (light/dark) screenshots | yes |
| postgres | PostgreSQL database queries via natural language | no |
| shadcn | shadcn/ui component registry and installation | yes |
| next-devtools | Next.js development tools and debugging | yes |
| XcodeBuildMCP | Xcode build, test and simulator automation for iOS/macOS | yes |
| apple-docs | Apple developer documentation and WWDC content | yes |
| astro-docs | Search official Astro framework documentation | yes |

## API Key Required

| Server | Description | Env Variable | Get a key |
|--------|-------------|--------------|-----------|
| context7 | Up-to-date documentation lookup to reduce AI hallucinations | `CONTEXT7_API_KEY` | https://context7.com |
| exa | AI-powered web search, code context and deep research | `EXA_API_KEY` | https://exa.ai |
| magic | AI-powered UI component generation from 21st.dev | `MAGIC_API_KEY` | https://21st.dev |
| gemini-design | AI frontend generation with Tailwind CSS and shadcn/ui | `GEMINI_DESIGN_API_KEY` | https://gemini-design-mcp.com |
| github | GitHub repos, PRs, issues, commits and code review | `GITHUB_TOKEN` | https://github.com/settings/tokens |
| supabase | Supabase database, auth, storage and migrations | `SUPABASE_ACCESS_TOKEN` | https://supabase.com/dashboard/account/tokens |
| slack | Slack messages, channels and workspace management | `SLACK_TOKEN` | https://api.slack.com/apps |
| sentry | Sentry error tracking, issues and debugging | `SENTRY_AUTH_TOKEN` | https://sentry.io/settings/auth-tokens |
| brave-search | Private web search via Brave Search API | `BRAVE_API_KEY` | https://brave.com/search/api |
| serper | Google search (SERP) and webpage scraping via Serper API | `SERPER_API_KEY` | https://serper.dev/api-key |
| stripe | Stripe payments, invoices, customers and subscriptions | `STRIPE_SECRET_KEY` | https://dashboard.stripe.com/apikeys |
| notion | Notion pages, databases and knowledge base access | `NOTION_TOKEN` | https://www.notion.so/my-integrations |
| replicate | Run 1000+ AI models (Stable Diffusion, Whisper, etc.) | `REPLICATE_API_TOKEN` | https://replicate.com/account/api-tokens |

context7, exa, magic and gemini-design are `default: true`: always preselected, even without a key. The others are preselected only when their key is configured.

## Optional Token

| Server | Description | Env Variable | Get a token |
|--------|-------------|--------------|-------------|
| treg | Tool and data catalog paid per call; sign in with a treg.to account in the browser, or give a token | `TREG_TOKEN` | https://treg.to |

treg (`https://treg.to/mcp/`, HTTP) is never preselected: tick it to install it. Its token is optional, and each user uses their own account or token. The catalog holds no credential.

- **Token entered** at the installer prompt (masked): it is saved as `TREG_TOKEN` in `~/.claude/.env`, and the server is installed with an `Authorization: Bearer ${TREG_TOKEN}` header that references the variable. The token value is never written to `~/.claude.json`.
- **Token left empty** (Enter): the server is installed with no `Authorization` header, so the browser sign-in stays available. The installer then prints `claude mcp login treg`; run it in an interactive terminal and sign in with your treg.to account. An empty bearer header is never sent, since Claude Code would not fall back to the browser sign-in.
- **Token already in `~/.claude/.env` or the environment**: not asked again, and the header is added; treg still stays unchecked until you tick it.
- **treg already configured** (for example a working browser sign-in): running the installer again asks nothing and leaves the existing entry untouched. To add, change or drop the token later, run `claude mcp remove treg`, set or remove `TREG_TOKEN` in `~/.claude/.env`, then run the setup again and select treg.
- **Load the variable before starting Claude Code**: the header holds the reference `${TREG_TOKEN}`, so `TREG_TOKEN` must be set in the environment Claude Code starts in (open a new shell after setup). If it is not, Claude Code sends the literal text `Bearer ${TREG_TOKEN}`, the connection fails and the browser sign-in is not tried.

The `fuse-marketing` plugin uses treg to reach ad and social accounts. It adds no server by itself: treg comes from this installer list, or the agent adds it in user scope on request. See [marketing](../plugins/marketing.md).

## API Key Variables

Keys are stored in `~/.claude/.env`:

```bash
export CONTEXT7_API_KEY="<your-key>"
export EXA_API_KEY="<your-key>"
export MAGIC_API_KEY="<your-key>"
export GEMINI_DESIGN_API_KEY="<your-key>"

# Optional
export GITHUB_TOKEN="<your-token>"
export BRAVE_API_KEY="<your-key>"
export SERPER_API_KEY="<your-key>"
export SUPABASE_ACCESS_TOKEN="<your-token>"
export NOTION_TOKEN="<your-token>"
export SLACK_TOKEN="<your-token>"
export STRIPE_SECRET_KEY="<your-key>"
export SENTRY_AUTH_TOKEN="<your-token>"
export REPLICATE_API_TOKEN="<your-token>"
export TREG_TOKEN="<your-token>"
```

## Manual Installation

Install a specific MCP server manually:

```bash
claude mcp add-json --scope=user sequential-thinking '{"command":"npx","args":["-y","@modelcontextprotocol/server-sequential-thinking"],"type":"stdio"}'
```

List installed MCP servers:

```bash
claude mcp list
```

Remove an MCP server:

```bash
claude mcp remove sequential-thinking
```
