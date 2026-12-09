# ADR 30002: Per-site Releases on GitHub

- **Scope:** Repository
- **Builds on:** [30000](30000-main-maintenance-admin-folders.md), [30001](30001-independent-site-projects-with-pnpm.md)
- **Superseded by:** none

## Context

[ADR 30001](30001-independent-site-projects-with-pnpm.md) releases each site separately, with its own version numbers, Git tags, and changelog, and adds the release configuration together with the GitHub workflows that run it. The repository is hosted on GitHub. The release configuration drafted for it was written for GitLab and makes one release for the whole repository.

semantic-release reads every commit since a project's last release tag, whichever folder it changes. It finds that tag by matching Git tags against the project's tag format, and the match is anchored only at the start of the tag: a format that ends with the site name, such as `1.2.3-main`, also matches `1.2.3-maintenance`, so the main site would take the maintenance site's version as its own.

## Decision Drivers

- Release a folder under `src/` only when one of its own files changes, and leave the other folders' versions and tags untouched.
- Write the commit rules and the changelog format once.
- Keep the repository root free of package manifests, as ADR 30001 requires.
- Give the release workflow only the permissions it needs.

## Decision

- Tag each release with the folder name followed by `-v` and the version: `main-v1.2.3`, `maintenance-v1.2.3`, and `admin-v1.2.3`. No tag format is a prefix of another folder's format.
- Keep one release configuration, `.releaserc.mjs`, at the repository root. The workflow runs it once for each of `src/main/`, `src/maintenance/`, and `src/admin/`, naming the folder in the `RELEASE_SITE` environment variable, so the commit rules are written once while each folder still gets its own release. This replaces the part of ADR 30001 that removed the release configuration from the repository root.
- Before analysing commits and writing release notes, the configuration keeps only the commits that change a file in the folder being released. Each folder's changelog is `CHANGELOG.md` in that folder, and its release commit, `[chore] Release <tag>`, changes only that file.
- Run the release workflow only after a push to `main` that changes a file in `src/`, or when started by hand. Install the pinned release tools while the workflow runs, outside the repository's tracked files.
- Publish GitHub releases with the built-in `GITHUB_TOKEN`, limited to writing repository contents. Do not comment on pull requests or open issues: a failed release shows as a failed workflow run.
- Add the pull request title check together with the release workflow, as ADR 30001 requires. It reuses the commit title pattern that `.releaserc.mjs` exports.

## Consequences

### Positive

- A change to one folder releases only that folder; the other folders' tags keep pointing to their earlier release commits.
- The commit rules, the changelog format, and the release note format are defined in one file.
- A pull request whose title does not follow the commit format cannot pass its checks.

### Negative

- A tag points to the release commit that adds the changelog entry, not to the commit that made the change.
- GitHub marks the newest release of any folder as **Latest**, so the badge does not identify one site.
- Release failures do not open an issue; someone has to notice the failed workflow run.
- Without a lockfile, the release tools' own dependencies are resolved when the workflow runs and can change between runs.
- Each release commit changes a site folder, so each Cloudflare Pages project must exclude its site's `CHANGELOG.md` from its build watch paths to avoid a rebuild.
- The release workflow stops at the first folder that fails; the folders after it are released by the next run.

## Alternatives Considered

- Tags ending with the folder name, such as `1.2.3-main`: rejected because `main` tags would also match `maintenance` tags.
- A release configuration in each folder: rejected because the commit rules and formats would be repeated in three files.
- semantic-release-monorepo: rejected because it needs a package manifest in each folder, and `src/admin/` has none.
- Opening an issue when a release fails: rejected because the GitHub plugin treats every open release-failure issue as its own, so one folder's successful release would close another folder's failure issue.
- Skipping the Pages build with a `[skip ci]` prefix on release commits: rejected because Cloudflare Pages only recognises the flag at the start of the message, which would break the `[type] Subject` commit format.

## Related Decisions

- [ADR 30000](30000-main-maintenance-admin-folders.md) records the folders and the single `main` branch that releases come from.
- [ADR 30001](30001-independent-site-projects-with-pnpm.md) records the separate releases per site that this decision implements.

## Revision History

| Version | Updated on | Updated by                    | Change                                                                               | Status   |
| ------- | ---------- | ----------------------------- | ------------------------------------------------------------------------------------ | -------- |
| 1       | 2026-12-09 | Bruno Cebola                  | Initial proposal                                                                     | Proposed |
| 2       | 2026-12-09 | Bruno Cebola (GitHub Copilot) | Renumbered from ADR 0008; moved status and date into the header and revision history | Proposed |
