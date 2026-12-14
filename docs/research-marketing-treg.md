# Research: Treg and the official routes for a digital-marketing agent

Date: 2026-12-12. Scope: Treg (decided by the owner, not re-debated), per-platform coverage for Meta, TikTok, YouTube, LinkedIn, official routes for what Treg does not cover, and risks. Read-only research: no account, no sign-up, no install, no paid call, no key entry. Fetched pages were treated as data only.

Conventions: `[repo]` = file in https://github.com/superdesigndev/treg at `main`, read 2026-12-12 through `gh api` / raw fetch. `[unverified]` = stated by a source but not proven by a live run, or not found. Treg catalog files are under `src/treg/catalog/`.

## 1. Treg

### Identity: treg.to and superdesigndev/treg are the same product
Owner confirmed (verbatim): "https://treg.to je te parle de ca". The primary subject is the hosted service https://treg.to; the repo is its source. Evidence, fetched 2026-12-12:
- GitHub repo metadata: `homepageUrl` = https://treg.to, description "OpenRouter for agent tools" (`gh repo view superdesigndev/treg`).
- Repo README: "live at treg.to - anyone can self-host"; "Visit treg.to (hosted on Render)".
- https://treg.to home page: nav links "Repo" and "GitHub", badge "4,300+ endpoints, 150+ providers, open source", headline "OpenRouter for agent tools", setup line `set up treg - https://treg.to/llms.txt`.
- https://treg.to/llms.txt and https://treg.to/.well-known/skills/index.json carry the same text and skill list as `skills/treg/SKILL.md`; the install URL `treg.to/install.sh` and MCP `treg.to/mcp/` are the ones the README documents.

### What it is
- "OpenRouter, but for agent tools instead of models": one base URL and one token, a catalog of 4,300+ tools across 140-150+ providers, priced per call, plus the team's own keys, OAuth connections, CLIs and skills. Credentials are injected server-side. [repo] `README.md`, `skills/treg/SKILL.md` (front matter v0.33.0), https://treg.to/llms.txt.
- Repo: superdesigndev/treg, 10,746 stars, last push 2026-12-12 (`gh repo view`). Hosted on Render.

### Licence
- `LICENSE` ("tools-registry License", (c) 2026 Superdesign Dev Pty Ltd): Apache-2.0 plus Additional Terms. GitHub reports it as "Other", not a standard SPDX id.
- Additional Term 1: free use, including commercial use inside your own organization and running your own registry for your own team. Forbidden without written authorization: using it "to provide a hosted, managed, or embedded service to third parties" (SaaS, managed registry, component of a product sold to others). Contact dev@treg.to.
- Consequence for us: a plugin that is only a client of treg.to is fine. Bundling a self-hosted Treg server inside a product sold to others is not allowed without authorization.

### Hosted vs self-hosted
- Hosted: treg.to (default). Self-host is supported: "anyone can self-host" [repo] README "Configuration". SQLite for dev, Postgres in prod. Needs `TREG_SECRET_KEY` (Fernet) or `TREG_KMS_KEY_ID`; losing the key makes stored secrets unrecoverable.
- Self-hosting does NOT give the hosted OAuth apps. Social connections need your own approved apps: `TREG_META_CLIENT_ID/_SECRET`, `TREG_INSTAGRAM_CLIENT_ID/_SECRET`, plus TikTok, Google, LinkedIn equivalents (README config table; `oauth_providers.py` `client_id_setting` fields). On treg.to the shared apps are treg's, so app review is on their side. The Meta consent screen shows an app named "Crewlet", a sibling product of the same company (`oauth_providers.py` `_META_CONSENT_NOTICE`).

