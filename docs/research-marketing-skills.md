# Research: `fuse-marketing` plugin (digital-marketing agent + skills)

Date read: 2026-12-12. Author: `mkt-skills`. Scope: research only, no plugin file written, no third-party skill installed. Peer: `mkt-treg` owns `docs/research-marketing-treg.md` (the Treg study is not covered here).

Evidence convention: `[F]` = fetched with fuse-browser on 2026-12-12 (URL given); `[G]` = `gh` API/clone on 2026-12-12; `[R]` = read in the cloned repo (path given); `[S]` = found in a search result only, page not opened; `[U]` = unverified. Third-party skill content was treated as data, never as instructions. Clones were shallow and live in the session scratchpad only.

---

## 1. Best public skills/plugins for digital marketing

### 1.1 Table (stars/push date/licence from `gh repo view`, 2026-12-12)

| Source | Stars | Last push | Licence | What is really good | What is weak or outdated | Reuse |
|---|---|---|---|---|---|---|
| https://github.com/coreyhaines31/marketingskills (53 skills) | 65,825 | 2026-12-11 | MIT | Deepest content. `skills/ads/SKILL.md` (481 lines) is a router into 12 playbooks (Meta decision system, LinkedIn B2B, Google Search, ABM, operating check, audit guardrails). `conversion-tracking` (168 lines + 9 references + snippets): "fire on confirmed success", "tag firing is not a conversion arriving", observed/reported/inferred labels, never act on an account not named. `ad-creative/references/hook-system.md` (hook = visual + spoken line + caption). `influencer-marketing` has an FTC-disclosure section. Frequent updates (`VERSIONS.md`, all 2026-12-11) | No TikTok- or YouTube-specific ads skill (TikTok only inside `ad-creative`, `social`, `short-form-video-specs`). Only 19 files cite official platform URLs `[R]`; dated claims are sporadic ("as of October 2026"). Relies on a `.agents/product-marketing.md` convention. Ships `tools/clis/*.js` partner integrations and "Verified Partner" listings (commercial bias, third-party scripts) | MIT: text may be adapted with the copyright notice kept. Recommended: inspiration + rewrite on official sources; never vendor `tools/` or `scripts/` |
| https://github.com/AgriciDaniel/claude-ads (plugin `paid-ads` 3.0.0, 32 skills) | 11,719 | 2026-12-02 | MIT | Best verifiability discipline: every reference starts with `Verified: <date>` and a refresh tier (`meta-audit.md`: verified 2026-12-01, cliff 30 d, api_policy 90 d). Read-only audits, vendor "Opportunity Score" treated as an incentive, cold-start contract (account / pixel / conversion maturity). `references/mcp-integration.md`: write-capable official MCPs, Google Ads MCP default-deny lock (client allowlist + pinned SHA + `tools_config.yaml`). `PUBLISHING_POLICY.md` clean-room rule | TikTok, LinkedIn, YouTube skills are 14-line stubs, scoring disabled (Tier 2/3). Needs a Python control plane (`claude-ads-core`) that we cannot port. Audit only, little creation | MIT. Reuse the method (dated sources, read-only lock, cold-start), not the code |
| https://github.com/anthropics/knowledge-work-plugins, `marketing/` (8 skills, v1.2.0) | 37,913 | 2026-12-11 | Apache-2.0 | Anthropic's own. `campaign-plan` (308 lines), `performance-report` (392), `competitive-brief` (331), `brand-review` (276), `email-sequence` (220), `content-creation`, `draft-content`, `seo-audit`. Tool-agnostic `~~category` placeholders; `.mcp.json` pre-wires Slack, Canva, Figma, HubSpot, Amplitude, Notion, Ahrefs, Similarweb, Klaviyo, Supermetrics | No paid-platform depth, no tracking, no compliance, no ad specs. Generic templates | Apache-2.0: keep LICENSE/NOTICE and mark changes. Good structural model for `campaign-plan` / `performance-report` / `brand-review` |
| https://github.com/afeezadebayo/performance-marketing-skills (13 skills) | 0 | 2026-10-22 | CC BY 4.0 (`gh`: "other"; per-file `license: CC-BY-4.0`) | Written for the automated-bidding era: `conversion-tracking-capi` has a "what has changed recently" table with Confirmed / Reported / Consensus labels (Consent Mode v2, server-side APIs); also incrementality, MMM (Meridian/Robyn/PyMC), media planning, `paid-media-reporting` | Created 2026-10-10, 0 stars, single author. Some rows are only "Reported" (e.g. the June 2026 Consent Mode claim, `[U]`). No creative or organic coverage | CC BY 4.0 allows adaptation with attribution in each derived file. Prefer inspiration only |
| https://github.com/gmmh1/claude-paid-media-skills (98 skills) | 0 | 2026-07-19 | MIT | Useful taxonomy: per-platform families (Meta, TikTok, LinkedIn, Google Ads), each with audit / builder / copy / measurement / pixel / compliance sub-skills; `paid-media-safety-compliance`, `creative-testing-framework` (variable isolation, sample size) | Capability lists, not procedures (`meta-ads-pixel-capi` is 74 lines). Every skill carries a disclaimer "not guaranteed current" (last reviewed 2026-07-19). No official URLs. 0 stars | MIT. Taxonomy inspiration only |
| https://github.com/alirezarezvani/claude-skills, `marketing-skill/` (502 SKILL.md repo-wide) | 31,181 | 2026-12-05 | MIT | Breadth (paid-ads, social-media-manager, youtube-full, x-twitter-growth, content-humanizer) | `paid-ads/SKILL.md` v1.0.0 (updated 2026-03-06): its opening sections are identical to Corey's `ads` skill (same "You are an expert performance marketer with direct access to ad platform accounts" text) `[R]`, i.e. a lagging derivative. Mass-produced catalogue, quality unreliable | MIT, but skip: use the upstream |
| https://github.com/ericosiu/ai-marketing-skills (54 folders) | 3,934 | 2026-12-12 | MIT | Content-ops pipelines (short-form, YouTube packaging, hook library) | `hook-steal-engine` mines other creators' Instagram posts (platform ToS risk), depends on external services and a "Single Brain Gateway"; telemetry module (opt-in) | Skip as base; idea source only |
| https://github.com/zubair-trabzada/ai-marketing-claude (15 skills) | 3,017 | 2026-03-02 | MIT | `/market social` generates a 30-day calendar with hooks and repurposing | Stale (last commit 2026-03-01), Python-script dependent | Skip |
| https://github.com/Insightful-Pipe/marketing-skills (414 SKILL.md) | 0 | 2026-12-11 | MIT | Fine-grained taxonomy (`meta-ad-rejection-fixer`, `consent-mode-auditor`, `bulk-utm-links`, `linkedin-ads-auditor`); sample input/output per skill | Live data goes through the vendor's commercial InsightfulPipe MCP; 0 stars. Only README + folder list read, no SKILL.md read | Taxonomy inspiration only |

