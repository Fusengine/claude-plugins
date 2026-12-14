---
name: official-ads-mcp
description: Adding the ad servers published by Meta, TikTok and Google, what each can change, what it needs, and the Treg alternatives
when-to-use: When the user wants ads created or changed, or ad data that Treg does not return
---

# Official Ad Servers

Verified: 2026-12-12 | Refresh: 30d | Sources: https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-get-started, https://developers.facebook.com/documentation/ads-commerce/ads-ai-connectors/ads-mcp-server/ads-mcp-server-rules-best-practices, https://business-api.tiktok.com/portal/docs/tiktok-ads-mcp-server/v1.3, https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-campaign/v1.3, https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-ad-group/v1.3, https://business-api.tiktok.com/portal/docs/create-an-upgraded-smart-ad/v1.3, https://business-api.tiktok.com/portal/docs/create-a-campaign/v1.3, https://developers.google.com/google-ads/api/docs/api-policy/access-levels, https://developers.google.com/google-ads/api/docs/api-policy/developer-token, https://business-api.tiktok.com/portal/docs/how-to-connect-to-tiktok-for-business-mcp-server/v1.3, https://github.com/googleads/google-ads-mcp, https://pypi.org/project/google-ads-mcp/, https://github.com/superdesigndev/treg (`src/treg/catalog/`)

Added only when the user asks, in local scope, from the marketing folder. None of them was run for this reference: commands and tool names come from the vendors' pages. Check first, as for `treg` ([treg-setup.md](treg-setup.md), "Detect first"), that the server is not already there, whatever its scope.

| Platform | Reads | Changes |
|---|---|---|
| Meta | Treg (`meta-ads.accounts`, `.campaigns`, `.insights`) | Meta's server; or Treg's `meta-ads.x.*` actions at level manage |
| TikTok | TikTok's server | TikTok's server |
| Google | Treg (`google-ads.accounts`, `.query`) or Google's server | Daily budget: Treg. Assets and labels: Google's server. Everything else: Google Ads itself |
| LinkedIn | Export | Campaign Manager, by the user |

For changes, prefer the vendor's server when the user has it.

## Meta

```bash
claude mcp add --transport http --scope local --client-id <META_APP_ID> meta-ads https://mcp.facebook.com/ads
claude mcp login meta-ads
```

- The app needs the "Create & manage ads with ads MCP server" use case, and its redirect URL set for Claude Code. An app id is not a secret, but it identifies the user: write it in no shared file.
- Meta says owning an app is not required and points to https://www.facebook.com/business/help/1456422242197840. **Unverified** from Claude Code.
- Minimum permissions: `ads_mcp_management` plus `ads_read` or `ads_management`.
- Creation tools leave entities paused; `ads_activate_entity` starts the spending. `ads_boost_ig_post` turns a post into an ad.

**Limits the user can set on the agent.** Meta lets a business put rules on an ad account, enforced by Meta on its ads MCP server whatever the agent was asked. They are in limited availability: a business that does not have them yet sees nothing. Set by the user, in Meta Business Suite settings, ads MCP server page.

| Rule | Denies |
|---|---|
| Maximum budget | Any budget above an amount |
| Budget increase | A rise above a percentage or an amount |
| Delivery status | Switching on, but also pausing: the agent could no longer stop a campaign |
| Creation | New campaigns, ad sets or ads |
| Targeting, creative | Changes to them |
| Everything | Every action on the account |

Propose the maximum budget first: it is a real ceiling and does not get in the way of the rest. The rules are described for Meta's server; do not count on them for changes made through Treg. A refusal that comes from a rule is reported, never worked around by another route.

## TikTok

```bash
claude mcp add --transport http --scope local tiktok-ads https://business-api.tiktok.com/open_mcp/tt-ads-mcp-layer
claude mcp login tiktok-ads
```

- Needs a TikTok for Business account, no developer app. TikTok's page lists Claude Code among the clients; the connection itself is **unverified**.
- This address loads about 40 core tools and finds the others on demand. The full one ends in `tt-ads-mcp-flat` and loads about 400.
- Limits stated by TikTok, **unverified** by a run: 6 queries per second per tool and user; sign-in valid 30 days, so note the date in `marketing/accounts.md`; tools vary by region and account.
- **Creation is switched on by default**, the opposite of Meta: TikTok's API pages give `ENABLE` as the default of `operation_status` for campaigns, ad groups and ads. Send `operation_status` `DISABLE` on the campaign at least, unless the request is to launch, then read the state back. Details and exceptions: [marketing-tiktok-ads](../../marketing-tiktok-ads/SKILL.md), "What starts spending".

## Google Ads

```bash
claude mcp add --transport stdio --scope local google-ads \
  -e GOOGLE_APPLICATION_CREDENTIALS=<path to the credentials file> \
  -e GOOGLE_CLOUD_PROJECT=<project id> \
  -- pipx run --spec "google-ads-mcp==0.0.6" google-ads-mcp
```

- Needs Python 3.11+, `pipx`, a Google Cloud project with the Google Ads API enabled, and the user's own Google sign-in (`gcloud auth application-default login` with the `adwords` scope, as described in the server's README). The credentials file stays where Google's tool puts it, outside the project.
- **Access to a real account**: enabling the API gives the project "Test" access, for test accounts only. The user then applies for "Explorer" access in the [Google Cloud console](https://console.cloud.google.com/google/ads-apis/overview); Google says approval is automatic in most cases. It allows 2,880 operations a day on real accounts.
- **Developer tokens** were retired by Google on 9 September 2026: no need to ask for one. Treg's catalog still describes one for its `google-ads.*` tools. Whether they work since that date is **unverified**: at the first connection, make one free read; if it is refused, use Google's server or an export.
- Reads with `search_search`, `metadata_get_resource_metadata`, `customers_list_accessible_customers`.
- Changes assets and labels, never a budget, a bid or a campaign. Negative keywords (`criteria_*`) are on the repository's main branch, not in 0.0.6.
- Each change runs twice: first with `validate_only` on, which returns the changes and a checksum, then for real with that checksum. Read the returned changes and check them against the request before the second call. No extra question to the user outside supervised mode.

**Daily budget through Treg:** `google-ads.budget.update`. Send it first with `validateOnly` true, then for real. Amounts are in millionths of the currency. Treg tested it as a dry run only. It sets a daily amount, no end date: if the request gives one, read the campaign's own end date first; when none matches, tell the user that the budget would continue after that date and ask.