### How an agent uses it
Three equivalent doors, one token (`SKILL.md`, README Quickstart, `docs/CLAUDE-PLUGIN.md`):
1. Claude Code plugin (no token, no config): `/plugin marketplace add superdesigndev/treg` then `/plugin install treg@treg`, then `/mcp`, pick `plugin:treg:treg`, Authenticate. Installs the `treg` skill and the MCP server.
2. MCP server: `https://treg.to/mcp/` (OAuth; user chooses which team pays; also a Claude.ai custom connector). `/mcp/v2/` is deprecated. MCP tool names: `catalog_search`, `catalog_get`, `call`, `call_media`, `call_result`, `catalog_request`, `balance`, `my_tools`, `resources_list`, `feedback`, `review`, `mark` (`SKILL.md` "Over MCP").
3. CLI: `curl -fsSL https://treg.to/install.sh | sh`, `treg login` (GitHub default, `--email` OTP, `--token` for agents/CI), then `treg catalog search "<job>"`, `treg catalog get <tool-id>`, `treg call <tool-id> --query k=v`, `treg balance`, `treg topup`. A client written for a provider's API can instead prefix the base URL: `https://treg.to/call/<provider>` or `GET https://treg.to/call/https://api.example.com/path` with header `X-Treg-Token`.
- Own tools: `treg upload` (reads `.env`, skills, installed CLIs; `treg scan` is the read-only preview), `treg secret add`, `treg oauth connect`, `treg run <cli>` (local only; server-side runs return 503 per `SECURITY.md`).
- `treg.<capability>` routed tools (e.g. `treg.web.extract`, `treg.web.search`) let treg pick the provider, cheapest first; `X-Treg-Route-Max-Cost` caps per-call cost (default $1).

### Authentication and where credentials live
- Treg token (`X-Treg-Token`) identifies a (user, org) membership. Roles owner/admin/member/viewer; per-member tool allow-list (`treg org access`). README "Teams".
- Provider credentials live on Treg's server, encrypted at rest: AWS KMS envelope encryption when configured, else a Fernet key from the environment (`SECURITY.md`). The proxy never hands the key to the caller. Local `treg run` is sandboxed (locked-down user, egress allow-list).
- Social OAuth is held by Treg: the user consents once in the browser, Treg stores and auto-refreshes the token (README, `treg oauth connect`). Facebook Pages: selecting a Page stores that Page's token privately; one connection acts on one Page (`facebook.yaml` header).
- Credential ladder per call (README): team's own tool, then team's stored secret, then a verified free public route, then treg's own key billed to the team balance.
- Meta responses echo the token: `paging.next/previous` contain `access_token=***`; never follow those links, send the cursor back through treg (`SKILL.md`).

### Pricing and limits
- https://treg.to/pricing (fetched 2026-12-12): prepaid balance, metered per call at the provider's own rate, 0% markup ("that promise is in the terms"), no seats, first $1.00 free, own keys/tools/connected accounts never metered, empty balance stops metered calls with a clear error (HTTP 402 `insufficient_balance` with `topup_url`, [repo] README). Receipts on the page: 50 keywords of SEO demand $0.11; Google ad-library pull $0.015 on the shared key, Meta shared-key rate $0.105 for probe + 20 ads; Instagram creator discovery, 25 creators $0.20. Enterprise SSO is a separate monthly Stripe plan (README). No subscription tier found.
- Per-call prices are per tool: `treg catalog get <id>`. README examples: People API $0.07/profile, Social API $0.05/1k ads, Follower API $0.40/1k followers. Tools on connected own accounts (Instagram, Facebook, TikTok, YouTube, LinkedIn, Meta Ads) are `cost: free`, subject to the platform's own limits. X connections made through treg's app are billed per call ($0.005 read, $0.015 write, `oauth_providers.py`).
- The treg.to home page states the catalog's own view of official-API status: TikTok trends "API: invite-only", Instagram posts/reels "API: app review", creator analytics "not exposed publicly", LinkedIn posts/pages "partner-only"; publishing to socials shown as Postiz-backed OAuth; ads campaign management shown as OAuth (Google, Meta, TikTok Ads).
- No-account mode: stablecoin wallet payment (MPP/x402) when the operator enables it (README). An account can own up to 10 teams.

