# ADR 30201: Code-controlled Maintenance

- **Scope:** Repository
- **Builds on:** [10100](10100-verified-public-information-and-media.md), [20002](20002-cloudflare-workers-static-assets-hosting.md), [20100](20100-search-discovery-and-localized-urls.md), [20101](20101-portuguese-only-public-pages.md)
- **Superseded by:** [30202](30202-no-maintenance-mode.md)

## Context

[ADR 30000](30000-main-maintenance-admin-folders.md) kept two public sites, main and maintenance, in separate folders with a reserved admin folder, and left the choice of public site to the hosting configuration. [ADR 30200](30200-admin-controlled-maintenance.md) then planned an admin application, a routing Worker, and shared state so the organizer could switch between the sites. The organizer found that design too complex. Entering or leaving maintenance can instead be an ordinary code change: open a pull request, merge it into `main`, and let the automated release publish the new version.

The site was also moving from Cloudflare Pages to Workers Static Assets ([ADR 20002](20002-cloudflare-workers-static-assets-hosting.md)). There, the static `_redirects` file is applied without running Worker code, but it can only redirect (301, 302, 303, 307, or 308) or rewrite with status 200; it cannot return 503.

Publishing was also waiting for a separate review of every media file under [ADR 10100](10100-verified-public-information-and-media.md).

After checking the local preview, the organizer requested one maintenance address at `/`: other page addresses, including unknown paths, should redirect there instead of retaining their address or returning 404. This replaces the earlier choice to preserve each page's address.

## Decision Drivers

- Make switching maintenance on and off a simple, reviewed change, without an admin application, routing Worker, or shared state.
- Keep maintenance free: no Worker requests for page views. The organizer chose the cheapest option.
- Give maintenance one public address at `/`, with temporary redirects from other page addresses while it is enabled.
- Build, check, release, and publish one site instead of several.

## Decision

### One site

- Keep one site project at the repository root, with its application code in `src/`, on the `main` Git branch. Remove the maintenance site (`src/maintenance/`) and the admin folder (`src/admin/`). Do not use long-lived per-site branches or separate repositories.
- Serve the maintenance page inside the main site at `/manutencao/`, with its own root layout. The Home and History pages stay in their own route group.
- Continue moving the site from Cloudflare Pages to one Cloudflare Worker with Workers Static Assets, built and deployed with the `cf` CLI. Worker code runs only for `/api/*`.

### Maintenance toggle

- Control maintenance with `MAINTENANCE_ENABLED` in `src/content/maintenance.ts`. To switch it, merge a pull request into `main` that changes the value and whose title type leads to a release, such as `[fix] Enable the maintenance page`. The automated release then creates a `main-v` version and publishes it ([ADR 30002](30002-per-site-releases-on-github.md), [ADR 30004](30004-cloudflare-workers-publishing.md)).
- The build generates a static `_redirects` file through the route handler `src/app/%5Fredirects/route.ts`:
  - While maintenance is enabled, `/` shows the maintenance page through the internal rewrite `/ /manutencao/ 200`. A final `/* / 302` rule temporarily redirects other page addresses, including `/historia/`, `/manutencao/`, and unknown paths, to `/`. Earlier pass-through rewrites preserve public assets, Next.js assets, `robots.txt`, `sitemap.xml`, and `/api/*`. Only the first matching rule applies, so the internal maintenance rewrite does not follow the catch-all back to `/`. The sitemap lists only `/`, and the maintenance page's canonical URL is `/`.
  - While maintenance is disabled, the Home and History pages show normally, and `/manutencao/` sends visitors to `/` with a temporary `302` redirect. The sitemap lists `/` and `/historia/`.
- The first version published after this change has maintenance enabled.

### Media

- Keep images in the site build, served as static assets: requests are free and unlimited, and media changes follow the same pull request as other changes.
- Videos are out of scope for now. Static assets do not answer HTTP range requests, which Safari needs for video, so a later decision should choose R2 or an external video host.
- The organizer approved every media file already committed to the repository for publication, and committing a media file to the repository from now on records its approval under ADR 10100. Publishing therefore no longer waits for a separate media review. Approval to publish an image does not confirm the facts printed on it, such as poster dates and artists.

### Shared records

- Record the move to Workers and the single site by updating the shared records ([ADR 10000](10000-project-purpose.md), [ADR 20101](20101-portuguese-only-public-pages.md)) and replacing [ADR 20001](20001-cloudflare-pages-hosting.md) with ADR 20002, rather than adding repository exceptions. Other repositories that copy the shared baseline must be synchronized later.

