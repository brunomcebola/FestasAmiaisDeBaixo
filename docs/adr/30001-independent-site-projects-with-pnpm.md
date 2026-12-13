# ADR 30001: Independent Site Projects with pnpm

- **Scope:** Repository
- **Builds on:** [20002](20002-cloudflare-workers-static-assets-hosting.md), [30202](30202-no-maintenance-mode.md)
- **Superseded by:** none

## Context

[ADR 30000](30000-main-maintenance-admin-folders.md) kept the main and maintenance sites in separate folders under `src/`, but made `src/` one shared Node project: one package manifest and lockfile, one Node version file, and shared TypeScript, linting, formatting, test, and release configuration.

The sites were expected to have different lifecycles, deployments, and dependencies. Their configuration already differed: only the main site had server-side code, Cloudflare Workers types, the `@/` import alias, and remote image hosts. A shared configuration had to carry every difference, and it could mix them up: the shared test configuration resolved `@/` to the main site for both sites' tests. The hosting build also read the Node version file only from the site folder, one level below the shared one.

The shared manifest declared a release script, release packages, and a pull request title check, but the release configuration, the title check script, and the GitHub workflows that would run them were not in the repository.

[ADR 30201](30201-code-controlled-maintenance.md) later moved the maintenance page into the site and removed the maintenance and admin folders. The site project now lives at the repository root, with application code in `src/`. [ADR 30202](30202-no-maintenance-mode.md) later removed the maintenance page and superseded ADR 30201, keeping the single root project.

## Decision Drivers

- Let a site change its dependencies, configuration, Node version, and deployment without affecting anything else in the repository.
- Install, check, build, and deploy a site from its own folder.
- Avoid downloading and storing the same package version once per project on a developer machine.

## Decision

Keep the single site as an independent pnpm project at the repository root:

- The repository root has the site's `package.json`, `pnpm-lock.yaml`, `.nvmrc`, TypeScript, ESLint, and Vitest configuration, and scripts for development, building, previewing, deploying, linting, type checking, testing, and formatting. Application code lives in `src/`; public assets and Worker code live in `public/` and `worker/`.
- Use pnpm instead of npm, with its default package store. On each machine, pnpm keeps one content-addressable package store: each package version is downloaded once, and the project's `node_modules` links to the stored files instead of holding its own copy. Do not enable pnpm's global virtual store, which links whole packages from outside the project folder: with it, Next.js cannot build the site, because Turbopack does not find the `next` package within the site folder.
- The site pins its pnpm version in the `packageManager` field of its own `package.json`. Other pnpm versions switch to the pinned version before installing.
- The site keeps its existing `main-v` version tags and root `CHANGELOG.md`. The release configuration and pull request title checks live with the GitHub workflows that run them, as [ADR 30002](30002-per-site-releases-on-github.md) describes; the site declares no release scripts or release packages.
- The README, glossary, agent guidance, and documentation are format-checked from the repository root with a pinned Prettier version.

This decision superseded the shared Node tooling in `src/` and the single repository-wide release described in ADR 30000. ADR 30202 records the site's root project and the single `main` branch.

## Consequences

### Positive

- The site's dependencies, configuration, and Node version are managed together at the repository root.
- A build installs the site's packages and reads the root `.nvmrc`.
- The site's version and changelog describe only that site's changes.

### Negative

- A site added later duplicates settings such as TypeScript options, lint rules, and test setup, which must then be updated in each site separately.
- Dependency updates are made, and lockfiles reviewed, once per site.
- Developers need pnpm installed.
- Because of the `packageManager` field, each lockfile starts with an extra block in which pnpm records its own version and download checksums, and a build downloads the pinned pnpm before installing.
- If another site is added, a change to both sites leads to two releases and two changelog entries.

## Alternatives Considered

- npm or pnpm workspaces with one lockfile in `src/`: rejected because the repository has one site and the project configuration belongs at its root.
- Independent npm projects: rejected because npm gives each project its own full copy of every package, so a package version used by both sites is stored twice on each machine.
- pnpm's global virtual store: rejected because Next.js cannot build the site with it.
- Keeping the package manifest and lockfile in `src/main/`: rejected because there is one site, so the extra project directory adds no isolation.
- Pinning the pnpm version only in the hosting build settings: rejected because the version would live outside the repository and could drift from the version that wrote the lockfile.
- One release for the whole repository: rejected because the sites had different lifecycles.

## Related Decisions

- [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) records hosting on Cloudflare Workers Static Assets.
- [ADR 30000](30000-main-maintenance-admin-folders.md) recorded the shared tooling that this decision replaced.
- [ADR 30202](30202-no-maintenance-mode.md) records the single site project at the repository root.
- [ADR 30002](30002-per-site-releases-on-github.md) records the per-site releases.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                                                                              | Status   |
| ------- | ---------- | ----------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 1       | 2026-12-08 | Bruno Cebola                  | Initial decision                                                                                                                    | Accepted |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0007; moved status and date into the header and revision history                                                | Accepted |
| 3       | 2026-12-10 | Bruno Cebola (with Copilot)   | Described the single pnpm project in `src/main/` after ADR 30201; updated rather than superseded because its pnpm rules still apply | Accepted |
| 4       | 2026-12-10 | Bruno Cebola (with Copilot)   | Move the single site's pnpm project to the repository root, keeping application code in `src/`                                      | Accepted |
| 5       | 2026-12-11 | Bruno Cebola (with Copilot)   | Point the root project record to ADR 30202 after ADR 30201 was superseded                                                           | Accepted |