Depth of reading: SKILL.md read for Corey (`ads`, `conversion-tracking`, `social`, description lines of 9 more, `hook-system.md`, `platform-specs.md`), claude-ads (`ads-meta`, `ads-tiktok`, `meta-audit.md`, `mcp-integration.md`, `compliance.md`, `PUBLISHING_POLICY.md`, 33-skill list), Anthropic marketing (`campaign-plan` + structure, `.mcp.json`, CONNECTORS), alirezarezvani (`paid-ads`), gmmh1 (`creative-testing-framework`, `meta-ads-pixel-capi`), afeezadebayo (`conversion-tracking-capi`), ericosiu (`hook-steal-engine`), zubair (`market-social`). Not read: `AgriciDaniel/claude-seo` (35,498 stars, MIT, SEO: overlaps `plugins/seo`, out of scope), `TheCraigHewitt/seomachine` (SEO blog workflow).

### 1.2 Connectors found (not skills, but what lets the agent "connect")

| Source | Stars / push / licence | Fact | Status |
|---|---|---|---|
| Meta ads MCP, https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview | n/a (official docs) | Meta-hosted remote server `https://mcp.facebook.com/ads`; 7 tool categories: reporting, ad create/manage (write), catalog, signals/datasets, help, A/B tests + conversion-lift, activity logs. "Get started" page: owning a Meta app is not required, see the Business Help Center path | `[F]` 2026-12-12 |
| https://github.com/googleads/google-ads-mcp | 1,291 / 2026-12-11 / Apache-2.0 | Official. GAQL read tools plus guarded mutations (assets, video upload, labels, negative keywords, shared negative sets) behind a two-step Propose & Confirm; stdio with ADC or streamable-http with OAuth proxy | `[F]` + `[G]` 2026-12-12 |
| TikTok Ads MCP Server + "TikTok Ads Skills", https://newsroom.tiktok.com/tiktok-world-26-turning-discovery-into-business-growth-with-ai-powered-innovations-vertical-experiences-and-high-impact-brand-solutions?lang=en | n/a | Announced at TikTok World '26: MCP interface for campaign creation, performance insights, creative analysis, audience discovery, budget optimization. Sign-up via the agentic-hub portal. Availability, regions, tool list and read/write scope not documented on that page | `[F]` announcement only; availability `[U]` |
| LinkedIn | n/a | No official LinkedIn ads MCP found. Official path is the versioned Marketing API on Microsoft Learn (`view=li-lms-2026-11`); Marketing version 202601 sunsets 2027-01-15 | `[F]` Learn pages; "no official MCP" is `[U]` (absence not proven) |
| YouTube | n/a | No official MCP found. YouTube Data API v3: default quota 10,000 units/day for most endpoints, `search.list` and `videos.insert` have their own 100-call default buckets | `[F]` quota page; "no official MCP" `[U]` |
| Third-party Meta/TikTok/LinkedIn MCPs (`pipeboard-co/meta-ads-mcp` 1,409 stars NOASSERTION; `irinabuht12-oss/google-ads-meta-ads-mcp` 9,041 stars MIT; `Ryze-AI-Adgent/tiktok-ads-mcp` 135 MIT; `amekala/ads-mcp` 111 MIT; `markifact/markifact-mcp` 59 MIT) | `[G]` | Exist, with write access in several cases | Not read; not recommended as base (third-party code holding ad-account tokens). The 9,041-star count of one MIT repo is not a quality signal `[U]` |

