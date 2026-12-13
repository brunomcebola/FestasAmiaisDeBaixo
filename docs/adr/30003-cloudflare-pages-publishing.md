# ADR 30003: Cloudflare Pages Publishing

- **Scope:** Repository
- **Builds on:** [20001](20001-cloudflare-pages-hosting.md), [30001](30001-independent-site-projects-with-pnpm.md)
- **Superseded by:** [30004](30004-cloudflare-workers-publishing.md)

## Context

The repository has an automated per-site release workflow. Publishing the main and maintenance sites to their separate Cloudflare Pages projects also needs automation and documented manual setup.

## Confirmed Decisions

- Record publishing decisions here and the manual GitHub and Cloudflare setup in the root [README](../../README.md).
- Keep the static Cloudflare Pages architecture and the main site's Instagram Pages Function.
- Creating the automation does not authorize a live deployment or changes to existing Cloudflare resources.
- Publish a site only after its automated release creates a new version, not after every push. Use the per-site release design in [ADR 30002](30002-per-site-releases-on-github.md) as the basis for this work; that record's status remains Proposed.
- No Pages projects exist yet. Create one Direct Upload project per site during manual setup, with GitHub Actions as the only deployment owner. Do not connect Pages Git integration, which would also deploy pushes without releases.
- Pull requests run checks only, without Cloudflare credentials or preview deployments.
- Keep the existing formatting gate. A formatting-only correction to the maintenance configuration was approved to clear its existing check failure, rather than weakening the publishing checks.

## Constraints

- The production Git branch is `main`; the local implementation branch is not a deployment target.
- Cloudflare credentials must not be available to pull-request code.
- Instagram credentials stay in Cloudflare Function settings, not the build.
- [ADR 10100](10100-verified-public-information-and-media.md) prohibits deploying Preview-only media. Enabling publishing requires media approval.

## Implementation

- The release configuration emits the new tag as a GitHub Actions step output only from semantic-release's successful-release hook. The release workflow passes each site's tag to a reusable check/build/publish workflow. Do not depend on a `release: published` workflow: GitHub suppresses those follow-up events for releases created with the built-in `GITHUB_TOKEN`.
- A release with no new version has no output and causes no deployment. The admin folder is not an application yet and has no publishing job. If a later folder's release fails, an earlier successful site release may still publish.
- Run the site's existing formatting, lint, type, test, and build commands against the exact release tag. Build with the site's pinned pnpm version, frozen lockfile, and `.nvmrc`, without Cloudflare credentials.
- Compile the main site's Pages Function and routing manifest into the static output before storing the artifact. This preserves the existing endpoint and prevents a static-only upload from silently dropping it.
- A separate job downloads the checked artifact and uploads it with the Pages-specific Wrangler command and `--branch=main`. It does not check out or run application build scripts with deployment credentials.
- Use one protected GitHub environment per site, with account-scoped Pages credentials and an explicit publishing-enable variable. Missing setup fails visibly. The operator enables each site only after content and media approval.

## Consequences

- Releases and deployments remain distinct: a release may exist even when publishing is blocked or fails. Retry the failed site jobs in the same run rather than generating a second version.
- GitHub Actions owns builds and deployments; Pages dashboard build commands and watch paths are not used. This replaces the earlier README guidance for Pages Git builds without changing the hosting platform.
- Main and maintenance remain separate production projects. Publishing does not change which project serves the public custom domain.
- Pull requests exercise the same checks and Function compilation without artifacts for publishing, deployment environments, or Cloudflare credentials.
- An operator must create the Pages projects, configure protected environments and credentials, clear media approvals, and attach the domain. No existing cloud resources are modified by adding the workflows.
- Direct Upload projects cannot switch to Pages Git integration in place. Changing deployment ownership later would require a new project.

## Alternatives Considered

- Deploy every push with Pages Git integration: rejected because it would publish changes that have not received a site release.
- Trigger publishing on GitHub release events with a personal token: rejected because explicit job outputs work with the existing limited `GITHUB_TOKEN`.
- Rebuild in the credentialed publishing job: rejected because it would expose deployment credentials to a job that executes application build tooling, and would not upload the already-checked artifact.

## Revision History

| Version | Updated on | Updated by                  | Change                                                                                                 | Status     |
| ------- | ---------- | --------------------------- | ------------------------------------------------------------------------------------------------------ | ---------- |
| 1       | 2026-12-09 | Bruno Cebola (with Copilot) | Record the publishing request and confirmed setup-documentation scope; deployment choices remain open  | Proposed   |
| 2       | 2026-12-09 | Bruno Cebola (with Copilot) | Record confirmed release-only publishing, checks without previews, protected setup, and implementation | Proposed   |
| 3       | 2026-12-10 | Bruno Cebola (with Copilot) | Superseded by ADR 30004 after the move to Cloudflare Workers and a single site                         | Superseded |
