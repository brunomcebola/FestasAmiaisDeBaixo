# ADR 20100: Search Discovery and Localized URLs

- **Scope:** Shared
- **Builds on:** [10100](10100-verified-public-information-and-media.md), [20000](20000-nextjs-and-typescript.md), [20002](20002-cloudflare-workers-static-assets-hosting.md)
- **Superseded by:** partially, by [20101](20101-portuguese-only-public-pages.md) (language routes and language alternates)

## Context

The site is planned as a static, content-led website with Portuguese from Portugal as its default language and equivalent English and French information. Search discovery for “Festas de Amiais de Baixo” is an explicit goal, but no implementation can guarantee a particular search ranking.

[ADR 20000](20000-nextjs-and-typescript.md) deliberately left localized URL paths open. This record decides the URL and search-metadata approach for the future Next.js implementation. The production domain supplied for the site is `festasamiaisdebaixo.pt`, and the bare domain is selected as the canonical host. The repository does not yet contain the application, and no event facts are assumed.

## Decision Drivers

- Give every published language version a stable URL that can be opened and indexed directly.
- Make the primary `pt-PT` version straightforward to find while keeping English and French versions discoverable.
- Keep search metadata compatible with static generation and the static hosting in [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md).
- Keep canonical URLs, language alternates, and sitemap entries consistent and limited to published, indexable pages.
- Never publish unconfirmed event facts in page content or structured data.
- Avoid adding a separate runtime service or SEO dependency when the accepted framework provides the required metadata and crawler-file conventions.

## Considered Options

### Option 1: Portuguese at the root, English and French under language prefixes

- **Pros**: Keeps the default Portuguese version at `/`; gives each translation a distinct, readable URL; works with static hosting.
- **Cons**: The default locale is represented differently from the other languages, so route and alternate-language mappings must be kept consistent.

### Option 2: Prefix every language path

- **Pros**: Applies one consistent route pattern to all locales.
- **Cons**: Adds a `/pt-pt/` path for the default language and requires a separate choice for the unprefixed root URL.

### Option 3: Use language-specific subdomains or domains

- **Pros**: Can make locale targeting explicit at the hostname level.
- **Cons**: Adds domain and deployment management and can split links and search signals across hosts without a confirmed need.

### Option 4: Use query parameters or a client-only language switch

- **Pros**: May be simple to prototype.
- **Cons**: Does not provide a clear, durable URL per language and is less suitable for direct navigation, sharing, and indexing.

## Decision

Use the Portuguese version at `/` and place English and French pages under `/en/` and `/fr/`. Use readable, language-appropriate page paths for translated pages; finalize exact page slugs when routes are implemented.

Use Next.js's built-in metadata and metadata-file conventions for localized page titles and descriptions, canonical URLs, social-sharing metadata, `robots.txt`, and the sitemap. Do not add an SEO service or package for these needs.

Use `https://festasamiaisdebaixo.pt` as the canonical production origin:

- Serve the site over HTTPS and give each published page a self-referencing canonical URL on this host.
- Redirect `https://www.festasamiaisdebaixo.pt` to the canonical bare-domain host so the same page does not have multiple preferred URLs.
- Declare reciprocal language alternates only for equivalent, published translations, using `pt-PT`, `en`, and `fr`.
- Include only canonical, public, indexable pages in the sitemap; do not publish preview-host URLs as canonical search URLs.
- Keep public pages crawlable. Do not block page resources required to render the site.
- Add event structured data only when the visible page contains the same confirmed facts and meets Google's event-page guidelines. Do not mark an event listing or homepage as an individual event unless it genuinely qualifies.

This decision does not guarantee indexing, rich-result eligibility, or a first-place ranking. Search performance also depends on useful confirmed content, discovery and links from relevant sources, competition, and search-engine decisions.

## Consequences

### Positive

- Each published language has a stable, shareable URL and clear localized search metadata.
- Search-related output can be generated with the existing static Next.js architecture.
- The default Portuguese experience remains available at the root path.
- The production domain and canonical bare-domain form are known and must be configured consistently.
- The policy guards against accidentally publishing preview URLs or unconfirmed event claims as search facts.

### Negative

- The route map, canonical URLs, and language alternates must be maintained as localized pages are added.
- The production host and preferred form are decided, but their DNS, HTTPS, and redirect configuration must be completed during deployment; translated page slugs still need confirmation.
- Metadata and structured data can improve clarity and eligibility signals but cannot ensure a particular search result.

## Open Questions

- Resolved on 2026-11-14: use `/historia/`, `/en/history/`, and `/fr/histoire/` for the Portuguese, English, and French History pages respectively.

## Related Decisions

- [ADR 20000](20000-nextjs-and-typescript.md) records the framework, language, and static-generation choice.
- [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) records hosting and deployment.

## References

- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [Google guidance on localized versions](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google Event structured data guidelines](https://developers.google.com/search/docs/appearance/structured-data/event)
- [Next.js Metadata API](https://nextjs.org/docs/app/api-reference/functions/generate-metadata)
- [Next.js sitemap convention](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap)
- [Next.js robots convention](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/robots)

## Revision History

| Version | Updated on | Updated by                    | Change                                                                               | Status   |
| ------- | ---------- | ----------------------------- | ------------------------------------------------------------------------------------ | -------- |
| 1       | 2026-10-30 | Bruno Cebola                  | Initial decision                                                                     | Accepted |
| 2       | 2026-11-14 | Bruno Cebola                  | Resolved the History page slugs                                                      | Accepted |
| 3       | 2026-12-06 | Bruno Cebola                  | Language routes and language alternates partially superseded by ADR 20101            | Accepted |
| 4       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0003; moved status and date into the header and revision history | Accepted |
| 5       | 2026-12-09 | Bruno Cebola (with Copilot)   | Linked search-content constraints to ADR 10100                                       | Accepted |
| 6       | 2026-12-10 | Bruno Cebola (with Copilot)   | Pointed hosting references to ADR 20002                                              | Accepted |
