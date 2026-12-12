# ADR 20101: Portuguese-only Public Pages

- **Scope:** Shared
- **Builds on:** [20000](20000-nextjs-and-typescript.md), [20002](20002-cloudflare-workers-static-assets-hosting.md), [20100](20100-search-discovery-and-localized-urls.md)
- **Superseded by:** none

## Context

The public site contains the Home and History pages. The previous localization decision in [ADR 20100](20100-search-discovery-and-localized-urls.md) called for Portuguese, English, and French routes. The requested public experience is now Portuguese only.

The existing framework, static export, canonical production host, and search metadata choices remain unchanged.

## Decision Drivers

- Keep all visitor-facing pages consistent in Portuguese from Portugal (`pt-PT`).
- Avoid exposing untranslated or unmaintained English and French routes.
- Keep the Home and History pages in one statically built site.
- Retain canonical URLs, static crawler files, and search metadata for the pages that remain public.

## Decision

Publish only the Portuguese Home page at `/` and History page at `/historia/`. Remove English and French pages, language selectors, translations, and language alternates. Do not generate English or French entries in the sitemap.

Keep the canonical host, canonical paths, Open Graph metadata, `robots.txt`, and sitemap conventions from ADR 20100. Revisit additional languages when approved translations are requested.

This decision supersedes ADR 20100's selection of `/en/`, `/fr/`, `/en/history/`, and `/fr/histoire/`, and its language-alternate declarations. The remainder of ADR 20100 stays in effect.

## Consequences

### Positive

- All published pages and image alternatives are in `pt-PT`.
- Visitors do not encounter language links to unavailable or untranslated pages.
- Static builds include only the Portuguese page routes.

### Negative

- English- and French-speaking visitors do not have translated pages.
- Adding translations later requires an approved translation set and a new review of localized routes, metadata, sitemaps, and accessibility text.

## Related Decisions

- [ADR 20000](20000-nextjs-and-typescript.md) records the framework and static-generation choice.
- [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) records hosting and deployment.
- [ADR 20100](20100-search-discovery-and-localized-urls.md) records the remaining search metadata and canonical-host decisions.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                                                     | Status   |
| ------- | ---------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------- | -------- |
| 1       | 2026-12-06 | Bruno Cebola                  | Initial decision                                                                                           | Accepted |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0005; moved status and date into the header and revision history                       | Accepted |
| 3       | 2026-12-10 | Bruno Cebola (with Copilot)   | Made the maintenance page part of the single Portuguese-only site; pointed hosting references to ADR 20002 | Accepted |
| 4       | 2026-12-11 | Bruno Cebola (with Copilot)   | Removed the maintenance page from the public site                                                          | Accepted |
