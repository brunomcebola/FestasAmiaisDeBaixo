# ADR 20001: Cloudflare Pages Hosting and Deployment

- **Scope:** Shared
- **Builds on:** [20000](20000-nextjs-and-typescript.md)
- **Superseded by:** [20002](20002-cloudflare-workers-static-assets-hosting.md)

## Context

The site is expected to serve about 5,000 daily active users with a peak near 2,000 concurrent visitors. The project should remain inexpensive, resilient during event peaks, and straightforward to maintain.

[ADR 20000](20000-nextjs-and-typescript.md) selects Next.js with static generation for the public Home and History page families. The site has no confirmed requirement for a request-time service, authenticated writes, or private data. This record covers hosting and deployment.

## Decision Drivers

- Serve the statically generated site without application-server capacity planning for the expected traffic.
- Keep hosting and deployment operationally straightforward.
- Avoid introducing a request-time runtime without a confirmed need.

## Decision

Deploy the statically exported Next.js output to Cloudflare Pages. Do not introduce a Cloudflare Worker runtime, Server Actions, or request-time rendering unless a confirmed requirement needs them.

## Consequences

- Pages can be served from Cloudflare's edge cache.
- Content changes require a build and deployment.
- Features requiring secrets, authenticated writes, or request-time computation need a new architecture decision.
- If full Next.js runtime features become necessary, reassess Cloudflare Workers and current official adapters rather than forcing them into a static Pages deployment.

## Alternatives Considered

- A custom Worker application: deferred because static hosting meets the known needs with less operational surface.
- Request-time Next.js hosting: deferred because there is no current dynamic requirement; revisit it if the site acquires a confirmed runtime requirement.

## Related Decisions

- [ADR 20000](20000-nextjs-and-typescript.md) records the framework, language, and static-generation choice.
- [ADR 30100](30100-live-instagram-feed.md) uses the confirmed-requirement exception in the Decision section for one Pages Function, the Instagram feed endpoint, without changing the static hosting decision.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                               | Status     |
| ------- | ---------- | ----------------------------- | ------------------------------------------------------------------------------------ | ---------- |
| 1       | 2026-09-29 | Bruno Cebola                  | Initial decision                                                                     | Accepted   |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0002; moved status and date into the header and revision history | Accepted   |
| 3       | 2026-12-10 | Bruno Cebola (with Copilot)   | Superseded by ADR 20002 (Cloudflare Workers Static Assets)                           | Superseded |