### Data handling
- Every call is audited (`treg calls`, Activity). Answers may be cached/archived per endpoint licence policy (`cache: forbidden | transient | archive`, default `transient`); a per-org archive opt-out and erasure paths exist (`docs/context/architecture/archive.md`). Credentials echoed by a provider are masked on rows marked `echoes_credential`; on other rows an echoed platform credential is not sanitized (`SECURITY.md`).
- CLI and installer send anonymous usage to PostHog on treg.to; disable with `TREG_TELEMETRY=0` or `DO_NOT_TRACK=1` (README).
- Managed Auth lets a team's end users connect their own accounts through treg's apps and be called with `X-Treg-End-User`; off by default, enabled per team by treg staff (llms.txt, `docs/context/architecture/end-user-connections.md`).

### Existing Claude Code integration
- Yes. Marketplace `superdesigndev/treg`, plugin `treg@treg`, workflow skills installable as `/plugin install <skill>@treg`. Marketing-relevant skills in the repo: `rea-marketing`, `rea-growth`, `rea-seo`, `make-ugc`, `ai-ugc-video`, `doomscroll`, `follower-analysis`, `lead-signals`, `review-analysis` (`skills/` listing; inventory belongs to mkt-skills).

## 2. Coverage per platform (what Treg actually has)

Status comes from each catalog file header, read 2026-12-12. Most social files carry the header "unverified — endpoints require a connected OAuth account" (curated 2026-07-28). Only the Instagram Facebook-backed routes are stated as live-verified 2026-07-28 (`instagram.yaml`). Facebook Page rows "still need a live run with a selected Page" (`facebook.yaml`). Treat everything below as catalogued, not proven, until a call returns data.

### Meta

| Job | Treg tool ids | Route |
|---|---|---|
| Public reading | `anyapi.facebook.*` (profile, search_pages, `post.detail`, `post_comments`, `group.posts`, `ads_search`, `company_ads`, events, marketplace), `anyapi.instagram.*` (`user.posts`, `post.detail`, `post.comments`, `hashtag.posts`, `search.reels`), `tikhub.instagram.user.profile/posts`, `scrapecreators.instagram.user.profile/posts/post.comments`, `justoneapi.instagram.*` | Third-party scrapers, no official OAuth |
| Own-account analytics | `instagram.instagram.user.profile`, `.user.posts`, `.post.comments`, `.account.insights`, `.media.insights`; `facebook.facebook.page.posts`, `.page.insights`; extended: `facebook.x.post-insights`, `.page-feed`, `.page-ratings`, `.page-leadgen-forms`, `instagram.x.user-business-discovery`, `.hashtag-*`, `.user-mentioned-*` | Official Meta OAuth (Instagram Login on `graph.instagram.com/v25.0`, or Facebook Login on `graph.facebook.com/v25.0`). Scopes: `instagram_business_basic`, `instagram_business_manage_insights`; `pages_show_list`, `pages_read_engagement`, `read_insights`, `business_management` |
| Publishing | `instagram.instagram.media.container.create` -> `.media.container.status` -> `.post.publish`; `instagram.instagram.message.send`; `facebook.facebook.page.post.create`, `.page.photo.create`, `.page.video.create`; extended comment reply/hide/delete | Official OAuth. Scopes `instagram_business_content_publish`, `pages_manage_posts`, `publish_video`, `instagram_business_manage_comments`, `instagram_business_manage_messages`. Instagram publishing capped at 100 API posts per 24 h (`instagram.yaml`) |
| Ads management (own account) | Read: `meta-ads.accounts` (`/me/adaccounts`), `meta-ads.campaigns`, `meta-ads.insights`. Write (extended, `kind: action`): `meta-ads.x.campaign-create`, `.adset-create`, `.ad-create`, `.adcreative-create`, `.ad-update`; plus targeting search, reach/delivery estimates, custom audiences, pixels | Official Marketing API on Graph `v25.0`, scopes `ads_read`, `business_management`, `ads_management` (`manage` tier). Header says unverified |
| Ads, competitor (Ad Library) | `meta-ad-library.meta-ads.library.search/advertiser/political/eu_reach` (official `/ads_archive`, pinned Graph v21.0); scraper fallbacks `adyntel.meta-ads.library.search/advertiser`, `apify.meta-ads.library.search`, `scrapecreators` | Official API is free but only returns EU/UK-delivered ads of any type and political/issue ads worldwide; a US-only commercial search returns zero rows by design. Needs a token whose owner passed Meta identity confirmation (`meta-ad-library.yaml` header) |

