# ADR 30001: Independent Site Projects with pnpm

- **Scope:** Repository
- **Builds on:** [20001](20001-cloudflare-pages-hosting.md), [30000](30000-main-maintenance-admin-folders.md)
- **Superseded by:** none

## Context

[ADR 30000](30000-main-maintenance-admin-folders.md) keeps the main and maintenance sites in separate folders under `src/`, but makes `src/` one shared Node project: one package manifest and lockfile, one Node version file, and shared TypeScript, linting, formatting, test, and release configuration.

The sites are now expected to have different lifecycles, deployments, and dependencies. Their configuration already differs: only the main site has a Pages Function, Cloudflare Workers types, the `@/` import alias, and remote image hosts. A shared configuration has to carry every difference, and it can mix them up: the shared test configuration resolves `@/` to the main site for both sites' tests.

Each Cloudflare Pages project uses its site folder as its root directory, but the shared manifest, lockfile, and Node version file sit one level above it. Pages reads the Node version file only from the root directory.

The shared manifest declares a release script, release packages, and a pull request title check, but the release configuration, the title check script, and the GitHub workflows that would run them are not in the repository, so no release or title check can run today.

## Decision Drivers

- Let each site change its dependencies, configuration, Node version, and deployment without affecting the other site.
- Install, check, and build each site from its own folder, which is also its Cloudflare Pages root directory.
- Avoid downloading and storing the same package version once per site on a developer machine.

## Decision

Make `src/main/` and `src/maintenance/` independent pnpm projects:

- Each site folder has its own `package.json`, `pnpm-lock.yaml`, `.nvmrc`, TypeScript, ESLint, and Vitest configuration, and its own scripts for development, building, linting, type checking, testing, and formatting.
- `src/` holds no shared package manifest, lockfile, installed packages, or configuration. Packages installed in `src/` would be found by both sites and could hide a dependency that a site forgot to declare. Neither site imports code or configuration from the other.
- Use pnpm instead of npm, with its default package store. On each machine, pnpm keeps one content-addressable package store: each package version is downloaded once, and each site's `node_modules` links to the stored files instead of holding its own copy. Do not enable pnpm's global virtual store, which links whole packages from outside the site folder: with it, Next.js cannot build either site, because Turbopack does not find the `next` package within the site folder.
- Each site pins its pnpm version in the `packageManager` field of its own `package.json`. Other pnpm versions, including the one in the Cloudflare Pages build image, switch to the pinned version before installing.
- `src/admin/` becomes its own project in the same way when an admin application is added.
- Each site is released separately, with its own version numbers, Git tags, and changelog. The release configuration and pull request title checks are added together with the GitHub workflows that run them. Until then, neither site declares release scripts or release packages.
- The repository root has no package manifest. Files that belong to no site, currently the root README and the admin README, are format-checked by one command run from the repository root that fetches a pinned Prettier version on demand.

This decision supersedes the shared Node tooling in `src/` and the single repository-wide release described in ADR 30000, including the release configuration and `CHANGELOG.md` at the repository root. ADR 30000's folder layout, single `main` branch, and choice of the public site through hosting configuration remain in effect.

## Consequences

### Positive

- Each site's dependencies, configuration, and Node version can change without touching the other site.
- A Cloudflare Pages build installs only its own site's packages and reads that site's `.nvmrc`.
- Each site's version and changelog describe only that site's changes.

### Negative

- Settings that are the same today, such as TypeScript options, lint rules, and test setup, are duplicated in each site and must be updated in each site separately.
- Dependency updates are made, and lockfiles reviewed, once per site.
- Developers need pnpm installed, and each Pages project must use a compatible pnpm version.
- Because of the `packageManager` field, each lockfile starts with an extra block in which pnpm records its own version and download checksums, and a Cloudflare Pages build downloads the pinned pnpm before installing.
- A change to both sites leads to two releases and two changelog entries.
- No automated release or pull request title check runs until the GitHub workflows and per-site release configuration are added.

## Alternatives Considered

- npm or pnpm workspaces with one lockfile in `src/`: rejected because both sites would still share one lockfile and one installation, so a dependency update or Node version change in one site would still involve the other.
- Independent npm projects: rejected because npm gives each project its own full copy of every package, so a package version used by both sites is stored twice on each machine.
- pnpm's global virtual store: rejected because Next.js cannot build either site with it.
- A package manifest and lockfile at the repository root for repository-level checks: rejected because Next.js looks for lockfiles above a site folder and would treat the repository root, instead of the site folder, as the project root.
- Pinning the pnpm version only in each Cloudflare Pages project's settings: rejected because the version would live outside the repository and could drift from the version that wrote the lockfile.
- One release for the whole repository: rejected because the sites have different lifecycles.

## Related Decisions

- [ADR 20001](20001-cloudflare-pages-hosting.md) records hosting and deployment on Cloudflare Pages.
- [ADR 30000](30000-main-maintenance-admin-folders.md) records the site folders that this decision keeps.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                               | Status   |
| ------- | ---------- | ----------------------------- | ------------------------------------------------------------------------------------ | -------- |
| 1       | 2026-12-08 | Bruno Cebola                  | Initial decision                                                                     | Accepted |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0007; moved status and date into the header and revision history | Accepted |
