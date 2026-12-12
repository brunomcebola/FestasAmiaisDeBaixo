# ADR 30202: No Maintenance Mode

- **Scope:** Repository
- **Builds on:** [10100](10100-verified-public-information-and-media.md), [20002](20002-cloudflare-workers-static-assets-hosting.md), [20100](20100-search-discovery-and-localized-urls.md), [20101](20101-portuguese-only-public-pages.md)
- **Superseded by:** none

## Context

[ADR 30201](30201-code-controlled-maintenance.md) kept one site with a maintenance page at `/manutencao/`, switched on and off with `MAINTENANCE_ENABLED` and a generated `_redirects` file. While maintenance was enabled, that page was shown at `/` and every other page address redirected there. The Home and History pages used an earlier warm-colour design; only the maintenance page used the approved 2027 poster identity.

The organizer now considers the warm-colour design outdated and no longer wants a maintenance page. The former maintenance page, which already follows the approved identity, becomes the starting point of the new Home page, and the organizer will build the rest of the site on top of it.

ADR 30201 also recorded choices that still apply: one site project, hosting on Workers Static Assets, and images in the site build. This record restates them so that ADR 30201 can be superseded as a whole.

## Decision Drivers

- Remove the maintenance concept: no toggle, no maintenance address, and no generated redirects.
- Start the new site from the page that already uses the approved identity.
- Keep the outdated pages available as a reference while the new design is built, without publishing, building, or checking them.
- Keep the rest of ADR 30201 in effect.

## Decision

### One site

- Keep one site project at the repository root, with its application code in `src/`, on the `main` Git branch.
- Serve the site from one Cloudflare Worker with Workers Static Assets, built and deployed with the `cf` CLI. Worker code runs only for `/api/*`.

### No maintenance mode

- Remove the maintenance toggle (`src/content/maintenance.ts`), the `/manutencao/` page, and the `_redirects` route handler. The build no longer generates a `_redirects` file.
- The former maintenance page is the Home page at `/`, with the site's single root layout in `src/app/`. Its components, styles, and metadata are named after the site and the Home page, not maintenance.
- The sitemap lists only `/`, and the Home page's canonical URL is `/`.

### Unknown addresses

- Visitors who open an address that has no page or file are sent to `/`. The root `src/app/not-found.tsx` renders `<meta http-equiv="refresh" content="0; url=/">`, which the static export writes to `404.html`. Cloudflare serves that page for unknown addresses (`notFoundHandling: "404-page"`) with HTTP status 404, and the browser moves to `/` at once, with or without JavaScript. `next dev` uses the same page.
- Existing pages and files are served normally, so pages added later need no redirect exceptions.

### Earlier pages

- Move the earlier Home and History pages, their components, styles, content, and tests, together with the removed maintenance toggle and `_redirects` route handler, to `tmp/old-site/`. Their files mirror their former paths under `src/`.
- `tmp/old-site/` is a reference only. It is not built, tested, type-checked, linted, or published, and it may stop compiling as `src/` changes.
- The History page is not published until it is rebuilt. Until then, `/historia/` is an unknown address and sends visitors to `/`. Its address under [ADR 20101](20101-portuguese-only-public-pages.md) is unchanged.
- The Instagram Worker route and `src/lib/instagram.ts` stay in place ([ADR 30100](30100-live-instagram-feed.md)), but the Home page does not show the feed section until it is rebuilt.

### Media

- Keep images in the site build, served as static assets.
- Videos are out of scope for now. Static assets do not answer HTTP range requests, which Safari needs for video, so a later decision should choose R2 or an external video host.
- Every media file committed to the repository is approved for publication under [ADR 10100](10100-verified-public-information-and-media.md). Approval to publish an image does not confirm the facts printed on it, such as poster dates and artists.

### Shared records

- Remove the maintenance page from the shared records ([ADR 10000](10000-project-purpose.md), [ADR 20101](20101-portuguese-only-public-pages.md)). Other repositories that copy the shared baseline must be synchronized later.

This decision supersedes ADR 30201. The change was made in the existing checkout, at the organizer's request, because the application files were uncommitted; that did not authorize commits, deployments, DNS changes, or creating cloud resources.

## Consequences

### Positive

- There is no toggle, maintenance address, or redirect file to keep consistent with the site's pages and public files.
- The site has one root layout and one visual identity.
- The outdated pages remain available for reference while the new design is built.

### Negative

- The site can no longer be switched to a maintenance page. Taking content down requires a code change, a release, and a successful publish.
- Until the History page is rebuilt, `/historia/` sends visitors to `/`.
- Unknown addresses answer with HTTP status 404 before the browser moves to `/`. Tools that do not follow HTML refresh tags, such as `curl`, see the 404 page, not an HTTP redirect.
- A missing image or other file under an existing folder also receives the redirecting 404 page, not a plain 404.
- The Home page currently shows only the logo, name, dedication, dates, and social links; programme, history, photographs, and the Instagram feed must be rebuilt.
- Code in `tmp/old-site/` is not checked and can drift from `src/`.

## Alternatives Considered

- Keep the maintenance toggle and switch it off: rejected because the organizer no longer wants a maintenance page, and the disabled state would still show the outdated pages.
- An HTTP `302` catch-all (`/* / 302`) in `_redirects`: rejected because Cloudflare applies `_redirects` rules even when a page or file exists, so every page and public file would need a pass-through rule, and each page added later would otherwise redirect to `/`.
- Calling `redirect("/")` from Next.js in `not-found.tsx`: rejected because the static export then redirects only after JavaScript runs, showing a blank page until it does.
- Delete the earlier pages: not chosen, because the organizer wants them available as a reference. They were never committed, so deleting them could not be undone.
- Revise ADR 30201 instead of superseding it: not chosen by the organizer, because removing maintenance changes that record's main decision.

## Related Decisions

- [ADR 30201](30201-code-controlled-maintenance.md) recorded the maintenance toggle that this decision removes.
- [ADR 10100](10100-verified-public-information-and-media.md) records the rules for confirmed facts and approved media.
- [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) records hosting on Workers Static Assets.
- [ADR 20100](20100-search-discovery-and-localized-urls.md) and [ADR 20101](20101-portuguese-only-public-pages.md) record canonical URLs, the sitemap, and the Portuguese-only pages.
- [ADR 30001](30001-independent-site-projects-with-pnpm.md) records the site's root pnpm project.
- [ADR 30100](30100-live-instagram-feed.md) records the Instagram feed, the only Worker route.

## Revision History

| Version | Updated on | Updated by                  | Change                                                                                                                                  | Status   |
| ------- | ---------- | --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1       | 2026-12-11 | Bruno Cebola (with Copilot) | Remove maintenance mode; make the former maintenance page the Home page; move the earlier pages to `tmp/old-site/`; supersede ADR 30201 | Accepted |
| 2       | 2026-12-11 | Bruno Cebola (with Copilot) | Send unknown addresses to `/` through the exported 404 page                                                                             | Accepted |