### TikTok

| Job | Treg tool ids | Route |
|---|---|---|
| Public reading | `tikhub.tiktok.user.profile/videos/video.detail/video.comments/search.videos/hashtag.detail/hashtag.videos`, `scrapecreators.tiktok.*`, `justoneapi.tiktok.*`, `anyapi.tiktok.*` (incl. `video.captions`, `search.users`), `apify.tiktok-shop.search.products` | Third-party scrapers |
| Own-account analytics | `tiktok.tiktok.user.profile` (`GET /v2/user/info/`), `tiktok.tiktok.user.videos` (`POST /v2/video/list/`) | Official Display API OAuth. Scopes `user.info.basic`, `user.info.profile`, `user.info.stats`, `video.list`. `video.insights` and `research.*` are NOT requested, so no per-video analytics (`tiktok.yaml` header) |
| Publishing | `tiktok.tiktok.creator.info`, `.video.publish.init`, `.video.inbox.init` (draft to creator's inbox, discarded after 24 h), `.content.init` (photos), `.publish.status` | Official Content Posting API. Scopes `video.upload` (draft) and `video.publish` (direct) |
| Ads management | `tiktok-ads.accounts`, `.query` (reports), `.campaigns`, `.adgroups`, `.ads`: read-only | Official Business API, but the file states the provider "cannot be connected yet at all" because TikTok's token exchange and `Access-Token` header are non-standard OAuth that treg does not implement. Documented-but-uncalled |
| Ad library / Creative Center | `adyntel.tiktok-ads.library.search.company`, `apify.tiktok-ads.library.search` | Scrapers. No Creative Center tool found in the catalog file names listed; [unverified] absence (code search was unavailable) |

### YouTube

| Job | Treg tool ids | Route |
|---|---|---|
| Public reading | `youtube.youtube.video.detail`, `.video.comments`, `.search.videos`, `.channel.videos.uploads` (any_account, official Data API v3); `tikhub.youtube.*`, `scrapecreators.youtube.*`, `justoneapi.youtube.video.detail` | Data API v3 via a connected OAuth token, or scrapers |
| Own-account analytics | `youtube.youtube.channel.profile` (`channels?mine=true`, lifetime counters only) | YouTube Analytics API is deliberately absent: scope `yt-analytics.readonly` was removed 2026-07-28 (commit 2dd6bcd, per `youtube.yaml` header). No views/watch-time/revenue reports |
| Publishing | `youtube.youtube.video.upload`, `.video.thumbnail.set`; `youtube.extended`: captions, playlists, comments insert/moderate, live broadcasts/streams, channel sections, members | OAuth scopes `youtube.upload`, `youtube`, `youtube.force-ssl` |
| Ads | None (Google Ads is a separate set: `google-ads.accounts`, `.query`, `.google.keywords.ideas`, `.google.keywords.volume`, `.budget.update`, OAuth plus developer token) | Outside the owner's list; YouTube video ads run through Google Ads |

### LinkedIn

| Job | Treg tool ids | Route |
|---|---|---|
| Public reading | `harvestapi.linkedin.user.profile`, `.company.profile`, `.company.search`, `.company.posts`, `.user.posts`, `.post.search/get/comments/reactions`, `.profile.search`, `.leads.search`, `.search.jobs`, `.ads.search`, `.ads.get`; `scrapecreators.linkedin.user.profile`; `anyapi.linkedin.*`; `adyntel.linkedin.search.ads.company/keyword`; `apify.linkedin.search.jobs` | Third-party scrapers |
| Own-account analytics | None. Reading own posts needs `r_member_social` (partner-only); company page stats need Community Management API (`linkedin.yaml` header) | Absent on purpose |
| Publishing | `linkedin.linkedin.user.post.create` (`POST /rest/posts`), `.image.upload.init`, `.video.upload.init`, `.video.upload.finalize`, `.user.profile` (`/v2/userinfo`) | Official OAuth, scopes `openid profile email w_member_social`. Posts as the member only, not as a company page |
| Ads management | None | Absent (needs Marketing Developer Platform) |

### Cross-platform
- `postiz.*` (14 tools: `channels.list`, `post.create`, `post.delete`, `slot.find`, `channel.insights`, `post.insights`, `media.upload`, ...): connection to the Postiz scheduler API (`api.postiz.com/public/v1`, scopes `mcp:read mcp:write`), which fronts many social channels; the treg.to home page shows it as the publishing route for X, Instagram reels, LinkedIn and YouTube. [unverified] which networks and limits Postiz grants.
- Also present, not read in detail: `google-analytics.report/realtime/metadata`, `google-search-console`, `google-business-profile`, `pinterest-ads`, `snapchat-ads`, `microsoft-ads`, `x.*`, `influencersclub`.

### Matrix summary (Treg alone)

| Platform | Public reading | Own analytics | Publishing | Ads management |
|---|---|---|---|---|
| Meta (FB/IG) | scrapers (anyapi, tikhub, scrapecreators, justoneapi) | Yes, official OAuth (IG verified 2026-07-28, FB Pages unproven) | Yes, official OAuth, IG 100 posts/24 h | Cataloged read + write, unverified. Ad Library: official (EU/UK + political) and scrapers |
| TikTok | scrapers (tikhub, scrapecreators, justoneapi, anyapi) | Partial (profile, video list, stats; no video insights) | Yes, official; audit status unknown | Read-only, "cannot be connected yet"; ad library via scrapers; Creative Center not found |
| YouTube | Yes (Data API) and scrapers | Lifetime counters only; no Analytics API | Yes (upload, thumbnail, captions, playlists, comments, live) | Not in Treg (Google Ads is separate) |
| LinkedIn | scrapers (harvestapi, scrapecreators, anyapi, adyntel for ads library) | None | Member posts only, no company page | None |

## 3. What Treg does not cover and the official route

Current versions as of 2026-12-12 (fetched today):
- Meta Graph API latest v27.0 (2026-11-04); v26.0 (2026-07-29); v25.0 (2026-02-18, Graph available until 2028-07-29). Marketing API: v27.0 and v26.0 current, v25.0 until 2027-02-23, v24.0 until 2026-11-10. https://developers.facebook.com/documentation/development/graph-api/changelog , https://developers.facebook.com/documentation/ads-commerce/marketing-api/marketing-api-changelog
- LinkedIn versioned APIs: latest 202611 (header `Linkedin-Version: 202611`); 202601 sunsets 2027-01-15. https://learn.microsoft.com/en-us/linkedin/marketing/versioning?view=li-lms-2026-11
- YouTube Data API v3 (revision history current to 2026-11-16); YouTube Analytics and Reporting APIs (revision history current to 2026-12-03). https://developers.google.com/youtube/data/revision_history , https://developers.google.com/youtube/analytics/revision_history
- TikTok API for Business docs are on v1.3 (MCP docs path `/v1.3`); Content Posting API docs updated 2026-11-26.

Treg pins Graph v25.0 (Facebook, Instagram, Meta Ads) and v21.0 (Ad Library). Meta's tables put Marketing API v25.0 end-of-life at 2027-02-23 and Graph v21.0 at 2027-01-21. Treg's Meta tools will need a version bump upstream before those dates [inferred from the two docs, not a Treg statement].

### Meta Ads management (create/edit campaigns), with a real-spend guard
- Official, first-party, preferred: Meta ads MCP server, remote-hosted `https://mcp.facebook.com/ads`. Tool groups: reporting, ad creation/management, catalogs, signals/datasets, help, A/B tests and conversion lift, activity logs. Open beta announced 2026-04-29; own-developer-app support and "ads MCP server rules" (governance over what agents may do, including budget changes) added 2026-07-16. https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview , https://business.meta.com/news/meta-ads-ai-connectors/
- Auth: OAuth (Facebook Login for Business), user access token, or system user token (Employee-role only; Admin-role is refused). Minimum permissions `ads_mcp_management` plus `ads_read` or `ads_management`; more tools need `catalog_management`, `business_management`, `pages_show_list`, `instagram_basic`. Claude Code: `claude mcp add --transport http --client-id <META_APP_ID> meta-ads https://mcp.facebook.com/ads`. A Meta app is not required on the no-app path (Meta Help Center article 1456422242197840). https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started
- Raw API route: Marketing API v27.0 on `graph.facebook.com`, permission `ads_management`. Access tier renamed 2026-05-04: "Limited access" and "Full access"; auto-approval threshold 500 Marketing API calls in 15 days with error rate under 15% (rolling 500 requests); screen recording no longer required. Changelog URL above.

### Meta Ad Library, full coverage
- Official API: `/ads_archive` (what `meta-ad-library` wraps). Commercial ads only for UK/EU, political/issue ads worldwide. Requires the token owner's identity confirmation. For US commercial ads there is no official API; only the web UI or scrapers (Treg's `adyntel`, `apify`, `scrapecreators`). Source: `meta-ad-library.yaml` header [repo]; not re-fetched from Meta today, so [unverified at source].

