# ADR 30002: Per-site Releases on GitHub

- **Scope:** Repository
- **Builds on:** [30001](30001-independent-site-projects-with-pnpm.md), [30201](30201-code-controlled-maintenance.md)
- **Superseded by:** none

## Context

[ADR 30001](30001-independent-site-projects-with-pnpm.md) releases each site separately, with its own version numbers, Git tags, and changelog, and adds the release configuration together with the GitHub workflows that run it. The repository is hosted on GitHub. The release configuration drafted for it was written for GitLab and makes one release for the whole repository.

semantic-release reads every commit since a project's last release tag, whichever folder it changes. It finds that tag by matching Git tags against the project's tag format, and the match is anchored only at the start of the tag: a format that ends with the site name, such as `1.2.3-main`, also matches `1.2.3-maintenance`, so the main site would take the maintenance site's version as its own.

[ADR 30201](30201-code-controlled-maintenance.md) later removed the maintenance and admin folders, so only the main site is released today.

## Decision Drivers

- Release the single site only when one of its project files changes, without publishing documentation-only changes.
- Write the commit rules and the changelog format once.
- Keep the site's package manifest at the repository root and install release-only tools ephemerally in CI.
- Give the release workflow only the permissions it needs.

## Decision

- Keep the existing `main-v` tag format, such as `main-v1.2.3`, so releases continue in the same version series.
- Keep one release configuration, `.releaserc.mjs`, at the repository root. It releases the single site project at the repository root.
- Before analysing commits and writing release notes, the configuration keeps only commits that change site-project files: the application in `src/`, public assets, Worker code, or project configuration. The changelog is `CHANGELOG.md`, and its release commit, `[chore] Release <tag>`, changes only that file.
- Run the release workflow only after a push to `main` that changes a site-project file, or when started by hand. Install the pinned release tools while the workflow runs, outside the repository's tracked files.
- Publish GitHub releases with the built-in `GITHUB_TOKEN`, limited to writing repository contents. Do not comment on pull requests or open issues: a failed release shows as a failed workflow run.
- Add the pull request title check together with the release workflow, as ADR 30001 requires. It reuses the commit title pattern that `.releaserc.mjs` exports.

## Consequences

### Positive

- A documentation-only change does not release the site.
- The commit rules, the changelog format, and the release note format are defined in one file.
- A pull request whose title does not follow the commit format cannot pass its checks.

### Negative

- A tag points to the release commit that adds the changelog entry, not to the commit that made the change.
- Release failures do not open an issue; someone has to notice the failed workflow run.
- Without a lockfile, the release tools' own dependencies are resolved when the workflow runs and can change between runs.

## Alternatives Considered

- Tags ending with the folder name, such as `1.2.3-main`: rejected because `main` tags would also match `maintenance` tags.
- A release configuration in each folder: rejected because the commit rules and formats would be repeated in three files.
- semantic-release-monorepo: rejected because it needs a package manifest in each folder, and the reserved admin folder had none.
- Opening an issue when a release fails: rejected because the GitHub plugin treats every open release-failure issue as its own, so one folder's successful release would close another folder's failure issue.
- Skipping the hosting build with a `[skip ci]` prefix on release commits: rejected because Cloudflare Pages only recognised the flag at the start of the message, which would break the `[type] Subject` commit format.

## Related Decisions

- [ADR 30201](30201-code-controlled-maintenance.md) records the single site project and the `main` branch that releases come from.
- [ADR 30001](30001-independent-site-projects-with-pnpm.md) records the separate releases per site that this decision implements.
- [ADR 30004](30004-cloudflare-workers-publishing.md) publishes each new main-site release.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                                               | Status   |
| ------- | ---------- | ----------------------------- | ---------------------------------------------------------------------------------------------------- | -------- |
| 1       | 2026-12-09 | Bruno Cebola                  | Initial proposal                                                                                     | Proposed |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0008; moved status and date into the header and revision history                 | Proposed |
| 3       | 2026-12-10 | Bruno Cebola (with Copilot)   | Release only the main site (`main-v` tags) after ADR 30201 removed the maintenance and admin folders | Proposed |
| 4       | 2026-12-10 | Bruno Cebola (with Copilot)   | Update release inputs and changelog location after moving the site project to the repository root    | Proposed |
