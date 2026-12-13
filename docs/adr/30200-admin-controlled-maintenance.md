# ADR 30200: Admin-controlled Maintenance

- **Scope:** Repository
- **Builds on:** [20001](20001-cloudflare-pages-hosting.md), [30001](30001-independent-site-projects-with-pnpm.md)
- **Superseded by:** [30201](30201-code-controlled-maintenance.md)

## Context

The main and maintenance websites have independent releases and Cloudflare Pages deployments. The organizer needs to choose which website visitors see from a protected admin control, without changing DNS, rebuilding a website, or disabling automated publishing.

## Confirmed Decisions

- Keep the main and maintenance websites separate.
- Preserve automated per-site versioning and publishing. A deployment updates its own website; it must not change maintenance mode.
- Implement the maintenance switch now, including Cloudflare routing and a protected admin control.
- Keep admin access available while maintenance is enabled.
- Use Cloudflare Access for organizer login, with an explicit organizer allowlist configured during manual setup. The application must verify authentication rather than trusting a user-supplied identity header.
- Once a successful admin change is acknowledged, new requests must use the saved mode. Do not use eventually consistent KV reads or cache the maintenance flag between requests.
- Start with maintenance enabled when state is uninitialized. If state cannot be read, return an explicit unavailable response and keep the main website hidden; never fall back to the main website.
- Build admin as its own Next.js application, not as an HTML screen embedded in a Worker. Keep its pnpm project independent of both public websites.
- Work in the current checkout for this task and preserve existing changes. This does not authorize publishing, changing DNS, or creating cloud resources.
- Record the maintenance-switch decisions here, separately from the publishing record.

## Decision

- Statically export the Next.js admin application to a third Cloudflare Pages project. Protect its entire hostname with Cloudflare Access. Its Pages Function verifies the signed Access token, expected issuer, and application audience before reading or writing maintenance mode.
- Add a small public routing Worker and one SQLite-backed Durable Object inside the admin project's ownership. The Worker and admin Pages Function share the same Durable Object binding. Acknowledged writes persist across deployments; neither reader caches mode.
- Keep the public hostname attached to the router. Keep the admin hostname separate so maintenance routing cannot block login or the control endpoint. The router fetches the selected Pages project without redirecting visitors.
- The router returns temporary HTTP 503 page responses during maintenance. Static resources and `robots.txt` remain fetchable, and public API requests receive an explicit unavailable response instead of maintenance HTML.
- Keep the router, both Pages origins, and admin independently configurable. Cloudflare setup, Access policies, origin protection, bindings, and domain attachment are manual, documented steps; implementation and tests do not change the live account.
- Release the admin application and its routing Worker together under the existing `admin-v` tag family. Their deployment jobs must never initialize, overwrite, or toggle maintenance state.
- Preserve the existing release and publishing implementation as the basis for this task without changing the Proposed status of ADRs 30002 and 30003.

## CLI Constraint and Implementation Blocker

- The organizer requires the `cf` CLI rather than Wrangler.
- The installed `cf` version is `1.0.0-rc.8`. Its project build and deploy commands target Workers. Its Pages deployment command accepts an already-uploaded asset manifest; it does not provide the existing Pages directory-upload and Functions-compilation workflow.
- Do not substitute `cf deploy out` for a Pages upload: that deploys an assets-only Worker and is not the accepted Pages architecture or a replacement for the existing Pages Function bundle.
- The choice between a narrowly scoped Pages tooling exception and a separately approved hosting change remains unresolved. Do not silently migrate hosting or implement a custom asset uploader.

## Consequences

- New requests after a successful mode change use the saved mode. Already downloaded pages and requests started before the change are not recalled.
- A strongly consistent state lookup is required for each routed public request. Workers and Durable Objects have request and compute limits, including on their Free plans; exceeding them must not expose the main website.
- A failed state read returns an explicit error rather than silently treating maintenance as disabled.
- Releasing new main code while maintenance is disabled still makes that deployment public. Maintenance is not a release approval or version-selection system.
- Direct Pages and preview URLs need their own Access policies if they must not bypass the public routing decision.
- Long off-season periods should not use a site-wide temporary HTTP 503 response.

## Revision History

| Version | Updated on | Updated by                  | Change                                                                                                                             | Status     |
| ------- | ---------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| 1       | 2026-12-09 | Bruno Cebola (with Copilot) | Record confirmed implementation scope and unresolved design choices                                                                | Proposed   |
| 2       | 2026-12-09 | Bruno Cebola (with Copilot) | Confirm Cloudflare Access for organizer login                                                                                      | Proposed   |
| 3       | 2026-12-09 | Bruno Cebola (with Copilot) | Require consistent mode reads after an acknowledged change                                                                         | Proposed   |
| 4       | 2026-12-09 | Bruno Cebola (with Copilot) | Confirm maintenance as the safe initial state and fail-closed reads                                                                | Proposed   |
| 5       | 2026-12-09 | Bruno Cebola (with Copilot) | Confirm Next.js admin and propose its runtime and deployment design                                                                | Proposed   |
| 6       | 2026-12-09 | Bruno Cebola (with Copilot) | Approve the recorded maintenance architecture for implementation                                                                   | Accepted   |
| 7       | 2026-12-09 | Bruno Cebola (with Copilot) | Record cf CLI requirement and the unresolved Pages tooling blocker                                                                 | Accepted   |
| 8       | 2026-12-10 | Bruno Cebola (with Copilot) | Superseded by ADR 30201: maintenance is a code toggle in the main site, with no admin application, routing Worker, or shared state | Superseded |