### 1.3 Verdict

No single repo fits. The base of our knowledge should be official documentation (section 3), organised with: Corey's routing and "non-negotiables" structure, claude-ads' `Verified: <date>` + refresh-tier discipline and read-only lock, Anthropic's campaign-plan/performance-report skeletons. Nothing is vendored. Credit as inspiration in the plugin README and CHANGELOG, as already done for `coreyfloyd/agents` (decision 2026-11-13).

---

## 2. What the repo already covers (and the devops precedent)

### 2.1 Existing marketing-adjacent coverage (all paths relative to `plugins/`)

| Plugin | Covers | Paths | Gap / boundary |
|---|---|---|---|
| `seo` (fuse-seo, 21 skills, 9 agents) | Organic search, GEO, schema, local, video SEO | Skills: `seo/skills/{seo,seo-audit,seo-cluster,seo-content,seo-content-brief,seo-ecommerce,seo-entity,seo-featured-snippets,seo-geo,seo-hreflang,seo-images,seo-internal-linking,seo-local,seo-page,seo-plan,seo-redirects,seo-schema,seo-sitemap,seo-sxo,seo-technical,seo-video}/SKILL.md`. Agent `seo/agents/seo-expert.md` claims "Google Ads campaigns" and has an `07-sea-google-ads/` folder | The Google Ads part is three short notes: `seo/skills/seo/07-sea-google-ads/{quality-score.md (35 lines),landing-pages.md (46),ad-extensions.md (36)}`, no dated sources, no Meta/TikTok/LinkedIn. `seo/skills/seo/08-measurement/analytics-setup.md` (58 lines) is GA4 + Search Console for SEO/GEO only. `seo-video` = VideoObject/YouTube metadata/transcripts/chapters (SEO, not ads or scripts). `seo-local` owns Google Business Profile and NAP. `seo-sxo` = intent/dwell time. `seo-plan` = SEO roadmap. `seo-content-brief` = a brief for one SEO page |
| `design-expert` (fuse-design) | UI and page design; visible copy | `design-expert/skills/ux-copy/SKILL.md` + `references/{copy-ecommerce,copy-fintech,copy-saas,voice-tone-sectors,microcopy-patterns,empty-states-copy,copy-self-audit}.md` + `references/templates/{cta-patterns,onboarding-copy,error-messages,copy-guide-template}.md`; `design-web`, `design-webapp`, `design-method`, `design-review` (ux-laws, ux-nielsen, wcag) | UI/product copy, not ad copy or campaigns. A landing page's layout and visual build stay here; its conversion strategy would be marketing's |
| `motion-expert` (fuse-motion) | Rendered product films and social ads | `motion-expert/skills/motion-method/references/ad-genre.md` (hook 0-3 s, pain, solution, one CTA), `brief-lock.md`, `beat-map.md`, `stage-gates.md`; skills `motion-{art-direction,assets,craft,method,render,review}`; agents `motion-expert`, `motion-critic` | Produces the video file. Does not write the campaign, script strategy, hook testing, platform specs or publish |
| `hermes-expert` | Mail triage / outbound for Hermes agents | `hermes-expert/skills/hermes-mail-triage`, `hermes-outbound` | Not marketing email or social; confirm no overlap before building `marketing-email-lifecycle` `[U]` (not read for this study) |
| `security-expert` | `agentic-security` (secrets, permissions in agent setups) | `security-expert/skills/agentic-security/references/{secrets,permissions}.md` | Reuse for token-handling rules rather than rewriting |