### TikTok ads management and reporting
- Official, first-party: TikTok for Business MCP Server, about 400 tools (campaigns incl. Upgraded Smart+, GMV Max, reporting, catalogs, creative assets, audiences, Business Center). URLs: full `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-flat`, progressive (about 40 core tools, others on demand) `https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer`. No developer account or app needed for the ready-made-agent path; needs a TikTok for Business account; authorization valid 30 days; 6 queries per second per tool per user; tools vary by region/account. Custom agents run their own OAuth 2.0 + PKCE (access token 24 h, refresh 30 d). https://business-api.tiktok.com/portal/docs/tiktok-ads-mcp-server/v1.3 , https://business-api.tiktok.com/portal/docs/how-to-connect-to-tiktok-for-business-mcp-server/v1.3 , https://business-api.tiktok.com/portal/docs/how-to-connect-a-custom-agent-to-tiktok-for-business-mcp-server/v1.3
- Raw route: TikTok API for Business (Marketing API) with a long-lived API access token via its authorization workflow (same docs).

### TikTok organic: insights and posting at scale
- Per-video insights need the `video.insights` scope, not in Treg's grant. Official Display API and Content Posting API need your own TikTok for Developers app, the Content Posting product with Direct Post toggled on, and the `video.publish` scope approved. Unaudited clients can only post `SELF_ONLY` (private), up to 5 users per 24 h; an audit lifts it; posting cap about 15 posts per day per creator; no watermarks or branding; a tool that only uploads for accounts you or your team manage is "not acceptable" intended use. https://developers.tiktok.com/docs/en/content-posting-api-get-started , https://developers.tiktok.com/docs/en/content-sharing-guidelines (updated 2026-11-26 and 2026-11-30)
- Impact: [unverified] whether treg's TikTok app is audited. If not, anything posted through `tiktok.video.publish.init` is private-only.
- Research API: public data, but only for qualified non-commercial researchers in listed regions; not usable for marketing. https://developers.tiktok.com/products/research-api/
- Creative Center and Commercial Content API: no official API route found in the sources read; the TikTok developer nav lists a Commercial Content API (not read). [unverified]