This decision supersedes ADR 30000 and ADR 30200. The change was made in the existing checkout, preserving existing work; that did not authorize commits, deployments, DNS changes, or creating cloud resources.

The organizer also approved making the root-routing correction in the existing checkout because the application files were uncommitted. That permission covers routing, focused tests, and directly related documentation, not commits, deployments, or changing the running preview.

## Consequences

### Positive

- There is no admin application, routing Worker, shared state, or second site to build, release, and publish.
- Maintenance costs no Worker requests: the rewrites and the redirect are applied by static asset routing.
- Visitors see maintenance at `/`, whether they opened the root, another known page, or an unknown page address.
- Each switch is reviewed, versioned, and listed in the changelog.

### Negative

- A switch takes effect only after a pull request, a release, and a successful publish. A pull request whose title type does not lead to a release, such as `[chore]`, `[ci]`, `[test]`, or `[style]`, changes the toggle in `main` without publishing it.
- Maintenance pages are served with status `200`, not `503`, because `_redirects` cannot return `503`. While maintenance is enabled, search engines see the maintenance page as the content of `/`.
- The `_redirects` rules are applied only by Cloudflare's static asset routing; `next dev` does not apply them. Check the behavior locally with `pnpm run build && pnpm run preview` from the repository root.
- New top-level public files or asset folders need pass-through rules before the maintenance catch-all, or their requests will redirect to `/`.
- Videos need a separate hosting decision before they can be added.

## Alternatives Considered

- An admin control with a routing Worker and shared state ([ADR 30200](30200-admin-controlled-maintenance.md)): rejected as too complex for the organizer's needs.
- A separate maintenance site chosen by hosting configuration ([ADR 30000](30000-main-maintenance-admin-folders.md)): rejected because each switch needed a hosting change, and two sites had to be built and published.
- Keep each page's address through `200` rewrites: replaced after the organizer requested `/` as the only maintenance address, including when visitors open unknown paths.
- Redirect every page to `/manutencao/`: not chosen, because the maintenance address should be `/`.
- Return `503` from Worker code: rejected because every page view would then be a Worker request.

## Related Decisions

- [ADR 10100](10100-verified-public-information-and-media.md) records the rules for confirmed facts and approved media.
- [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) records hosting on Workers Static Assets and the use of `_redirects`.
- [ADR 20100](20100-search-discovery-and-localized-urls.md) and [ADR 20101](20101-portuguese-only-public-pages.md) record canonical URLs, the sitemap, and the Portuguese-only pages.
- [ADR 30001](30001-independent-site-projects-with-pnpm.md) records the site's root pnpm project.
- [ADR 30002](30002-per-site-releases-on-github.md) and [ADR 30004](30004-cloudflare-workers-publishing.md) record the releases and publishing that apply each switch.
- [ADR 30100](30100-live-instagram-feed.md) records the Instagram feed, the only Worker route.

## Revision History

| Version | Updated on | Updated by                  | Change                                                                                                          | Status     |
| ------- | ---------- | --------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------- |
| 1       | 2026-12-10 | Bruno Cebola (with Copilot) | Record the simplified maintenance request and the confirmed Workers migration                                   | Proposed   |
| 2       | 2026-12-10 | Bruno Cebola (with Copilot) | Show the maintenance page at each page's own address with static rewrites                                       | Proposed   |
| 3       | 2026-12-10 | Bruno Cebola (with Copilot) | Redirect `/manutencao/` home while disabled; keep images in the build                                           | Proposed   |
| 4       | 2026-12-10 | Bruno Cebola (with Copilot) | Approve committed media; update the shared records                                                              | Proposed   |
| 5       | 2026-12-10 | Bruno Cebola (with Copilot) | Publish first with maintenance enabled                                                                          | Proposed   |
| 6       | 2026-12-10 | Bruno Cebola (with Copilot) | Restructure into the standard record shape; accept all decisions; supersede ADRs 30000 and 30200                | Accepted   |
| 7       | 2026-12-10 | Bruno Cebola (with Copilot) | Move the single site's project to the repository root and retain its application code in `src/`                 | Accepted   |
| 8       | 2026-12-10 | Bruno Cebola (with Copilot) | Redirect other page addresses to maintenance at `/`; preserve assets and approve the scoped in-place correction | Accepted   |
| 9       | 2026-12-11 | Bruno Cebola (with Copilot) | Superseded by ADR 30202, which removes maintenance mode                                                         | Superseded |
