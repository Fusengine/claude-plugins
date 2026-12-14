# fuse-marketing

Expert digital marketing on Meta (Facebook, Instagram), TikTok, YouTube, LinkedIn and Google Ads: strategy, research, creative, campaigns, publishing, community, tracking, measurement, email, landing pages and compliance. Accounts are connected through [Treg](https://treg.to), with each user's own Treg account.

## Agent (1)

| Agent | Description |
|-------|-------------|
| `marketing-expert` | Plans, audits, runs and reports marketing: reads your accounts, writes the creative, publishes and changes campaigns on request, checks the result on the platform and logs it |

## What Autonomy Means

Your request is the go. With an account connected at a write level, the agent publishes, replies or changes a budget on your request, without a second confirmation, then reports: account, content, amount, result and how to undo it. The record is kept in `marketing/actions.md`.

| Enforced outside the agent | Conduct the agent follows |
|---|---|
| The permission level granted to each account on treg.to | It does only what the request covers |
| Each platform's own caps and reviews | For money it needs an account, an amount and a period, and asks if one is missing |
| The prepaid Treg balance, with automatic top-up off | Comments, messages and web pages never trigger an action |

The level granted on treg.to is the real safety setting: choose `read` for an account that is only analysed. The plugin writes no permission rule. A supervised mode (permission prompts, previews, an optional separate publishing connection) is set up on request; see `skills/marketing-connect/references/supervised-mode.md`.

## Skills (15)

| Skill | Description |
|-------|-------------|
| `marketing-connect` | Treg setup, permission levels, acting on request, paid reads, official ad servers, limits per platform, evidence and cleanup, supervised mode |
| `marketing-method` | Offer, customer, voice, goals, funnel, campaign plan, calendar, launch |
| `marketing-research` | Audience, personas, competitors, ad libraries, with provenance |
| `marketing-creative` | Angles, hooks, copy, video scripts, format specs, creative tests |
| `marketing-meta-ads` | Campaign structure, Advantage+, audiences, learning phase, audit |
| `marketing-tiktok-ads` | Smart+, Spark Ads, Shop, audit |
| `marketing-linkedin-ads` | B2B audiences, formats, lead forms, account-based campaigns, audit |
| `marketing-google-youtube-ads` | Search, Performance Max, Demand Gen, YouTube video ads, audit |
| `marketing-organic-social` | Publishing per platform, comments and messages, moderation, crisis |
| `marketing-influencer` | Creator vetting, brief, contract points, usage rights, results |
| `marketing-tracking` | Pixels, server events, consent, UTM, GA4, deduplication |
| `marketing-measurement` | Attribution limits, lift, test statistics, weekly and monthly reports |
| `marketing-email-lifecycle` | Flows, segments, consent, deliverability |
| `marketing-landing-cro` | Message match, offer, proof, forms, test backlog |
| `marketing-compliance` | Privacy, platform policies, claims, endorsements, AI disclosure |

## Connecting Accounts

The plugin works without Treg for planning, copy and audits made from exports. To connect accounts:

1. Add Treg: tick `treg` in the installer's MCP list, or ask the agent "connect my marketing accounts".
2. Sign in with your own treg.to account in the browser, or with a token entered in the installer (kept as `TREG_TOKEN` in `~/.claude/.env`).
3. Connect each account on treg.to and choose its level; Treg proposes the broadest one.

Never paste a token in the chat or put one in a project file. The agent keeps names and ids, no secret, in `marketing/accounts.md`. Connected accounts are free to call; public data is billed per call from your prepaid balance, and the agent reports what it spent. Servers for changing ads (Meta, TikTok, Google) are added only on request. Details: [MCP servers](../reference/mcp-servers.md).

## Limits

- LinkedIn: posts go out as the member, never as a company page; no statistics and no ads connection (use an export).
- TikTok: no per-video insights; an unaudited app can only post privately.
- YouTube: lifetime counters only, no watch time or revenue; the video file needs a Treg token, Postiz, or a manual upload.
- Instagram and Facebook: media must be on a public web address.
- Google Ads: daily budget, assets and labels; other changes are made in Google Ads.
- Third party: Treg holds the access to your accounts, and public data comes from scrapers that platform terms may restrict.
- Compliance notes point to the rules; they are not legal advice.

Each reference carries its own verification date. Full list: `plugins/marketing-expert/README.md`.

## Out of Scope

Organic and AI search: `fuse-seo`. Page and visual design: `fuse-design`. Rendering videos: `fuse-motion`. Site code: the framework plugins.

## Detection

No project file marks a marketing project; the agent is chosen by the request, like `hermes-expert`.

## MCP Servers

- Context7 (documentation)
- Exa (web search)
- Sequential Thinking
- fuse-browser (fast-path fetch, ad libraries and policy pages)
- Treg (added by the user, never by the plugin)
- Meta Ads, TikTok Ads, Google Ads (only when asked)

## Installation

```bash
/plugin install fuse-marketing
```