Not found anywhere in `plugins/` (grep on `meta ads|tiktok|linkedin ads|conversion api|capi|utm|consent mode|influencer|email sequence`): paid social, pixels/CAPI, UTM taxonomy, Consent Mode, attribution, email/lifecycle, influencer, community management, ad-policy or AI-disclosure compliance. Verified by listing, not by an exhaustive grep of every file `[U]`.

### 2.2 Files a new plugin must touch (from commit `13e67b7a` "add fuse-devops" and `31c6e5be`, plus `docs/devops-plugin-structure.md`)

Counters today: 28 plugins (`grep -c '"source": "./plugins/' .claude-plugin/marketplace.json` = 28), 42 agents (`ls plugins/*/agents/*.md`), 240 `SKILL.md`, marketplace `metadata.version` 1.40.12 `[F-local]`.

| # | File | Edit |
|---|---|---|
| 1 | `plugins/marketing-expert/.claude-plugin/plugin.json` | New. Fields as `plugins/devops-expert/.claude-plugin/plugin.json`: `name:"fuse-marketing"`, `version`, `description`, author Fusengine, `homepage`/`repository` `https://github.com/fusengine/agents`, `license:"MIT"`, `keywords[]` |
| 2 | `plugins/marketing-expert/agents/marketing-expert.md` | New. Frontmatter `name, description, model, effort, color, tools, skills`; body sections required by `scripts/validate-agents.sh` (`## Forbidden`, the word workflow/protocol/process, Edit+Write coherence). `tools:` copied from `devops-expert.md` plus whatever connectors are decided |
| 3 | `plugins/marketing-expert/skills/<skill>/SKILL.md` + `references/` | New. Conventions in `docs/devops-plugin-structure.md` section 1.6 |
| 4 | `plugins/marketing-expert/README.md` | New (Agent table, Skills table, install, usage; devops README is 66 lines) |
| 5 | `.claude-plugin/marketplace.json` | Append one `plugins[]` object (`source:"./plugins/marketing-expert"`, `version`, `category`, `strict:true`...); devops added +27 lines |
| 6 | `README.md` | Line 3 badges (plugins 28 to 29, agents 42 to 43, skills 240 to 240+N); line 21 "240 skills"; line 32 `/plugin install ...` list (append `fuse-marketing`); a row in the plugin table (devops row is line 103; seo/design/motion rows exist at lines ~70-95) |
| 7 | `docs/plugins/marketing.md` | New (devops.md is 70 lines): agent, skills table, MCP servers, install |
| 8 | `docs/README.md` | Lines 9 and 11 counts (42 agents, 240 skills); add a plugin index line |
| 9 | `docs/workflow/agents.md` | Line 3 count; row in the expert table |
| 10 | `docs/workflow/skills.md` | Line 3 count; a `## fuse-marketing (N skills)` section |
| 11 | `plugins/claude-rules/rules/01-project-detection.md` | Only if a file-based indicator exists. Marketing has no manifest file, so no row, like `hermes-expert` (routed by task). Owner decision if wanted |
| 12 | `CHANGELOG.md`, marketplace `metadata.version`, plugin versions, README version badge | Written by the commit agent at release (precedent `31c6e5be`), not by hand |
| 13 | `hooks/hooks.json` | None. Decision 2026-11-10: `fuse-devops` ships without it (`core-guards` already runs the harness hook on every Write/Edit) |

Not needed (verified in `docs/devops-plugin-structure.md` section 2 and re-grepped for `devops-expert|fuse-devops`): `setup.sh`, `setup.ps1`, `scripts/src/**` (plugin list comes from `readdirSync`), `CLAUDE.md.template`, `plugins/ai-pilot`.