### YouTube Analytics (own channel)
- Official: YouTube Analytics API (targeted queries) and Reporting API (bulk). Scopes: `https://www.googleapis.com/auth/yt-analytics.readonly` (activity metrics), `.../yt-analytics-monetary.readonly` (revenue and ad performance), `.../youtube` and `.../youtubepartner` for groups. Requests must be authorized by the channel or content owner (`ids=channel==MINE`). https://developers.google.com/youtube/analytics/channel_reports , https://developers.google.com/youtube/reporting
- Quota (Data API): default per project is 100 `search.list` calls, 100 `videos.insert` calls and 10,000 units per day for all other endpoints; more needs a compliance audit and the audit/quota extension form. Uploads from unverified projects are no longer forced private (since 2026-11-02). https://developers.google.com/youtube/data/guides/quota_and_compliance_audits , revision history above. This is stricter than the single "10,000 units" in Treg's `youtube.yaml` header.
- Needs: own Google Cloud project, OAuth client, consent for the scopes (Google sensitive-scope verification: [unverified], not read).

### LinkedIn: company pages, page analytics, ads
- Official: Community Management API (company page posts, comments, reactions, follower/page/share statistics, video analytics; member analytics). "Vetted Product" with a Development Tier (limited volume) and a Standard Tier (screencast per use case). Advertising API (campaigns, creatives, ad analytics), Lead Sync, Conversions, Matched Audiences are separate products. Process: create a LinkedIn Page, create a developer app, check restricted use cases, apply per product on the app's Products tab. https://learn.microsoft.com/en-us/linkedin/marketing/community-management/community-management-overview , https://learn.microsoft.com/en-us/linkedin/marketing/quick-start , https://learn.microsoft.com/en-us/linkedin/marketing/overview
- Version header required on `/rest/*`: `Linkedin-Version: 202611` plus `X-Restli-Protocol-Version: 2.0.0`.
- Own-profile analytics for members: listed under Community Management member analytics; no self-serve route confirmed [unverified].

