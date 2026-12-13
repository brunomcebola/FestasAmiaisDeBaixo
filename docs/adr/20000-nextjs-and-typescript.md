# ADR 20000: Next.js and TypeScript

- **Scope:** Shared
- **Builds on:** [10000](10000-project-purpose.md)
- **Superseded by:** none

## Context

The website is planned as two public, content-led page families: Home and History. It has no confirmed requirement for accounts, private data, transactional backend behavior, or request-time personalization. This record covers the application framework, language, and rendering approach; hosting and deployment are recorded separately in [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md).

## Decision Drivers

- Deliver content-led pages with useful HTML before client-side JavaScript runs.
- Keep optional interactions progressively enhanced.
- Avoid client-only application rendering when the current content does not require it.
- Use a typed language for application code.
- Leave locale-specific URL paths open for a later implementation decision.

## Decision

Use Next.js as the application framework and TypeScript as the programming language. React remains the UI library used by Next.js; this is not a decision to remove React.

Generate the Home and History page families statically. Decide locale-specific URL paths separately during implementation. Do not introduce request-time rendering or a client-only SPA shell without a confirmed requirement and a new architecture decision.

## Consequences

- Pages can provide useful HTML before JavaScript loads, supporting resilience, accessibility, sharing, and search indexing.
- React components are authored within the Next.js application and typed with TypeScript.
- The architecture remains focused on static, content-led pages; request-time behavior would require revisiting the relevant architecture decisions.
- Hosting and deployment consequences are recorded separately in [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md).

## Alternatives Considered

- A client-only React SPA: rejected because the content does not require it and it weakens first-load resilience and indexing.
- Request-time Next.js rendering: deferred because there is no current dynamic requirement.

## Related Decisions

- [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) records where and how the generated site is deployed, and limits server-side code to explicitly listed routes; the pages stay statically generated.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                                                          | Status   |
| ------- | ---------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------- | -------- |
| 1       | 2026-09-29 | Bruno Cebola                  | Initial decision                                                                                                | Accepted |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0001; moved status and date into the header and revision history                            | Accepted |
| 3       | 2026-12-09 | Bruno Cebola (with Copilot)   | Linked this architecture decision to project purpose (ADR 10000)                                                | Accepted |
| 4       | 2026-12-10 | Bruno Cebola (with Copilot)   | Pointed hosting references to ADR 20002; replaced the repository-specific feed link with a product-neutral note | Accepted |
