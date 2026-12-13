# ADR 30004: Cloudflare Workers Publishing

- **Scope:** Repository
- **Builds on:** [20002](20002-cloudflare-workers-static-assets-hosting.md), [30001](30001-independent-site-projects-with-pnpm.md), [30002](30002-per-site-releases-on-github.md)
- **Superseded by:** none

## Context

The main site is released by the automated release workflow in [ADR 30002](30002-per-site-releases-on-github.md) and hosted as one Cloudflare Worker with static assets, as [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) and [ADR 30201](30201-code-controlled-maintenance.md) describe. The organizer requires the `cf` CLI, Cloudflare's command-line tool, rather than Wrangler.

[ADR 30003](30003-cloudflare-pages-publishing.md) planned to publish separate main and maintenance sites to Cloudflare Pages Direct Upload projects. The move to Workers and to a single site replaces that plan. Publishing still needs automation and documented manual setup.

## Decision Drivers

- Publish only released versions, built and checked from the exact release tag.
- Keep Cloudflare credentials away from pull-request code and from jobs that run application build tooling.
- Fail visibly when setup is missing, rather than reporting success.
- Treat the repository as the source of truth for the Worker's configuration.

## Decision

- Record the manual GitHub and Cloudflare setup in the root [README](../../README.md). Creating the automation does not authorize a live deployment or changes to existing Cloudflare resources. The operator completes setup before enabling publishing.
- Publish the main site only after the release workflow creates a new `main-v` tag. The release job's output passes the tag to the reusable site workflow. Do not depend on a `release: published` workflow: GitHub suppresses those follow-up events for releases created with the built-in `GITHUB_TOKEN`.
- The site workflow checks out the exact tag and, without Cloudflare credentials, installs with the pinned pnpm version, frozen lockfile, and `.nvmrc`, then checks formatting, lints, type-checks, tests, builds, tests the built Worker bundle, and runs `cf deploy --prebuilt --dry-run`. It uploads `.cloudflare/output` as an artifact.
- Pull requests into `main` run the same checks and the release-output tests, without Cloudflare credentials, publishing, or preview deployments.
- A separate `publish` job in the protected GitHub environment `cloudflare-main` downloads the checked artifact and runs the pinned `cf deploy --prebuilt --force` with telemetry disabled (`CF_SEND_TELEMETRY=false`). It does not check out or run application build scripts with deployment credentials.
- The environment holds two secrets, an account-scoped API token with only **Account > Workers Scripts > Edit** and the account ID, and a `CLOUDFLARE_PUBLISH_ENABLED` variable. The job first checks that the variable is `true` and that both secrets are set; otherwise it fails with an explicit error.
- Use `--force` because, in a non-interactive run, `cf deploy` stops with "Aborting the upload operation because of conflicts" when the Worker was last changed from the dashboard with different settings or through the API. The repository is the source of truth, so publishing overrides those changes.
- Do not create Cloudflare resources ahead of time: the first `cf deploy` creates the Worker. The account needs a registered `workers.dev` subdomain first; without one, `cf deploy` stops with "You need to register a workers.dev subdomain before publishing to workers.dev".
- Attach the custom domain in the Cloudflare dashboard, not in the Worker configuration. In the `cf` 1.0.0 source, `cf deploy` calls the custom-domains API only when the configuration lists custom domains; this configuration lists none, so later deploys leave a dashboard-attached domain in place. This was checked in the source, not against a live account.

## Consequences

### Positive

- Only released, checked versions reach production, and the deployed files are the ones that passed the checks.
- Pull requests catch a Worker bundle or configuration that `cf` would reject, before anything is released.
- The token needs a single permission, with no Pages or DNS access.

### Negative

- Releases and deployments remain distinct: a release may exist even when publishing is blocked or fails. Retry the failed jobs in the same run rather than generating another version. Artifacts last seven days, and GitHub allows re-runs for 30 days.
- Worker settings edited in the dashboard are overwritten by the next publish; change them in `cloudflare.config.ts` instead. `--force` keeps existing secrets and the dashboard-attached custom domain.
- An operator must register the `workers.dev` subdomain, configure the environment and credentials, renew the token, and attach the custom domain.
- The Instagram secrets are set separately with `cf workers secrets update`, as [ADR 30100](30100-live-instagram-feed.md) describes.
- Switching maintenance mode needs a release and a successful publish ([ADR 30201](30201-code-controlled-maintenance.md)).

## Alternatives Considered

- Keep publishing to Pages Direct Upload projects with Wrangler ([ADR 30003](30003-cloudflare-pages-publishing.md)): replaced because hosting moved to Workers and the organizer requires `cf`.
- Deploy every push with Cloudflare's Git integration: rejected because it would publish changes that have not received a release.
- Trigger publishing on GitHub release events with a personal token: rejected because explicit job outputs work with the existing limited `GITHUB_TOKEN`.
- Rebuild in the credentialed publishing job: rejected because it would expose deployment credentials to a job that executes application build tooling, and would not deploy the already-checked artifact.
- Publish without `--force`: rejected because a dashboard or API change to the Worker would block every later publish.

## Related Decisions

- [ADR 20002](20002-cloudflare-workers-static-assets-hosting.md) records hosting on Workers Static Assets.
- [ADR 30001](30001-independent-site-projects-with-pnpm.md) records the site's pnpm project.
- [ADR 30002](30002-per-site-releases-on-github.md) records the releases that trigger publishing.
- [ADR 30003](30003-cloudflare-pages-publishing.md) recorded the earlier Pages publishing plan that this decision replaces.
- [ADR 30100](30100-live-instagram-feed.md) records the Instagram feed endpoint and its secrets.
- [ADR 30201](30201-code-controlled-maintenance.md) records the single site and the maintenance toggle.

## Revision History

| Version | Updated on | Updated by                  | Change                                                                               | Status   |
| ------- | ---------- | --------------------------- | ------------------------------------------------------------------------------------ | -------- |
| 1       | 2026-12-10 | Bruno Cebola (with Copilot) | Replace Pages publishing (ADR 30003) with prebuilt `cf` deploys of the single Worker | Proposed |
| 2       | 2026-12-10 | Bruno Cebola (with Copilot) | Update the Worker configuration path after moving the project to the repository root | Proposed |