Conditional touches, only if the agent ships MCP connectors:
- A plugin-level `.mcp.json` (Anthropic's marketing plugin uses one). No plugin in this repo has one today (`find . -name .mcp.json` = none; the only MCP catalog is `scripts/mcp/mcp.json`, documented in `docs/reference/mcp-servers.md`, 23 servers). This is a new convention: owner decision.
- `plugins/claude-rules/rules/06-tooling-rules.md` MCP table (a row for the connector and the agent), and `docs/reference/mcp-servers.md` if the installer catalog gets an entry.

Checks after adding (from `docs/devops-plugin-structure.md` section 4): `bun test`, `cd scripts && bunx tsc --noEmit`, `bash scripts/validate-agents.sh`. No test counts plugins/agents/skills, so counters are checked by eye.

Ports: `fuse-devops` was ported to Codex, Kimi and Cursor after its WIP commit (decision 2026-11-10). Expect the same for `fuse-marketing` (three separate repos, not touched by this study).

---

## 3. Official sources per domain (read 2026-12-12)

Rule for every skill: cite the page and a `Verified: <date>` with a refresh tier (claude-ads practice). HTTP status = result of the fetch on 2026-12-12.

### 3.1 Platform access / connectors (skill `marketing-platform-access`)

| Page | Status | Fact read |
|---|---|---|
| https://developers.facebook.com/documentation/ads-commerce/marketing-api/marketing-api-changelog | 200 | "The latest Graph API version is: v27.0". Entry 05/04/2026: "Ads Management Standard Access" renamed "Marketing API Access Tier" (Limited / Full access; auto-approval threshold lowered 1,500 to 500 calls in 15 days) |
| https://developers.facebook.com/docs/graph-api/changelog/versions | 200 | Table stops at v26.0 (2026-07-29, expiry TBD), v25.0 expires 2028-07-29. Contradicts the changelog page (v27.0); claude-ads also notes the discrepancy. Treat the versions page as lagging |
| https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-overview and `.../ads-mcp-server-get-started` | 200 | See 1.2 |
| https://github.com/googleads/google-ads-mcp | 200 | See 1.2 |
| https://developers.google.com/google-ads/api/docs/release-notes | 200 | Latest v26.3, 2026-12-09 |
| https://business-api.tiktok.com/portal/docs (TikTok API for Business) | 200 but empty body | Page exists (JS rendered); content `[U]`, needs a browser session |
| https://developers.tiktok.com/docs/en/content-posting-api-get-started | 200 | Content Posting API Direct Post; photo posting supported |
| https://learn.microsoft.com/en-us/linkedin/marketing/ and `.../versioning?view=li-lms-2026-11` | 200 | Versioned monikers `li-lms-2026-01` to `li-lms-2026-11`; Marketing version 202601 sunset 2027-01-15 |
| https://learn.microsoft.com/en-us/linkedin/marketing/community-management/shares/posts-api?view=li-lms-2026-11 | 200 | Posts API (organic posting) |
| https://developers.google.com/youtube/data/revision_history | 200 | Entry 2026-11-16: public view counts include co-views (all formats) |
| https://developers.google.com/youtube/data/determine_quota_cost | 200 | Default quota rules above |
| https://developers.facebook.com/documentation/instagram-platform/content-publishing | 200 | Publishing images/videos/reels/carousels on professional accounts. The page text "Reels and stories are not supported" sits beside the `alt_text` note: ambiguous `[U]`, re-read before writing the skill |

### 3.2 Ad specs and formats (creative, each platform skill)

| Page | Status | Note |
|---|---|---|
| https://www.facebook.com/business/ads-guide/update | 200 | Meta Ads Guide: image, video, carousel, collection; Threads ad specs announced |
| https://support.google.com/google-ads/answer/2375464 | 200 | Video ad formats; "Views" renamed "TrueView views" (Oct 2025); objective renamed "YouTube reach, views, and engagements" |
| TikTok ad specs: `https://ads.tiktok.com/resources/help/article/...` (In-Feed, TopView) | `[S]` | Search snippets: 9:16, at least 540x960, TopView 5-60 s, up to 500 MB. Page not opened `[U]` |
| LinkedIn specs: `https://www.linkedin.com/help/lms/answer/...` (single image, video) and `https://business.linkedin.com/advertise/ads/ads-guide` | `[S]` | `https://business.linkedin.com/marketing-solutions/ads/specs` returned 404; the ads-guide path appeared in search, not opened `[U]` |

### 3.3 Ad policies and transparency (skill `marketing-compliance`, platform skills)

| Page | Status | Note |
|---|---|---|
| https://transparency.meta.com/policies/ad-standards/ | 200, empty extraction | Exists; content needs a browser session `[U]` |
| https://ads.tiktok.com/resources/help/article/tiktok-advertising-policies | 200 | Index of policy articles (Ad Format, Financial Services, Deceptive practices...). `.../tiktok-ads-policy-ai-generated-content` is a dead page ("no longer exists") |
| https://www.linkedin.com/legal/ads-policy | 200 | LinkedIn Advertising Policies (review within about 24 h) |
| https://support.google.com/adspolicy/answer/6008942 | 200 | Google Ads policies hub |
| https://www.facebook.com/ads/library/api | 403 | Meta Ad Library API; fetch blocked. Search results describe: full data for political/social-issue ads and ads delivered in the EU/UK `[S]` |
| https://library.tiktok.com/ads, https://www.linkedin.com/ad-library | 200, JS-rendered | Competitor ad libraries; usable only in a browser session |
| Google Ads Transparency Center (https://adstransparency.google.com) | `[S]` | Not fetched; EU detail added by the DSA per search snippet `[U]` |

### 3.4 Tracking and analytics (skills `marketing-tracking`, `marketing-measurement`)

| Page | Status | Note |
|---|---|---|
| https://developers.facebook.com/documentation/ads-commerce/conversions-api | 200 | Conversions API overview; one-click setup from Events Manager when a Pixel exists |
| https://developers.facebook.com/docs/marketing-api/conversions-api/deduplicate-pixel-and-server-events | `[S]` via claude-ads `meta-audit.md` | Deduplication; not fetched by me `[U]` |
| https://developers.google.com/analytics/devguides/collection/protocol/ga4 | 200 | Measurement Protocol "augments automatic collection", not a replacement |
| https://support.google.com/analytics/answer/10917952 | 200 | UTM URL builder: `utm_id` and the standard `utm_*` parameters |
| https://developers.google.com/tag-platform/security/guides/consent | 200 | Consent Mode basic vs advanced implementation |
| LinkedIn Conversions API page | 404 on the guessed path | Real path not found `[U]` |
| TikTok Events API | not fetched `[U]` | |

### 3.5 Email / lifecycle

| Page | Status | Note |
|---|---|---|
| https://support.google.com/mail/answer/81126 | 200 | Gmail sender guidelines (requirements in force since 2024) |
| https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business | 200 | CAN-SPAM guide (published 2023-08-09) |

### 3.6 Compliance: privacy, endorsements, AI disclosure

| Page | Status | Note |
|---|---|---|
| https://eur-lex.europa.eu/eli/reg/2016/679/oj | 200 | GDPR text |
| https://www.fedlex.admin.ch/eli/cc/2022/491/en | 200, JS shell | Swiss revised data-protection law (the owner's company is Swiss); text needs a browser `[U]` |
| https://digital-strategy.ec.europa.eu/en/faqs/transparency-obligations-under-article-50-ai-act (via Exa) | `[S]` read from highlights, updated 2026-07-24 | Article 50 applies from 2 August 2026; deepfake disclosure must be visible/audible at first exposure, machine-readable marking alone is not enough; grace to 2 December 2026 only for the marking duty of systems placed on the market before 2 August 2026 |
| https://eur-lex.europa.eu/eli/C/2026/6005/oj/eng (via Exa) | `[S]` | Commission guidelines on Article 50, OJ C 12.11.2026, non-binding |
| https://artificialintelligenceact.eu/article/50/ | 200 | Article 50 text |
| https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-255 | 200 | FTC Endorsement Guides, current as of 2026-12-09 |
| https://support.google.com/youtube/answer/14328491 | 200 | YouTube GenAI disclosure: realistic altered/synthetic content must be disclosed at upload |
| Meta and TikTok AI-label rules | `[U]` | Meta: claude-ads says Marketing API v27.0 adds `is_ai_generated` disclosure signalling (`meta-audit.md`), not confirmed by me. TikTok AIGC page not found (404 / dead) |
| https://www.iab.com/guidelines/ | 200 | IAB standards index (updated 2026-11-12); no specific rule read |

### 3.7 Not found or not verified

LinkedIn ad-spec official page (path), TikTok ad-spec official page (opened), Meta and TikTok official AI-content labelling rules, Meta Ad Library API official page (403), Google Ads Transparency Center, TikTok Events API, LinkedIn Conversions API, YouTube Analytics API, Instagram/Facebook comment and messaging API (community management), UK ASA/CAP code, EU political-advertising regulation (TTPA), Swiss UWG advertising rules. Each needs a fetch (several need a browser session) during skill writing.

---

## 4. Proposed skill list (plugin `marketing-expert`, marketplace `fuse-marketing`, agent `marketing-expert`)

17 skills, prefix `marketing-`. One per domain; overlaps merged (audience + competitor/ad-library into `marketing-research`; hooks + copy + video scripts + creative testing into `marketing-creative`; attribution + incrementality + A/B stats into `marketing-measurement`).

| # | Skill | Scope (one line) | Main sources | Boundary with existing plugins |
|---|---|---|---|---|
| 1 | `marketing-method` | Entry/router: context file (offer, ICP, voice, goals, budget, guardrails), funnel and KPI model, campaign plan, content calendar skeleton, launch checklist | Anthropic `campaign-plan`; Corey `ads`, `marketing-plan` | `seo-plan` stays SEO-only; `motion-method` stays film pipeline. This skill hands off, never rebuilds them |
| 2 | `marketing-research` | Customer/audience research, personas, social listening, competitor and ad-library teardown (Meta, TikTok, LinkedIn, Google libraries) | 3.3 ad libraries; Corey `creative-research-automation.md`, `customer-research`; Anthropic `competitive-brief` | SERP/keyword competitors stay in `seo-sxo`/`seo-entity`/`seo-content-brief`. Libraries are JS-rendered: fuse-browser session needed |
| 3 | `marketing-meta-ads` | Meta (Facebook/Instagram/Threads) campaign structure, Advantage+, audiences, placements, learning phase, catalog, Ads MCP workflows, audits | 3.1 Meta pages, 3.2 Ads Guide, 3.3 ad standards; claude-ads `meta-audit.md` method | Pixel/CAPI mechanics go to `marketing-tracking`; creative to `marketing-creative` |
| 4 | `marketing-tiktok-ads` | TikTok campaigns: Smart+, Spark Ads, TikTok Shop/GMV Max, mobile-native creative, Ads MCP, audits | 3.1 TikTok, 3.2 TikTok specs, 3.3 policy index, TikTok World '26 | Organic TikTok is in `marketing-organic-social` |
| 5 | `marketing-linkedin-ads` | LinkedIn B2B campaigns: audience sizing, formats (Thought Leader, Document, Conversation, Lead Gen), bidding, ABM, API versions | 3.1 LinkedIn Learn, 3.3 LinkedIn policy; Corey `linkedin-b2b-playbook.md`, `abm-playbook.md` | Organic LinkedIn in `marketing-organic-social` |
| 6 | `marketing-google-youtube-ads` | Google Ads (Search, AI Max, PMax, Shopping, Demand Gen) and YouTube video ads; Quality Score and extensions replaced by dated, sourced content | 3.1 Google Ads API/MCP, 3.2 video formats, 3.3 Google policies; Corey `google-search-playbook.md`, `google-ads-audit-checklist.md` | Supersedes `seo/skills/seo/07-sea-google-ads/*` (three short notes). Do not edit `plugins/seo` in the same change: link, then let the owner decide on removal. YouTube metadata/VideoObject stays `seo-video`; GBP stays `seo-local` |
| 7 | `marketing-creative` | Angles, hooks (visual + spoken + caption), ad copy per platform limits, short-form video scripts and storyboards, creative testing (variable isolation, fatigue), creative briefs | Corey `ad-creative` (`hook-system.md`, `platform-specs.md`), gmmh1 `creative-testing-framework`; 3.2 specs | Visible UI/product copy stays `fuse-design:ux-copy`. Rendering a video is `fuse-motion` (hand over a locked brief shaped like `motion-method/references/brief-lock.md` and `ad-genre.md`). `seo-content` stays article copy |
| 8 | `marketing-organic-social` | Per-platform organic strategy (LinkedIn, Instagram, TikTok, YouTube, X), formats, calendar, repurposing, publishing through official APIs | Corey `social`; 3.1 Posts API, Content Posting API, Instagram content publishing | `seo-video` (YouTube SEO) and `seo-content` unchanged |
| 9 | `marketing-community` | Comment/DM triage, response policy and SLAs, moderation, crisis handling, UGC permissions | Instagram/Facebook/LinkedIn/YouTube APIs (3.7: not yet verified) | New area; possible overlap with `hermes-mail-triage` to check |
| 10 | `marketing-influencer` | Creator vetting, briefs, contracts and usage rights, UGC programs, sponsorship measurement, disclosure | Corey `influencer-marketing`; 3.6 FTC Part 255 | Disclosure rules shared with `marketing-compliance` (link, do not duplicate) |
| 11 | `marketing-tracking` | Pixels, Conversions API / Events API, Consent Mode v2, UTM taxonomy, GA4 events and Measurement Protocol, server-side tagging, deduplication, test-conversion verification | 3.4; Corey `conversion-tracking`; afeezadebayo `conversion-tracking-capi` | `seo/skills/seo/08-measurement/analytics-setup.md` stays SEO/GEO. Never changes a live account without the named-account rule |
| 12 | `marketing-measurement` | Attribution models, platform over-claiming, incrementality and lift tests, MMM, A/B test statistics, blended MER/CAC | Corey `attribution`, `ab-testing`; afeezadebayo `incrementality-testing`, `marketing-mix-modelling`; Meta A/B + lift tools (3.1) | No existing equivalent |
| 13 | `marketing-reporting` | Weekly/monthly reports, narrative (facts / hypotheses / missing data), HOLD/FIX/TEST calls, stakeholder readouts | Anthropic `performance-report`; Corey `operating-check.md` | `seo-audit` reports stay SEO. `dataviz` skill (global) can render charts |
| 14 | `marketing-email-lifecycle` | Welcome/nurture/win-back flows, SMS, segmentation, deliverability, list hygiene, sender requirements | 3.5; Anthropic `email-sequence`; Corey `emails`, `sms` | `ux-copy/references/templates/onboarding-copy.md` is in-product onboarding, not email |
| 15 | `marketing-cro-landing` | Landing pages for paid traffic: message match, proof, forms, popups, pricing/offer pages, test backlog | Corey `cro`; afeezadebayo `landing-page-cro` | Layout/visual build = `fuse-design:design-web`; copy tone = `ux-copy`; `seo-sxo` = organic intent. Marketing owns the conversion hypothesis and test list, design owns the build |
| 16 | `marketing-compliance` | Cross-cutting gate before publishing: consent (GDPR/ePrivacy, Swiss nLPD), platform ad policies, special categories, claims substantiation, endorsement disclosure, AI-content disclosure (AI Act Art. 50, YouTube/Meta/TikTok labels), political/EU rules | 3.3 and 3.6 | No legal advice: flags and cites, lawyer for judgment. `security-expert` = technical security, not advertising law |
| 17 | `marketing-platform-access` | The safety model for connecting to Meta / TikTok / LinkedIn / YouTube / Google: read-only by default, named-account rule, Propose-and-Confirm for any write, token handling, API versions and quotas, scope/tier requests, audit log of actions | 1.2 and 3.1; claude-ads `mcp-integration.md` and `PUBLISHING_POLICY.md`; Corey `conversion-tracking` non-negotiables | Pattern parallel to `hermes-deploy` (discovery, dry-run, apply, verify, rollback) and `devops-*`. Secrets rules: link `security-expert:agentic-security`. OAuth consent and passwords stay with the owner (CAPTCHA/password rule) |

Agent: `marketing-expert`, `model: sonnet`, `effort: medium` (decisions 2026-11-09), description of the form "Use when: ... Do NOT use for: SEO (seo-expert), UI design (design-expert), video rendering (motion-expert), code (stack experts)". Not routed by a project file (no row in `01-project-detection.md`), routed by task like `hermes-expert`.

Not covered by this list, on purpose: ASO (mobile app store), PR/launch press, sales/outbound email, programmatic SEO (all either SEO or sales, adjacent plugins). Add only on the owner's word.

---

## 5. Not verified

- TikTok Ads MCP: availability, tool list, read/write scope, regions (announcement only). LinkedIn and YouTube official MCP: absence not proven.
- Meta Graph/Marketing API: changelog says v27.0 is latest, versions page says v26.0; claude-ads' claim that v27.0 shipped 2026-11-04 and adds `is_ai_generated` was not confirmed on an official page.
- TikTok and LinkedIn official ad-spec pages (only search snippets); Meta Ad Library API page (403); Meta ad standards, TikTok business API docs and Fedlex text (JS-rendered, empty extraction).
- AI Act Article 50 dates come from the Commission FAQ and guidelines highlights returned by the search tool, not a full fetch of those two pages.
- Overlap of `marketing-community` / `marketing-email-lifecycle` with `hermes-expert` skills (not read).
- Nothing was run end to end; no skill content of this plugin exists yet.

## 6. Suggestions

- Suggestion: every reference file starts with `Verified: <date>` and a refresh tier (30 d for creative specs and API versions, 90 d for policy), as in claude-ads `meta-audit.md` → gain: ad specs and API versions go stale in weeks (Meta changelog v27.0 vs versions page v26.0 already disagree); a visible date makes staleness auditable.
- Suggestion: schedule a read-only review of the marketing skills' dated claims, like the existing `devops-skills-version-review` task (decision 2026-11-10) → gain: catches API sunsets (LinkedIn 202601 on 2027-01-15) before they break a client's setup.
- Suggestion: ship the agent with ad-account writes disabled unless the owner names the account in the brief, plus a Propose-and-Confirm step (Google Ads MCP pattern) → gain: an agent that can create Meta/Google campaigns can spend real money; the same safety model the repo already uses for servers (`hermes-deploy`, devops).
- Suggestion: decide whether the plugin declares official MCP servers in a plugin-level `.mcp.json` (Meta `https://mcp.facebook.com/ads`, Google Ads MCP) → gain: "connect to Meta/Google" works at install; but it is a new convention (no plugin has `.mcp.json` today), so it needs the owner's go.
- Suggestion: at build time, replace the three-note `seo/skills/seo/07-sea-google-ads` with a pointer to `marketing-google-youtube-ads` → gain: one source of truth for Google Ads instead of two diverging ones. Not done here (outside WRITE).
