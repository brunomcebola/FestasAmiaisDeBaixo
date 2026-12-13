# ADR 30000: Main, Maintenance, and Admin Folders

- **Scope:** Repository
- **Builds on:** [20000](20000-nextjs-and-typescript.md), [20001](20001-cloudflare-pages-hosting.md)
- **Superseded by:** [30201](30201-code-controlled-maintenance.md)

## Context

The repository holds two independent statically generated Next.js sites: the main public site and a smaller maintenance site (referenced in [ADR 20101](20101-portuguese-only-public-pages.md)) that can be published while the main site is unavailable. A future admin application may also be added.

Long-lived `maintenance` and `initial` branches had been created next to `main`, and keeping each site on its own branch or in its own repository was considered.

## Decision Drivers

- Keep one place where both sites, their shared dependencies, and their quality checks evolve together.
- Keep the existing pull request checks and automated releases, which target `main`, covering every change.
- Make it obvious which files belong to each application, and keep the repository root limited to repository-level material.
- Reserve a clear location for the future admin application without implying it already exists.
- Choose the site visitors see through hosting configuration rather than Git history.

## Decision

Keep both sites on the `main` Git branch in one repository, each in a dedicated folder inside `src/`, and reserve a third folder there for the future admin application:

- `src/main/` contains the main public site, including its public assets and the Instagram feed Pages Function in `src/main/functions/`.
- `src/maintenance/` contains the maintenance site.
- `src/admin/` is reserved for a future admin application; it is not an application yet.

Shared Node tooling also lives in `src/`: package manifest and lockfile, Node version file, TypeScript base configuration, linting, formatting, tests, release rules, and helper scripts. The repository root keeps only repository-level material: project documentation, design source files, agent guidance, the release configuration (`.releaserc.mjs`) and `CHANGELOG.md`, and GitHub workflows, which run their commands from `src/`. Releases run from the repository root so the changelog commit can include the root `CHANGELOG.md`, while plugins are resolved from `src/node_modules`. Neither site imports code from the other.

Do not use long-lived per-site branches or separate repositories. Which site is public is decided by the hosting configuration, such as separate Cloudflare Pages projects built from the same commit.

## Consequences

### Positive

- A single pull request and release covers both sites, and dependency or tooling updates are made once.
- Both sites can be built and deployed from the same tested commit.
- The folder layout states each site's ownership directly.

### Negative

- Each site needs its own build commands, output paths, and lint, format, type-check, and test paths in the shared configuration.
- Because Pages Functions must be at the root of a Pages project, a Pages project for the main site uses `src/main/` as its root directory. Its build command and output directory must be configured relative to that folder.
- With Pages Git integration, a change to either site triggers builds for both Pages projects unless build watch paths are configured.

## Alternatives Considered

- Separate `maintenance` and `live` branches: rejected because keeping different sites on long-lived branches makes shared changes and merges harder to manage, and the existing `main`-based checks and releases would not cover both branches.
- Renaming `main` to `live`: unnecessary because `main` already holds the version intended for release, and renaming would require workflow and release configuration changes.
- Separate repositories: rejected because they duplicate tooling, CI, and dependency updates without a need for separate ownership or permissions.

## Related Decisions

- [ADR 20000](20000-nextjs-and-typescript.md) records the framework and static-generation choice for both sites.
- [ADR 20001](20001-cloudflare-pages-hosting.md) records hosting and deployment.
- [ADR 30100](30100-live-instagram-feed.md) records the Pages Function now located in `src/main/functions/`.
- [ADR 20101](20101-portuguese-only-public-pages.md) records the Portuguese-only scope that also applies to the maintenance site.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                                                          | Status     |
| ------- | ---------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------- | ---------- |
| 1       | 2026-12-06 | Bruno Cebola                  | Initial decision                                                                                                | Accepted   |
| 2       | 2026-12-08 | Bruno Cebola                  | Shared Node tooling and repository-wide release partially superseded by ADR 30001                               | Accepted   |
| 3       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0006; moved status and date into the header and revision history                            | Accepted   |
| 4       | 2026-12-10 | Bruno Cebola (with Copilot)   | Superseded by ADR 30201: one site project remains in `src/main/`; the maintenance and admin folders are removed | Superseded |
