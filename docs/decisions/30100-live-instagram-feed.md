# ADR 30100: Instagram Feed Integration

- **Scope:** Repository
- **Builds on:** [20000](20000-nextjs-and-typescript.md), [20001](20001-cloudflare-pages-hosting.md)
- **Superseded by:** none

## Context

The site is a statically generated Next.js website deployed to Cloudflare Pages. The organizer has confirmed a requirement to show the five newest posts from the event's Instagram account and link visitors to the original posts and profile.

The feed should be refreshed when a visitor loads or reloads the page. A cached response may be up to five minutes old. Already-open pages do not need to poll. The only approved hosting expense is the custom domain, so the feed must use free-tier services and remain usable when its API is unavailable.

The static-site and hosting decisions in [ADR 20000](20000-nextjs-and-typescript.md) and [ADR 20001](20001-cloudflare-pages-hosting.md) remain in effect. This is a narrow, confirmed exception for one dynamic feed endpoint, not a move to request-time Next.js rendering.

## Decision Drivers

- Show new Instagram posts without rebuilding and redeploying the site.
- Keep the public site statically generated and avoid a separate server.
- Keep Instagram credentials out of browser code and the repository.
- Avoid paid Cloudflare products and prevent feed failures from taking down the static site.
- Avoid excessive requests to Instagram and Cloudflare during event traffic peaks.

## Considered Options

### Option 1: Cloudflare Pages Function with the Instagram API

- **Pros**: Keeps the endpoint with the Pages site, protects credentials server-side, and can cache feed responses at the edge.
- **Cons**: Function requests count toward the Workers Free daily allowance; Meta account authorization and token maintenance are required; edge cache entries are local to data centers and may refresh independently.

### Option 2: Build-time or manually maintained feed

- **Pros**: Requires no request-time endpoint.
- **Cons**: A post would not appear until content is manually updated and the site is rebuilt and deployed.

### Option 3: Third-party feed widget

- **Pros**: May provide a hosted integration and display controls.
- **Cons**: Availability, branding, limits, and cost depend on the provider; this does not meet the requirement to keep hosting and integration costs at zero.

### Option 4: Fetch Instagram directly from the browser

- **Pros**: Avoids a server-side endpoint.
- **Cons**: Cannot safely hold the account's access token in public browser code.

## Decision

Keep the Next.js pages statically generated and deployed on Cloudflare Pages. Add a narrowly scoped Pages Function to retrieve media from the event's authorized Instagram professional account using Instagram API with Instagram Login.

The Function will:

- Return only the five newest posts needed for the feed.
- Keep the access token in a Cloudflare secret, never in the repository or public client bundle.
- Cache the feed response for no more than five minutes. Cache entries are per data center, so different locations may make separate upstream refreshes.
- Be requested by the page on load or reload, not polled continuously by already-open pages.
- Leave a localized link to the official Instagram profile available if the API request fails. The website must not substitute invented posts or captions.

This decision does not add a database, R2 bucket, Stream, paid image service, or full Next.js runtime.

## Free-Tier Constraints

- Cloudflare Pages static asset requests are free and unlimited. Pages Functions requests use the Workers Free allowance, currently **100,000 requests per day shared across the account**, with the daily limit resetting at midnight UTC. Check current limits before launch.
- Every visitor request to the feed Function counts against that allowance, including responses served from cache. The Instagram API subrequest is not an additional billed Worker request.
- At the planning estimate of 5,000 daily active users, one feed request per visitor would be about 5,000 Function requests per day before reloads and other account usage. This is an estimate, not a guarantee.
- Keep the account on the Free plan. If its request allowance is exhausted, the feed may be unavailable until the quota resets; static pages should remain available. Do not automatically switch to a paid plan to restore the feed.
- Cloudflare's Cache API is local to the data center where an entry is created. A five-minute cache reduces repeated Instagram calls in that location but does not guarantee one Instagram request globally every five minutes.

## Consequences

### Positive

- New posts can appear without a site rebuild, subject to the five-minute cache and a successful page load.
- The static pages keep their existing low-cost hosting and delivery characteristics.
- Visitors can still open the official Instagram profile if the feed endpoint is unavailable.

### Negative

- Visitors with an already-open page will not see a new post until they reload or revisit.
- The feed can fail when the free request allowance is exhausted, Meta access is unavailable, or the organizer's authorization expires.
- The event account must be an Instagram professional account, and the organizer must authorize the Meta app and maintain its access.
- The expected request volume must be monitored against the shared account quota, especially during the event.

## Prerequisites

- Confirm the official Instagram username and profile URL.
- Confirm the account is a Business or Creator professional account and arrange authorization by its owner.
- Use Instagram API with Instagram Login; it does not require a Facebook Page linked to the account. The associated Meta app must be a Business app, and App Review may be required for Advanced Access.
- Assign an organizer to maintain the app authorization and renew access as required by Meta.
- Check current Cloudflare and Meta terms, limits, and API requirements before implementation and deployment.

## Related Decisions

- [ADR 20000](20000-nextjs-and-typescript.md) records the framework and static-generation choice.
- [ADR 20001](20001-cloudflare-pages-hosting.md) records Pages hosting and deployment. This ADR uses its confirmed-requirement exception without changing the static hosting decision.
- [ADR 20100](20100-search-discovery-and-localized-urls.md) records localized URLs and search metadata.

## References

- [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/)
- [Cloudflare Pages Functions pricing](https://developers.cloudflare.com/pages/functions/pricing/)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [Cloudflare Workers Cache API](https://developers.cloudflare.com/workers/runtime-apis/cache/)
- [Instagram API with Instagram Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/)
- [Instagram API: Get started](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/get-started/)

## Revision History

| Version | Updated on | Updated by                    | Change                                                                               | Status   |
| ------- | ---------- | ----------------------------- | ------------------------------------------------------------------------------------ | -------- |
| 1       | 2026-10-30 | Bruno Cebola                  | Initial decision                                                                     | Accepted |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0004; moved status and date into the header and revision history | Accepted |
