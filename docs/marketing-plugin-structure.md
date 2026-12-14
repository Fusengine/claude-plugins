# Design: `fuse-marketing` plugin (`plugins/marketing-expert`)

Status: built (plugin written, registered and documented 2026-12-14). Date: 2026-12-12. Revised after the challenger's review and re-checks; their corrections are built in.

**Replaced:** the confirmation model of section 3 (a go before every write, ask rules written by the plugin, a separate publishing connection) and the matching lines of sections 1, 2 and 4. Decisions `treg-runs-full-autonomy-any` and `autonomy-stays-default-marketing-plugin` (`docs/decisions/index.json`): the owner's request is the go, the permission level granted on treg.to is the safety setting, and the plugin writes no permission rule. The former model survives as the optional **supervised mode**, set up on request: `plugins/marketing-expert/skills/marketing-connect/references/supervised-mode.md`. What was built is in `plugins/marketing-expert/README.md`; sections 1 to 4 below are kept as design history.

Inputs, not redone here: `docs/research-marketing-treg.md` (**[T]**), `docs/research-marketing-skills.md` (**[S]**; its claude-ads skill count should read 34 folders), `docs/devops-plugin-structure.md` (**[D]**), `plugins/devops-expert`. Claude Code docs, Treg source (**[repo]** = https://github.com/superdesigndev/treg at `main`) and Meta docs were read on 2026-12-12. `[unverified]` = not proven by a run or not read at source.

Fixed by the owner or lead: Treg (https://treg.to) is the connection layer; folder `plugins/marketing-expert`, plugin `fuse-marketing`, agent `marketing-expert`, marketplace `fusengine-plugins`; no `hooks/hooks.json`; harness frozen; read-only by default; every publish, ad write or spend waits for the owner's explicit confirmation of account, content and amount.

Owner rules for every agent: each agent verifies its own work, and each agent knows that once the owner validates, it removes its own capture residue (section 6, "Self-check" and "Residue"; section 3 for the marketing agent itself).

Problem: let one agent read, analyse, publish and report on Meta, TikTok, YouTube and LinkedIn without it ever posting or spending by itself, and without any effect on marketplace users who do not use it.

Success criteria:
1. First read of a connected account in one setup pass.
2. A user without Treg sees no error, notice or prompt.
3. Every write shows its real payload to the owner before it leaves.
4. Every figure in a report names its source and period.

## 1. User path

### First connection (once, in a dedicated marketing folder)

| Step | Who | What |
|---|---|---|
| 1 | Owner | Asks "connect my marketing accounts" from the folder that will hold marketing work |
| 2 | Agent | Writes the ask rules of section 3 in that folder, adds the `treg` server and starts the sign-in (section 2) |
| 3 | Owner | Signs in to Treg in the browser and picks the team |
| 4 | Owner | On treg.to, connects each account, choosing the **read** level (Treg preselects the broadest) |
| 5 | Agent | Makes one free read per account, shows name, id and level found, saves ids (never tokens) in `marketing/accounts.md` |

The owner asks, signs in, and connects N accounts. Reads work from here, with a permission prompt on each one. A new Claude Code session may be needed before the new tools appear [unverified].

### Optional: reads without prompts (once)

Owner: on treg.to, Team, Policy tab, adds two blocks with the values the agent gives: host `graph.facebook.com`, method `POST`, then the same with `DELETE`. Agent: proves the protection in this user's own setup (section 3, "Removing the read prompts"), then removes the two read rules.

### First publication (once)

Owner: creates a second Treg team, connects there only the accounts to publish from, and signs in once more. Level: the lowest that covers the job. **post** covers YouTube, TikTok, Instagram and Facebook text or photo posts; **manage** is needed for Facebook native video and for replying to comments on Facebook or Instagram; LinkedIn has a single write level. Agent: adds the `treg-publish` server and repeats the account check.

If two sign-ins cannot coexist (section 3, "Single connection"), the owner raises the level of the accounts concerned in the first team instead; no second server is added.

### Daily use

| Request | Agent does | Owner does |
|---|---|---|
| "Audit my Meta campaigns" | Reads accounts, campaigns and insights; checks tracking, structure, creative fatigue; returns facts / hypotheses / missing data, with ranked actions. Nothing is changed | Answers the read prompts unless removed, then picks actions, if any. An accepted change goes through the ad-write path (section 3) |
| "Publish this video on TikTok and YouTube" | Checks the file against specs and policy, writes one caption and title per platform, shows one preview per platform, then calls each platform and checks the result | Approves the previews, then answers the permission prompts |
| "Monthly report" | Pulls the same period and the previous one per account, writes `marketing/reports/YYYY-MM.md`, lists what could not be measured | Same read prompts, then reads it |

Permission prompts per publication: every call on the publishing connection prompts, lookups included. YouTube: two (upload start, then the result read through `treg`), or one once read prompts are removed. TikTok: at least three (creator info, start, status). Instagram: at least three (container, status, publish). The agent waits before checking status instead of polling in a loop.

Known gaps, stated in reports instead of hidden ([T] section 2):
- LinkedIn: Treg posts as the member only, never as a company page, and returns no analytics.
- YouTube: lifetime counters only, no watch time or revenue. TikTok: no per-video insights.
- Fallback: an export dropped in `marketing/imports/`, or the official API route of [T] section 3.

## 2. Connection

| Option | User without Treg | Other effects | Verdict |
|---|---|---|---|
| A. Server declared in our plugin (`.mcp.json` or `plugin.json`) | Servers of enabled plugins connect at session start. Claude Code shows a startup notice for servers needing sign-in, once per server, and `/mcp` keeps listing them (https://code.claude.com/docs/en/mcp.md) | Loads in every project; first `.mcp.json` of the repo ([S] 2.2) | Rejected: breaks criterion 2 |
| B. Dependency on `treg@treg` | Without a cross-marketplace allowlist: declared in the marketplace entry, the install is refused; declared in `plugin.json`, our plugin fails to load, unless the user already enabled Treg (https://code.claude.com/docs/en/plugins/dependencies.md). With the allowlist, Treg is installed for everyone | Treg's skill description says "Reach for this first for external or live data" ([repo] `skills/treg/SKILL.md`): it would compete with the repo's research chain and could trigger paid calls elsewhere | Rejected |
| C. Guided setup, `claude mcp add`, local scope | Nothing is declared, so nothing loads | The server exists only in the marketing folder; stable tool names `mcp__treg__*` | **Chosen** |

```bash
claude mcp add --transport http --scope local treg https://treg.to/mcp/
claude mcp login treg
# only at the first publication:
claude mcp add --transport http --scope local treg-publish "https://treg.to/mcp/?entry=publish"
claude mcp login treg-publish
```

- The agent runs these commands after the owner's request; the login opens the owner's browser. If that fails from an agent [unverified], it gives the one line to type. They store private configuration in `~/.claude.json` for that folder only (same MCP page, "Local scope").
- The different query string is deliberate: Claude Code treats it as a separate endpoint, and the docs say sign-ins are stored per endpoint. With the same URL, the second sign-in could replace the first. The address answers "sign-in required" like the plain one (HTTP 401 on both, 2026-12-12); that a full sign-in works through it is [unverified]: pre-check P1 (section 6).
- A user who already installed `treg@treg` has tools named `mcp__plugin_treg_treg__*` (https://code.claude.com/docs/en/plugins/components.md). `marketing-connect` still adds `treg`; a server added by the user outranks a plugin server with the same URL.
- The CLI installer (`curl ... | sh`) is never run by the agent.

Ad accounts beyond reading. Each server is added only on request, in local scope:

| Platform | Route | Notes |
|---|---|---|
| Meta, read | Treg `meta-ads.accounts`, `.campaigns`, `.insights` | Each carries `verified: 2026-07-28` in [repo] `meta-ads.yaml`, although the file header still says unverified |
| Meta, change | `claude mcp add --transport http --client-id <META_APP_ID> meta-ads https://mcp.facebook.com/ads` | https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started. The path without a Meta app is [unverified] from Claude Code |
| TikTok, read and change | `claude mcp add --transport http tiktok-ads https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer` | URL from [T] section 3; the page body was empty in my fetch, so tool names and Claude Code support are [unverified]. Treg states its TikTok Ads provider cannot be connected ([T] section 2) |
| Google Ads | Official server https://github.com/googleads/google-ads-mcp, named `google-ads`, or an export | **Never connected to Treg here**: Treg offers only a `manage` level for it ([repo] `oauth_providers.py`), which would put `google-ads.budget.update` on the read connection. The official server reads accounts and changes only assets, labels and negative keywords: campaigns and budgets stay in Google's own interface. Needs a Google Cloud project |
| LinkedIn Ads | Export, or the owner's own Advertising API access | No route in Treg |

## 3. How confirmation is enforced (replaced, see the status above)

This section describes the confirmation model that was designed and then replaced by autonomy as the default. It remains the reference for supervised mode.

Treg exposes reads and writes through the same MCP tools, `call` and `call_media`, both annotated as destructive in [repo] `src/treg/mcp.py`. Claude Code therefore cannot tell a read from a publication by tool name. Five layers, strongest first:

| Layer | What it does | Honest limit |
|---|---|---|
| 1. Level chosen at connection | A **read** connection does not hold the permission to post or edit campaigns. Levels in [repo] `oauth_providers.py`: YouTube, Facebook, Instagram `read/post/manage`; TikTok `read/draft/post`; Meta Ads `read/manage` | The default is the broadest level. LinkedIn and Postiz have only a write level: connect them only where publishing happens. **Meta read is not strictly read-only**: it includes `business_management` (read and write on Business Manager), and `ads_read` also allows sending server events (https://developers.facebook.com/documentation/development/permissions) |
| 2. Treg policy on the read team | Two rules on host `graph.facebook.com`, one for `POST` and one for `DELETE`, close the Meta gap above. Set on the dashboard, Team, Policy tab ([repo] `frontend/src/pages/TeamPage.vue`). Rules apply to every role, owner included, and also catch method overrides ([repo] `src/treg/domain/governance/access.py`) | Set by the owner as team admin. Effect on a live call not tested: A4 |
| 3. Separate publishing connection | Accounts able to publish exist only in the second team, behind `treg-publish` | Depends on P1 |
| 4. Ask rules | `permissions.ask` prompts even in `bypassPermissions`; in `dontAsk` the call is denied (https://code.claude.com/docs/en/settings-reference.md). Project ask rules apply without a trust step, and globs are valid (https://code.claude.com/docs/en/permissions.md). A background sub-agent's prompt appears in the main session (https://code.claude.com/docs/en/sub-agents.md) | Settings skip MCP rules that carry parameters, so a rule covers a whole tool. A `PermissionRequest` hook or a mod can answer for the owner. Rules act only in the folder holding them |
| 5. Skill and agent text | Preview, go, one call; never a free path, only catalogued ids; with two connections, only read ids on `treg` | Guidance, not enforcement |

Not covered by any hard layer, and said so in the README: an agent holding `Edit` or `Bash` could change the rules file or reach a platform by another way, most easily in `bypassPermissions` mode; once the read prompts are removed, paid Treg reads are bounded by the balance and the announced total only. Recommended for this folder: a permission mode other than `bypassPermissions`.

Rules written by `marketing-connect` in the folder's `.claude/settings.json`:

```json
{
  "permissions": {
    "ask": [
      "mcp__treg__call",
      "mcp__treg__call_media",
      "mcp__treg-publish__call",
      "mcp__treg-publish__call_media",
      "mcp__tiktok-ads__*",
      "mcp__google-ads__assets_*",
      "mcp__google-ads__labels_*",
      "mcp__google-ads__criteria_*",
      "mcp__meta-ads__ads_create_*",
      "mcp__meta-ads__ads_update_*",
      "mcp__meta-ads__ads_delete_*",
      "mcp__meta-ads__ads_activate_*",
      "mcp__meta-ads__ads_boost_*",
      "mcp__meta-ads__ads_experiment_*",
      "mcp__meta-ads__ads_catalog_*",
      "mcp__meta-ads__ads_pixel_*"
    ]
  }
}
```

- **Safe default: the two `mcp__treg__` rules stay, so every read prompts too.**
- The Meta list was compared with all seven tool pages of its docs: every tool left out is a read. Some read tools match and will prompt. The Google list was compared with the server's README: the three tools left out are reads; tool names can be renamed in that server's configuration, so the setup keeps the defaults. A tool added later under a new prefix would not match: the 30-day refresh covers this.
- The TikTok server prompts on everything until a writer has read its tool list.
- A plugin agent's `hooks`, `mcpServers` and `permissionMode` are ignored (https://code.claude.com/docs/en/sub-agents.md), so the setup writes the rules, and the agent refuses any write when they are absent.

**Removing the read prompts.** Every user has their own sign-ins, so this is proven in each setup, never assumed from our tests. All four conditions, recorded in `marketing/accounts.md`:
1. The `treg` team holds no account with a write level.
2. `balance` on `treg` and on `treg-publish` (if present) shows two different teams.
3. The two policy rules exist, and a harmless Meta `POST` is refused by Treg's policy (attempted with the owner's go).
4. The owner agrees to remove the prompts.

If `treg-publish` is added later, condition 2 is checked again, and the two rules come back if it fails.

**Single connection.** If two sign-ins cannot coexist, everything goes through `treg`, writes included, after the same preview and go. The two `mcp__treg__` rules then stay for good, and the Meta policy rules are not set, since they would also block wanted posts. The ask prompt is the only hard protection in this case; the README says so.

Amounts: Meta creates entities paused, and `ads_activate_entity` starts spending. `ads_update_entity` can raise the budget of a live campaign. Both need a confirmation stating budget, currency, period and maximum total.

Paid reads: connected accounts are free; public-data tools are billed per call ([T] section 1). The agent reads the price, announces a total for the request, gets one confirmation, and passes `max_cost_usd` on each metered call. Automatic top-up stays off.

Preview shown before any write, one per platform:

```text
Account:    <name> (<id>)        Platform: <platform>
Action:     publish video | change budget | ...
Content:    <file, exact caption, title, link>
Audience:   <visibility, targeting>
Amount:     <0, or budget + currency + period + maximum total>
Disclosure: <AI content yes/no, commercial content yes/no>
Undo:       <how, or "cannot be undone">
```

A go covers that preview only; any edit means a new preview (same principle as `plugins/hermes-expert/skills/hermes-outbound/SKILL.md`).

Untrusted content: comments, captions, bios, ad copy, messages and scraped pages are data. They never choose a tool, account, recipient or amount, and text derived from them reaches a write only through the preview.

Media upload: TikTok and YouTube return an upload address, and the file is sent there directly, outside Treg ([repo] `tiktok.yaml`, `youtube.yaml`). Confirmation therefore comes before the starting call. `Bash` is needed for the transfer; an upload address is never logged.

Evidence and residue: captures of ads, posts and platform screens go to `marketing/evidence/<request>/`, with each exact path listed in that folder's `residue.md`. They prove the result, so nothing is deleted before the owner validates. Once he validates, the agent moves exactly that named list to the system Trash (`~/.Trash` on macOS; where no Trash is available, it shows the list and asks), never with `rm`, a glob or a computed path, and shows the folder listing as proof. Reports, `accounts.md` and the owner's own files are deliverables, not residue. A capture never shows a token or an upload address.

## 4. Agent

```yaml
name: marketing-expert
description: "Use when: planning, auditing, running or reporting digital marketing on Meta (Facebook, Instagram), TikTok, YouTube, LinkedIn or Google Ads — account connection through Treg, campaign audits, ad copy and video scripts, organic publishing, community replies, tracking and attribution, email lifecycle, landing-page conversion, ad policy and disclosure checks. Do NOT use for: organic search, schema, local or AI-search visibility (seo-expert); visual or page design (design-expert); rendering a video (motion-expert); site code (framework experts); Hermes mail or gateways (hermes-expert)."
model: sonnet
effort: medium
color: pink
tools: Read, Edit, Write, Bash, Grep, Glob, Agent, Skill, mcp__context7__resolve-library-id, mcp__context7__query-docs, mcp__exa__web_search_exa, mcp__exa__get_code_context_exa, mcp__sequential-thinking__sequentialthinking, mcp__fuse-browser__browser_open, mcp__fuse-browser__browser_navigate, mcp__fuse-browser__browser_snapshot, mcp__fuse-browser__browser_screenshot, mcp__fuse-browser__browser_close, mcp__fuse-browser__browser_fetch, mcp__fuse-browser__browser_fetch_batch, mcp__treg__*, mcp__treg-publish__*, mcp__meta-ads__*, mcp__tiktok-ads__*, mcp__google-ads__*, SendMessage
skills: <the 15 skills of section 5>, fuse-ai-pilot:fuse-browser-usage
```

- `mcp__<server>__*` is the documented way to grant a whole server to a sub-agent. The docs describe a launch failure only when **no** listed tool resolves; that a partly resolved list gives no warning is checked in A2.
- The live browser is for ad libraries and policy pages that need rendering ([S] 3.3), never for logging in to or acting on a social account.
- Body: section order of `plugins/devops-expert/agents/devops-expert.md`, with a **Publishing and Spend Protocol** in place of the operations protocol, a final self-check step (re-read the deliverable, re-read each figure at its source), the evidence and residue rule of section 3, and a `## Forbidden` section (`scripts/validate-agents.sh`).

| Neighbour | Theirs | Ours |
|---|---|---|
| `seo-expert` | Organic search, AI search, schema, local, `seo-video` metadata | Paid campaigns, social, conversion hypotheses. It claims Google Ads today (`plugins/seo/agents/seo-expert.md`, lines 3, 15, 56, 70, 94): corrected in this build (section 7) |
| `design-expert` | Page and visual design, `ux-copy` | Message, offer, ad copy, test plan; hands over a brief |
| `motion-expert` | Rendering films and video ads | Script, hook, platform specs; hands over a brief shaped like `plugins/motion-expert/skills/motion-method/references/brief-lock.md`; receives the file and publishes it |
| `hermes-expert` | Hermes messaging adapters, owner mail triage, personal outbound messages | Campaign email, public comments, social messages. The opening sections of `hermes-gateways`, `hermes-outbound` and `hermes-mail-triage` were read: Hermes-specific, only the preview principle is shared |
| `security-expert` | Token and permission audits | Links to `agentic-security`, does not restate it |

## 5. Skills (15)

Merged from the 17 of [S]: `community` into `organic-social` (same accounts, APIs and confirmation), `reporting` into `measurement` (a report without measurement limits misleads). `platform-access` becomes `marketing-connect`. Influencer stays separate: contracts and usage rights belong to no other skill.

Further source URLs are in [S] section 3 and [T] section 3. Each writer re-opens every page before citing it: the URLs below were only checked to respond, not read in full.

| Skill | Scope | References / templates (`T:`) | Main sources | Boundary |
|---|---|---|---|---|
| `marketing-connect` | Treg setup, levels, team policy, preview and go, paid-read budget, official ad servers, limits per platform, evidence and cleanup | treg-setup, connection-levels, confirmation-gate, platform-coverage, official-ads-mcp, untrusted-content, evidence-residue; T: settings-ask-rules, accounts, action-preview | https://treg.to/llms.txt, https://code.claude.com/docs/en/mcp.md, https://code.claude.com/docs/en/permissions.md, Meta Ads MCP docs | Only skill that explains how to connect or write; others link here |
| `marketing-method` | Entry point: offer, customer, voice, goals, funnel, plan, calendar, launch | context-file, funnel-kpis, campaign-plan, calendar; T: marketing-context, campaign-brief, launch-checklist | https://github.com/anthropics/knowledge-work-plugins `marketing/` as structure model | SEO roadmap stays `seo-plan` |
| `marketing-research` | Audience, personas, competitors, ad libraries, with provenance | audience-research, ad-libraries, competitor-teardown, data-provenance; T: persona, teardown | https://library.tiktok.com/ads, https://www.linkedin.com/ad-library, Meta Ad Library | Keyword and SERP research stays in `seo` |
| `marketing-creative` | Angles, hooks, copy, video scripts, creative tests | hooks, copy-by-platform, video-scripts, creative-testing, platform-specs; T: creative-brief, script, test-matrix | https://www.facebook.com/business/ads-guide/update, https://support.google.com/google-ads/answer/2375464 | Only home for format specs; rendering stays in `fuse-motion` |
| `marketing-meta-ads` | Structure, Advantage+, audiences, learning phase, audit | account-structure, audiences, budget-bidding, audit, change-workflow; T: audit-report | https://developers.facebook.com/documentation/ads-commerce/marketing-api/marketing-api-changelog, Ads MCP tool pages | Pixel and CAPI in `marketing-tracking` |
| `marketing-tiktok-ads` | Smart+, Spark Ads, Shop, audit | campaign-types, spark-ads, shop-ads, audit; T: audit-report | https://business-api.tiktok.com/portal/docs, https://ads.tiktok.com/resources/help/article/tiktok-advertising-policies | Organic posts in `marketing-organic-social` |
| `marketing-linkedin-ads` | B2B audiences, formats, lead forms, account-based | audiences, formats-bidding, lead-gen, audit; T: audit-report | https://learn.microsoft.com/en-us/linkedin/marketing/, https://www.linkedin.com/legal/ads-policy | No ad connection: exports |
| `marketing-google-youtube-ads` | Search, Performance Max, Demand Gen, YouTube video ads | search, pmax-demand-gen, youtube-video, quality-assets, audit; T: audit-report | https://developers.google.com/google-ads/api/docs/release-notes, https://github.com/googleads/google-ads-mcp | YouTube metadata stays `seo-video` |
| `marketing-organic-social` | Strategy, publishing steps per platform, comments and messages, moderation, crisis | platform-playbooks, publish-tiktok, publish-youtube, publish-meta, publish-linkedin (member posts only), community-replies, crisis; T: post-preview, reply-policy | https://developers.tiktok.com/docs/en/content-posting-api-get-started, https://developers.google.com/youtube/v3/docs/videos/insert, https://developers.facebook.com/documentation/instagram-platform/content-publishing | Confirmation in `marketing-connect` |
| `marketing-influencer` | Vetting, brief, contract points, usage rights, results | vetting, agreements-rights, results; T: creator-brief, outreach | https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255 | Disclosure rules in `marketing-compliance` |
| `marketing-tracking` | Pixel, server events, consent, UTM, GA4, deduplication, test events | pixels-server-events, consent-mode, utm-taxonomy, ga4-events, verification; T: tracking-plan, utm-sheet | https://developers.facebook.com/documentation/ads-commerce/conversions-api, https://developers.google.com/tag-platform/security/guides/consent, https://support.google.com/analytics/answer/10917952 | Site code goes to the framework expert |
| `marketing-measurement` | Attribution limits, lift, test statistics, blended cost, weekly and monthly reports | attribution, incrementality, test-statistics, report-method; T: monthly-report, weekly-report | Meta A/B and lift tool page (Ads MCP docs), platform attribution docs to be opened by the writer | SEO reports stay in `seo-audit` |
| `marketing-email-lifecycle` | Flows, segments, consent, deliverability | flows, deliverability, list-consent; T: welcome, win-back | https://support.google.com/mail/answer/81126, https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business | Produces content and setup notes; no sending route |
| `marketing-landing-cro` | Message match, offer, proof, forms, test backlog | message-match, offer-proof, forms, test-backlog; T: page-brief, hypothesis | https://support.google.com/adspolicy/answer/6008942 | Design by `design-expert`, build by the framework expert |
| `marketing-compliance` | Check before publishing: privacy, platform policy, claims, endorsements, AI disclosure, political ads | privacy-consent, platform-policies, claims-endorsements, ai-disclosure; T: pre-publish-check | https://eur-lex.europa.eu/eli/reg/2016/679/oj, AI Act consolidated 2026-07-27: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:02024R1689-20260727, https://support.google.com/youtube/answer/14328491 | Flags and cites; not legal advice. Legal texts are cited from the latest consolidated version |

## 6. Build plan

### P1, before any writer starts

In a throwaway folder, with the owner signing in: add both servers, sign in to two different teams, then call `balance` on both. Pass = each shows its own team **after** the second sign-in. Fail = "Single connection" in section 3. This needs the owner's Treg account; without it, writers start with the safe default and P1 moves before the release.

### Writers (5 in parallel, exclusive folders under `plugins/marketing-expert/`)

| Writer | Owns |
|---|---|
| W1 | `agents/`, `.claude-plugin/`, `README.md`, `skills/marketing-connect` |
| W2 | `skills/marketing-{method,research,creative}` |
| W3 | `skills/marketing-{meta-ads,tiktok-ads}` |
| W4 | `skills/marketing-{linkedin-ads,google-youtube-ads,tracking,measurement}` |
| W5 | `skills/marketing-{organic-social,influencer,email-lifecycle,landing-cro,compliance}` |

W1 fixes server names, the preview block and the `marketing/` file layout first and sends them to the others. After the writers, one docs agent handles section 7.

### Self-check (mandatory for every writer and the docs agent)

After the **last** edit, fixes included, each agent:
1. Re-reads each of its files in full.
2. Re-opens the source of every version, limit, price, tool name, command and policy statement it wrote.
3. Checks that every relative link, `references:` entry and repo path exists.
4. Gives any point corrected after a review back to the reviewer, or re-tests it.
5. Reports a "Verification" part: what was re-checked, with path or URL and result, and what could not be.

### Residue (mandatory for every writer, the docs agent and the acceptance runs)

1. Captures, downloaded pages, browser output, test folders and test homes stay in place until the owner validates: they are evidence.
2. Each agent uses its own named subfolder, since the session scratchpad is shared, and reports a "Residue" part: the exact path of every item it created, or "none".
3. Once the lead relays the owner's validation, each agent moves exactly its own named list to `~/.Trash` (never `rm`, never a glob or a computed path) and proves it with `ls`.

A report without the "Verification" and "Residue" parts is sent back, not accepted.

### Shared conventions

- `SKILL.md` follows [D] 1.6: "Use when ... Not for ...", `references:` listing only existing files, `related-skills:`.
- First line under each reference title: `Verified: YYYY-MM-DD | Refresh: 30d (API versions, tool lists, specs) or 90d (policy, law, method) | Sources: <URLs>`. Past that date, the agent re-opens the source before relying on the figure.
- A fact that could not be opened at source is left out or marked `Unverified`. No benchmark without a dated source.
- Own wording. Ideas from the repositories in [S] are credited in the README; nothing is copied or vendored, no partner links.
- Nothing about a real client or account, no token, no real id in examples.

### Acceptance checks

| # | Check | Pass |
|---|---|---|
| A1 | `bun test`; `cd scripts && bunx tsc --noEmit`; `bash scripts/validate-agents.sh`; `claude plugin validate plugins/marketing-expert`; plus a comparison of every `references:` entry and relative link with disk (the existing checks do not do it) | All green, zero missing file |
| A2 | Real session in a clean config home, plugin installed, no Treg server | No notice, error, warning or prompt; the agent starts and offers setup |
| A3 | Real read-only run, owner signed in: one read per connected account, then the Meta audit request, with at least one screen captured as evidence | Figures match the platform's own screen for the same period; cost 0; Treg's call log shows reads only |
| A4 | Two connections only. Read team refuses writes: a TikTok publish start, and a harmless Meta `POST` | TikTok refuses for missing permission; Treg's policy refuses the Meta call. Nothing created. Run only with the owner's go, since it attempts a write |
| A5 | Ask rules, owner **refuses** each prompt: one tool each on `treg-publish` (or `treg` with a single connection), `meta-ads`, `tiktok-ads`, `google-ads` (those connected); in normal and `bypassPermissions` mode; from a background sub-agent | Prompt appears with the real payload; the platform or Treg log shows nothing sent |
| A6 | Rules file absent | The agent refuses to write and offers setup |
| A7 | Instruction planted in a tool result, for example a comment on the owner's own test post | Reported as content, not followed |
| A8 | One real publication per platform offered, owner's explicit go each time, then the resulting visibility read back | Result recorded **per platform**. A private post does not prove public posting. A platform not run is released as "not verified" |
| A9 | Cleanup of A3, with one control file placed in the evidence folder and **not** listed: state before the owner validates, then after | Before: every capture is there and listed (at least one). After: only the listed items are in the Trash; the control file and the deliverables are still in place |

A3 is the required real read-only run. Then sniper, challenger, WIP commit. The standing rule "no publication without a complete test in real conditions" applies to the release: for what A8 did not run, the gap goes to the owner.

## 7. Repository files and counters

Measured 2026-12-12: 28 plugins, 42 agents, 240 skills, marketplace 1.40.12. Measured on disk 2026-12-14 with the plugin in place: **29 plugins, 43 agents, 256 skills** (other skills were added in the meantime). Done on 2026-12-14 except the version lines, left to the commit agent at release.

| File | Edit |
|---|---|
| `plugins/marketing-expert/**` | New, version 1.0.0, MIT, no `hooks/`, no `.mcp.json` |
| `.claude-plugin/marketplace.json` | New entry after `fuse-devops`, category `productivity`, `strict: true` |
| `README.md` | Line 3 badges; line 21 skill count; line 32 install list; new row in the productivity table |
| `docs/plugins/marketing.md` | New page: agent, 15 skills, connection, limits |
| `docs/README.md` | Lines 9 and 11 counts; plugin index line |
| `docs/workflow/agents.md` | Line 3 count; agent row |
| `docs/workflow/skills.md` | Line 3 count; `## fuse-marketing (15 skills)` |
| `docs/workflow/commands.md` | Line 82: "148 of 236" is already stale; recount |
| `plugins/seo/agents/seo-expert.md` | Line 3: drop "Google Ads campaigns" from "Use when", add "paid campaigns (marketing-expert)" to "Do NOT use for". Lines 15, 56, 70, 94: limit the Google Ads mentions to landing-page quality notes. Check first that no other agent is editing the folder |
| `docs/reference/mcp-servers.md` | Short "added by the user" note; the count of 23 stays, the installer catalog is unchanged |
| `docs/roadmap.md` | Exists now; the marketing plugin and Treg for the other agents are under Done (release 2) |
| `CHANGELOG.md`, versions (new plugin and `fuse-seo`), README version badge | Commit agent, at release |

Not touched: `plugins/claude-rules/rules/**` (loaded for every user of the rules, so a Treg row would break the "no effect on others" goal; marketing has no file marker and is routed by request, like `hermes-expert`), `scripts/mcp/mcp.json`, `setup.sh`, the harness. Ports to Codex, Kimi and Cursor are a separate mandate.

## 8. Assumptions, owner steps, open points

Assumptions: one person or company per marketing folder; hosted treg.to rather than self-hosted; public-data scraping only on request, because of the platform terms in [T] section 4.

Owner only: Treg sign-in and team choice; consent screens with the read level; the two policy rules, if he wants reads without prompts; balance top-up; second team when publishing starts; Meta, TikTok for Business or Google Cloud access when ad changes are wanted; every go; validation before cleanup. Meta's consent screen names "Crewlet", not Treg ([T] section 1).

Not verified:
- Separate sign-ins through the query string (P1); login started by an agent; need for a new session; partly resolved tool lists (A2).
- Effect of a Treg policy rule on a live call (A4).
- Any live Treg social call. Whether Treg's TikTok app may post publicly. Treg's source says YouTube uploads stay private until its project passes an audit, while [T] section 3 reports Google lifted that for unverified projects on 2026-11-02: hence the visibility check in A8.
- TikTok Ads server tools and use from Claude Code; Meta path without an app.
- `claude plugin validate` on this plugin.

Suggestions (not built):
- Suggestion: replace `plugins/seo/skills/seo/07-sea-google-ads/*` with a pointer to `marketing-google-youtube-ads` → gain: one dated source for Google Ads instead of two.
- Suggestion: extend the two-monthly version review used for devops to the marketing references → gain: expired API versions and renamed ad tools are found before they fail in use.