### Official MCP servers
- Meta and TikTok each publish a first-party ads MCP (above). YouTube and LinkedIn: none found in my searches [unverified].

## 4. Risks to design around

### Platform terms: scraping and automation
- Treg's public-data reading for TikTok, Instagram, Facebook, LinkedIn and the Ad Library runs on third-party scrapers (tikhub, scrapecreators, anyapi, justoneapi, harvestapi, adyntel, apify). Treg's own catalog comments call them "unofficial and break when Meta changes the page" (`meta-ad-library.yaml`).
- LinkedIn User Agreement (effective 2025-11-03) section 8.2: do not use "software, devices, scripts, robots or any other means ... to scrape or copy the Services, including profiles and other data", nor "bots or other unauthorized automated methods" to create/comment/like/share posts or drive inauthentic engagement, nor "copy, use, display or distribute any information ... obtained from the Services, whether directly or through third parties (such as ... data aggregators or brokers)". https://www.linkedin.com/legal/user-agreement
- Meta Terms of Service 3.2 and Automated Data Collection Terms (effective 2024-10-07): automated collection needs prior written permission via Meta's formal process; accepting the terms is not that permission; collected data may not be sold or transferred. Quoted from a secondary source dated 2026-09-08 (https://www.aisocialmedianow.com/blog/is-scraping-social-media-legal); the Meta page did not render in my fetch, so [unverified at source].
- TikTok ToS: "Our Services are provided for private, non-commercial use" (same secondary source, [unverified at source]).
- Design consequence: label every tool result with its provenance (official OAuth vs scraper), prefer the official route when one exists, keep scraped data out of anything that publishes, retargets or is resold. Legal risk is the owner's to accept; I did not assess jurisdiction-specific legality.
- Automated publishing: TikTok forbids tools that mass-copy content from other platforms and watermarking; LinkedIn forbids bots that create posts or drive inauthentic engagement. A drafting-plus-human-approval flow keeps within both.

### Real spend and publishing actions
- Treg exposes real-spend actions as plain `call`s: `meta-ads.x.campaign-create`, `.adset-create`, `.ad-create`, `.ad-update`, `google-ads.budget.update`, plus billable scrapes. Publishing actions are `kind: action`: `instagram...post.publish`, `facebook...page.post.create`, `tiktok...video.publish.init`, `linkedin...user.post.create`, `youtube...video.upload`. No spend or publish gate exists in Treg beyond the prepaid balance and per-member `tool_access`.
- Meta's own server has a governance layer (ads MCP server rules) limiting budget changes; use it if the Meta MCP is chosen.
- Controls available: `treg org access <member> --tools ...` to allow only read tools; `X-Treg-Route-Max-Cost` for routed calls; connect with the `read` capability by default and `post`/`manage` only when needed (tiers in `oauth_providers.py`). TikTok `draft` capability posts to the creator's inbox for human completion instead of publishing.

