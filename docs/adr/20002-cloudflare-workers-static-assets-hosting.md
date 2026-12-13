# ADR 20002: Cloudflare Workers Static Assets Hosting

- **Scope:** Shared
- **Builds on:** [20000](20000-nextjs-and-typescript.md)
- **Superseded by:** none

## Context

The site is expected to serve about 5,000 daily active users with a peak near 2,000 concurrent visitors. The project should remain inexpensive, resilient during event peaks, and straightforward to maintain.

[ADR 20000](20000-nextjs-and-typescript.md) selects Next.js with static generation. [ADR 20001](20001-cloudflare-pages-hosting.md) deployed that output to Cloudflare Pages. Cloudflare now recommends Workers for new projects, and Pages Functions are its older model for server-side code. Workers Static Assets serves a static build from a Worker and runs Worker code only on the routes that need it.

Some features need more than plain files: a small server-side endpoint, or one page shown at another page's address. Page and media requests should still cost nothing.

## Decision Drivers

- Serve the statically generated site without application-server capacity planning for the expected traffic.
- Keep page and media requests free and unlimited.
- Run server-side code only where a confirmed requirement needs it, and keep its limits and failures away from the pages.
- Keep hosting and deployment operationally straightforward.

## Decision

Deploy the statically exported Next.js output to Cloudflare Workers as Workers Static Assets. This supersedes [ADR 20001](20001-cloudflare-pages-hosting.md).

- Serve pages and media as static assets. Run Worker code only on explicitly listed routes, such as an API path, never in front of every request.
- Implement redirects and rewrites with the static `_redirects` file where possible. Static asset routing applies it, so these rules cost no Worker requests.
- Do not introduce Server Actions or request-time rendering unless a confirmed requirement needs them.

## Consequences

### Positive

- Static asset requests are free and unlimited, and are served from Cloudflare's network.
- The Worker code and the static assets are deployed together as one version.
- Requests outside the listed routes never run Worker code, so Worker limits and failures do not affect the pages.

### Negative

- Requests on the listed routes use the Workers Free allowance, currently 100,000 requests per day per account. When it is exceeded, those routes return HTTP 429 until the daily reset; the pages stay available.
- On the Free plan, a static asset file can be at most 25 MiB, and one version can hold at most 20,000 files.
- Static assets do not answer HTTP range requests, which Safari needs to play video. Video needs a separate host and decision.
- `_redirects` rules can only redirect (301, 302, 303, 307, or 308) or rewrite with status 200. A page that must return another status, such as 503, needs Worker code.
- `_redirects` rules are applied only by Cloudflare's static asset routing, not by the Next.js development server. Checking them locally needs a preview of the built Worker.
- Content changes require a build and deployment.
- The Cloudflare account needs a registered `workers.dev` subdomain before the first Worker deployment.
- Features requiring secrets, authenticated writes, or request-time computation need a confirmed requirement and their own decision.

## Alternatives Considered

- Stay on Cloudflare Pages: rejected because Cloudflare now recommends Workers for new projects, and Pages Functions are the older model for server-side code.
- A full Next.js runtime adapter on Workers: rejected because the site has no request-time rendering requirement, and every rendered page would become a Worker request.
- Run Worker code before every request: rejected because every page view would then count against the Worker request allowance.

## Related Decisions

- [ADR 20000](20000-nextjs-and-typescript.md) records the framework, language, and static-generation choice.
- [ADR 20001](20001-cloudflare-pages-hosting.md) recorded the earlier Pages hosting that this decision replaces.
- [ADR 20100](20100-search-discovery-and-localized-urls.md) records the canonical host and search metadata.

## References

- [Cloudflare Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/)
- [Static asset redirects](https://developers.cloudflare.com/workers/static-assets/redirects/)
- [Running Worker code before static assets](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/)
- [Migrating from Pages to Workers](https://developers.cloudflare.com/workers/static-assets/migration-guides/migrate-from-pages/)
- [Cloudflare Workers limits](https://developers.cloudflare.com/workers/platform/limits/)
- [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)

## Revision History

| Version | Updated on | Updated by                  | Change                                 | Status   |
| ------- | ---------- | --------------------------- | -------------------------------------- | -------- |
| 1       | 2026-12-10 | Bruno Cebola (with Copilot) | Initial decision; supersedes ADR 20001 | Accepted |