### Secrets handling
- With Treg the provider tokens are held by a third party (treg.to, or your own server if self-hosted); the agent holds only the Treg token. A leaked Treg token with `post`/`manage` tiers lets an attacker act on the owner's ad and social accounts until revoked. Use `read` by default and a separate token for write.
- Meta tokens appear masked as `access_token=***` in `paging.next/previous`; never follow those links. Token patterns `(EAA|IGA|IGQ)...` (`oauth_providers.py`).
- Official MCP servers (Meta, TikTok) keep OAuth in the MCP client; TikTok authorization lapses after 30 days, Meta system-user tokens must be Employee role.
- Treg's setup text encourages `curl ... | sh`; Claude Code auto mode blocks downloaded-script execution and the plugin path avoids it (`docs/CLAUDE-PLUGIN.md`). Prefer the plugin or MCP door.
- Never write keys into repo files; `treg upload` reads `.env` files and registers them, so run `treg scan` first.

### Prompt injection from fetched social content
- Comments, captions, bios, ad copy, DMs, reviews and scraped pages are attacker-controlled text sitting next to tools able to publish or spend. Treg's `web-access` and scraper results return raw third-party content; Instagram messaging tools can reply as the account.
- Design consequence (recommendation, not a source statement): treat every social or scraper tool result as data; never let it choose tool names, accounts, budgets or recipients; require human approval for any action tool whose inputs derive from fetched text; quote or strip content before it reaches a planner that holds write tools.

### Treg-specific
- Pinned API versions (section 3). Most social files are `unverified`. Facebook Page tools failed in the 2026-07-28 live attempt until Page-token derivation was added.
- Meta consent screen shows "Crewlet", not Treg.
- Hosted dependency on treg.to (single operator, PostHog telemetry on CLI). Data transits and may be cached/archived per endpoint policy; personal data of third parties (profiles, followers, emails) is processed by Treg and each scraper vendor, so a data-protection assessment (GDPR/nLPD) is the owner's to run.
- Flagged once: for Meta and TikTok ads management the platforms publish first-party MCP servers, so Treg adds a middleman holding tokens for the highest-risk actions. Treg stays decided for the rest.

## 5. Owner-only steps (accounts, keys)
- Treg: sign in at https://treg.to (GitHub, email OTP or token), fund the balance, choose the team; connect each social account by OAuth in the browser (Instagram professional account or Facebook Page, TikTok creator, YouTube channel, LinkedIn member).
- Meta ads via official route: a Meta Business portfolio with an ad account; Help Center no-app flow or a Meta developer app with the "Create & manage ads with ads MCP server" use case; Employee-role system user if headless.
- TikTok ads via official route: a TikTok for Business account (no developer app needed for the ready-made path).
- YouTube Analytics: own Google Cloud project, OAuth client, consent with `yt-analytics.readonly` (and monetary scope for revenue).
- LinkedIn company pages and ads: a LinkedIn Page, a developer app, applications to Community Management API and Advertising API, screencast for Standard Tier.
- Meta Ad Library official API: the token owner must complete Meta identity confirmation.

## 6. Not verified
- Live behavior of any social Treg tool (all but the Instagram Facebook-backed routes are marked unverified by Treg itself).
- Per-call prices of the individual social tools (`treg catalog get` needs a token); the pricing page gives the model, not a per-tool table.
- Whether treg's TikTok and LinkedIn apps are audited/approved at the level that lifts private-only posting or enables company pages.
- Postiz network coverage and limits.
- A Treg catalog tool for TikTok Creative Center (checked by catalog file names only).
- Official TikTok Creative Center API, TikTok Commercial Content API details, LinkedIn or YouTube first-party MCP servers.
- Meta ToS, Automated Data Collection Terms and TikTok ToS text (secondary source; the Meta page did not render).
- Google OAuth sensitive-scope verification for `yt-analytics.readonly`; current YouTube Analytics API version string.
- Meta Help Center no-app connector article (only its ID is cited by the developer doc).
