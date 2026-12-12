# Festas de Amiais de Baixo

This repository contains the website implementation for the Festas de Amiais de Baixo in Portugal, along with project guidance, design references, and accepted architecture decisions.

The public pages are statically generated with Next.js and TypeScript and served as Cloudflare Workers Static Assets. The site currently has one Portuguese (`pt-PT`) page, the Home page at `/`. The optional Instagram feed is served by a small Cloudflare Worker route and requires organizer-approved account access before it can serve live posts.

## Repository layout

The repository contains one statically generated Next.js site, with its application code in [src/](src/), on the `main` Git branch, as recorded in [ADR 30202](docs/decisions/30202-no-maintenance-mode.md). The site is the repository's pnpm project, with its dependencies, Node.js version, configuration, quality checks, and deployment at the repository root, as recorded in [ADR 30001](docs/decisions/30001-independent-site-projects-with-pnpm.md).

- `src/app/`: the Home page at `/`, with the site's root layout. It shows the logo, the name, dedication, and dates of the current edition, and links to the official accounts. It uses the current edition's approved visual identity. Its copy is in `src/content/announcement.ts` and its styles in `src/app/site.css`. A silent `fireworks-js` background show runs with calm and lively cadences, with fine trails and fuller blooms that fade into gently falling embers. Its warm colors are joined by teal, purple, and green. Clicking empty background adds an immediate burst at that position, but clicking the logo, text, or links does not. Reduced motion disables all fireworks.
- [src/app/not-found.tsx](src/app/not-found.tsx): sends any address without a page or file to `/`. It is exported as `404.html`, which Cloudflare serves with HTTP 404 and an immediate HTML refresh to `/`, so it works without JavaScript and in `pnpm run dev`.
- [tmp/old-site/](tmp/old-site/): the earlier Home and History pages in the outdated warm-colour design, and the removed maintenance toggle, kept for reference only. They mirror their former paths under `src/`, are not built, tested, type-checked, or linted, and are not part of the site.
- [worker/index.ts](worker/index.ts): the Worker entry. It serves `GET /api/instagram` and passes every other request to the static assets.
- [cloudflare.config.ts](cloudflare.config.ts): the Worker configuration, including its name, `festas-amiais-de-baixo`, and the rule that only `/api/*` requests run Worker code.
- [public/](public/): images and other public files.

Install [pnpm](https://pnpm.io/installation), then run the site's commands from the repository root (`pnpm install`). The site pins its pnpm version in the `packageManager` field of `package.json`, and pnpm switches to that version automatically. Keep pnpm's global virtual store disabled, which is the default: Next.js cannot build the site with it.

| Task              | Command, run in the repository root                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Install           | `pnpm install`                                                                                                                   |
| Local development | `pnpm run dev`: the Next.js development server on port 3000. It does not run the Worker.                                         |
| Build             | `pnpm run build`: `next build` writes the static site to `out/`, then `vite build` writes the Worker to `.cloudflare/output/v1/` |
| Preview           | `pnpm run preview`: runs the built Worker locally in workerd                                                                     |
| Deploy            | `pnpm run deploy`: `cf deploy --prebuilt`. Publishing normally runs in GitHub Actions; see [Cloudflare setup](#cloudflare-setup) |

The `lint`, `typecheck` (which also checks `worker/`), `test`, `test:watch`, `format`, and `format:check` scripts are in [package.json](package.json). The README, [glossary](GLOSSARY.md), [agent guidance](AGENTS.md), and documentation in [docs/](docs/) are format-checked from the repository root with `pnpm dlx prettier@3.10.1 --check README.md GLOSSARY.md AGENTS.md docs`. Building or previewing the site does not deploy it.

Linting uses ESLint 10.16.0 with the existing Next.js presets. [pnpm-workspace.yaml](pnpm-workspace.yaml) pins the security fixes for `cross-spawn` and `typescript-eslint`, plus three exact-version ESLint peer overrides for the React, import, and accessibility plugins. Those plugins do not yet declare ESLint 10 support: Next's preset already adapts the legacy React and import rule APIs, and [eslint.config.test.mjs](eslint.config.test.mjs) verifies the enabled checks still report invalid code. The overrides are specific to this tested setup, not a claim that every rule in those plugins supports ESLint 10. Remove them when upstream peer ranges support ESLint 10; until then, rerun the lint compatibility tests when changing the lint dependencies or presets. `pnpm audit` checks known vulnerabilities, and `pnpm audit deprecations` checks registry deprecation notices; neither is silenced by these overrides.

The Home page does not show an Instagram feed section yet. The earlier section in [tmp/old-site/](tmp/old-site/) was enabled at build time with `NEXT_PUBLIC_INSTAGRAM_FEED_ENABLED` and `NEXT_PUBLIC_INSTAGRAM_PROFILE_URL` (see [.env.template](.env.template)); these variables have no effect on the current site. The Worker's Instagram secrets are not available locally, so in `pnpm run preview` `/api/instagram` answers HTTP 503 with `{"error":"feed_not_configured"}`.

Only requests matching `/api/*` run Worker code. Pages and media are static asset requests, which are free and unlimited. On the Workers Free plan, Worker requests are limited to 100,000 per day for the account; past that, `/api/*` requests get HTTP 429 while the pages keep working. On the Free plan, a static asset file can be at most 25 MiB and one version can hold at most 20,000 files. Static assets do not answer HTTP range requests, which Safari needs for video. These choices are recorded in [ADR 20002](docs/decisions/20002-cloudflare-workers-static-assets-hosting.md).

## Documentation

- [Documentation guide](docs/README.md): document ownership and source-of-truth boundaries.
- [Glossary](GLOSSARY.md): the shared vocabulary for the celebration, programme, content statuses, and channels.
- [Product design brief](docs/design/product-design-brief.md): website scope, visitor needs, accessibility and language requirements, search discovery and sharing, Instagram feed requirements, design exploration, poster references, and open content questions.
- [2027 Festas poster record](docs/design/2027-festas-poster.md): what the current edition's poster states, its palette and type, and the open questions for the organizer.
- [Architecture decision records](docs/decisions/README.md): durable technical choices and accepted decisions.
- [Agent guidance](AGENTS.md): project-specific instructions for coding agents.

Before product, UX, content, design, or frontend work, read the [product design brief](docs/design/product-design-brief.md) and the [glossary](GLOSSARY.md). Use the [documentation guide](docs/README.md) to decide where new information belongs.

## Source material

- [Design files](docs/design/), including the current edition's [2027 Festas poster](docs/design/2027_festas.png)
- [Original posters](public/posters/): the poster archive and the Feira Multissectorial posters
- [Original photographs](public/photos/)
- [Optimized preview imagery](public/media/)

Event details appearing in drafts or Source material, including posters, are not Confirmed until the organizer verifies them. Show `A confirmar` for missing information rather than inferring facts, as the [documentation guide](docs/README.md#source-of-truth-boundaries) describes.

The organizer has approved every media file committed to the repository for publication: the photographs, the posters, the image extracted from the supplied design, the 2027 Festas poster in [docs/design/](docs/design/) and the portraits and logos on it, and the logo. From now on, committing a media file to the repository records its approval under [ADR 10100](docs/decisions/10100-verified-public-information-and-media.md), so commit only media the organizer has approved. Approval to publish an image does not confirm what it shows: dates and artists printed on any poster, including the current edition's, do not establish the confirmed programme. Keep images in the site build; videos need a separate hosting decision first ([ADR 30202](docs/decisions/30202-no-maintenance-mode.md)). Simply adding a file to `public/` does not show it in the page.

## GitHub automation

Commit and pull request titles use the `[type] Subject` format, for example `[feat] Add the programme page`. The types, the optional release and changelog modifiers after the type (such as `[fix!]`), and which of them lead to a release are defined in [.releaserc.mjs](.releaserc.mjs).

The main jobs live in reusable workflow files, `.github/workflows/job-*.yml` (GitHub only loads workflows stored directly in `.github/workflows/`). Two workflows call them; jobs without a `needs` dependency run in parallel.

Every workflow starts with `permissions: {}`. Each job explicitly grants only the GitHub token permissions it needs, and caller jobs grant the same permissions as their reusable jobs. Only publishing a release and updating `latest` need `contents: write`; release feedback stays in Actions, without issue or pull request comments, labels, or failure issues.

Both caller workflows group concurrent runs by `${{ github.workflow }}-${{ github.ref }}`. MR checks cancel outdated runs for the same pull request or manually selected branch. Release runs never cancel an active release: one run executes at a time, with one pending run retained and replaced by newer arrivals.

- The [MR sanity checks workflow](.github/workflows/mr-sanity-checks.yml) runs on pull requests into `main` and runs title and security checks in parallel. It can also be started by hand to build and test the selected branch; manual runs skip the pull-request-only title, description, and change-detection jobs. Pull requests never publish or receive Cloudflare credentials.
  - [verify-title](.github/workflows/job-verify-title.yml) and [verify-description](.github/workflows/job-verify-description.yml) fail a pull request whose title does not follow the commit format or whose description contains anything other than non-empty list items starting with `- `. An empty description is allowed. With the repository's current squash-merge setting, a squash-merged pull request with a single commit keeps that commit's title instead of the checked title; choose **Default to pull request title** in the repository settings to always use the pull request title.
  - [detect-secrets](.github/workflows/job-detect-secrets.yml) scans the Git history with gitleaks, and [detect-vulnerabilities](.github/workflows/job-detect-vulnerabilities.yml) scans dependencies with OSV-Scanner.
  - [site-changes](.github/workflows/job-site-changes.yml) checks the full pull-request diff for site code, public assets, Worker code, dependencies, and site configuration. Build and test run in parallel after this job only when it succeeds and those files change; CI-only and documentation-only pull requests skip them. If site checks are required by branch protection, also require `site-changes` so a failed detector cannot bypass validation.
  - [test-site](.github/workflows/job-test-site.yml) installs the site with its pinned pnpm version, frozen lockfile, and `.nvmrc`, then checks formatting, lints, type-checks, and tests.
  - [build-site](.github/workflows/job-build-site.yml) installs the site the same way, builds it, and runs `cf deploy --prebuilt --dry-run`, which checks the deployment without credentials.
- The [release workflow](.github/workflows/release.yml) runs after a push to `main`, and can also be started by hand from the Actions tab.
  - [publish-release](.github/workflows/job-publish-release.yml) releases the site with [semantic-release](https://semantic-release.gitbook.io/) and the settings in [.releaserc.mjs](.releaserc.mjs), using pinned tool versions. A release requires a commit type that leads to a release. Each release adds an entry to `CHANGELOG.md`, commits it as `[chore] Release v1.2.0`, tags that commit `v1.2.0`, and publishes a GitHub release. The job outputs the new tag, or nothing when no release was made. These choices are recorded in [ADR 30002](docs/decisions/30002-per-site-releases-on-github.md).
  - [site-changes](.github/workflows/job-site-changes.yml) runs in parallel with publish-release. On pushes, it checks the full range of pushed commits for site files; documentation-only and CI-only pushes skip the site build and publication. Manual runs always allow site checks so an unreleased change can still be published. Both build-site and publish-site require the detector to succeed and report `changed: true`. Release creation and `latest` updates are not gated by site changes.
  - After a release, [update-latest-tag](.github/workflows/job-update-latest-tag.yml) and [build-site](.github/workflows/job-build-site.yml) can run in parallel when site changes allow the build. update-latest-tag force-moves the `latest` Git tag to the new release. build-site checks out the exact release tag, builds and checks it, and uploads `.cloudflare/output` as the `worker-main` artifact.
  - [publish-site](.github/workflows/job-publish-site.yml) runs after build-site in the protected `cloudflare-main` environment. It checks that publishing is enabled and the secrets are set, then deploys the checked artifact with the pinned `cf deploy --prebuilt --force` and `CF_SEND_TELEMETRY=false`. A failed or skipped build blocks publishing.
- The release jobs push with the built-in `GITHUB_TOKEN`; if `main` or tags are later protected by rules that block direct pushes, the release workflow must be allowed to bypass them.
- Publishing is connected directly to the release job's output, not to a `release: published` event: releases created with `GITHUB_TOKEN` do not trigger ordinary follow-up workflows. No personal GitHub token is needed. These publishing choices are recorded in [ADR 30004](docs/decisions/30004-cloudflare-workers-publishing.md).

## Cloudflare setup

These are manual setup steps for the repository owner. Adding the workflows does not create Cloudflare resources, configure credentials, change DNS, or deploy the site. The site runs as one Worker, `festas-amiais-de-baixo`, which the first publish creates.

### 1. Prepare the repository and the account

The site project, including its manifest and lockfile, must be committed at the repository root before GitHub can build it. Merge the automation into `main` while publishing is still disabled (step 3). Do not treat an automated build or GitHub release as approval of new content; media approval follows [Source material](#source-material).

Use the Cloudflare account that will own the site, on the Free plan. The account needs a `workers.dev` subdomain before the first deploy; without one, `cf deploy` stops with "You need to register a workers.dev subdomain before publishing to workers.dev". To register it, open **Workers & Pages** once in the Cloudflare dashboard, or go to its **workers.dev subdomain** setting.

### 2. Create a limited Cloudflare API token

In Cloudflare, open **Manage Account > Account API Tokens** (or your profile's **API Tokens**) and create a custom token:

- Permission: **Account > Workers Scripts > Edit**. No Pages or DNS permission is needed.
- Account resources: only the account that will own the site.
- Set an appropriate expiry and arrange renewal; an expired token makes publishing fail.

Copy the token into GitHub's secret form in the next step. Find the **Account ID** as described in Cloudflare's [account and zone ID guide](https://developers.cloudflare.com/fundamentals/account/find-account-and-zone-ids/); it is not a zone ID. Never put token values in source, workflow files, issues, or chat. A Global API Key is not required.

### 3. Configure the GitHub environment

In this repository, open **Settings > Environments** and create `cloudflare-main`:

1. Under **Deployment branches and tags**, select only the branch `main`. The workflow runs on `main`; checking out a release tag does not change that environment rule.
2. Optionally add a **required reviewer** if every publication should wait for a person's approval.
3. Add the following **environment secrets**, not public variables:

   | Secret                  | Value                                |
   | ----------------------- | ------------------------------------ |
   | `CLOUDFLARE_API_TOKEN`  | The limited Workers token            |
   | `CLOUDFLARE_ACCOUNT_ID` | The account that will own the Worker |

4. Add the **environment variable** `CLOUDFLARE_PUBLISH_ENABLED` with the value `false` until setup is complete, then `true`.

Missing settings or a disabled publishing flag fail the publishing job with an explicit error; they do not report a successful deployment. Build jobs do not use this environment or its credentials. The `cloudflare-maintenance` environment and the `CLOUDFLARE_PAGES_PROJECT_NAME` variable from the earlier Pages setup are no longer used; delete them if they exist.

### 4. Enable and verify the first publication

Set `CLOUDFLARE_PUBLISH_ENABLED=true`. Merge a release-worthy change into `main`, or run **Actions > Release > Run workflow** on `main` if unreleased changes already exist. Starting Release by hand does not force a new version when nothing qualifies.

The run should show a new `main-v` tag, successful site checks, an artifact upload, and the `publish` job. Approve it if a reviewer is configured. After the first deploy, the site is also available at `https://festas-amiais-de-baixo.<subdomain>.workers.dev`, where `<subdomain>` is the account's `workers.dev` subdomain. Check the release there before attaching the custom domain:

- `/` shows the Home page, and unknown page paths such as `/ttt/` and `/historia/` send the browser to `/`. Images, scripts, styles, and fonts load.
- `/api/instagram` returns JSON (live posts when configured, or the documented 503), not an HTML page.

The publishing job uses `--force` because `cf deploy` otherwise stops with "Aborting the upload operation because of conflicts" when the Worker was last changed from the dashboard or through the API. The repository is the source of truth: Worker settings edited in the dashboard are overwritten by the next publish, so change them in [cloudflare.config.ts](cloudflare.config.ts) instead. `--force` keeps the Worker's secrets and its custom domain.

If checks, setup, or publishing fail after the release exists, fix the cause and **re-run the failed job in the same run**. Re-running a job also re-runs its dependents. Leave the successful release step alone: a new release run with no qualifying changes produces no new tag. Artifacts last seven days; after that, re-run the build job and its dependent publishing job to recreate the artifact from the same tag. GitHub allows these retries for 30 days. Before retrying an older run, check that it will not replace a newer production release. A code fix needs a new release, not a retry of the old tag.

### 5. Attach the custom domain

After the first deploy, open **Workers & Pages > festas-amiais-de-baixo > Settings > Domains & Routes > Add > Custom domain** and enter `festasamiaisdebaixo.pt`. Workers custom domains require the domain to use Cloudflare-managed nameservers. The dashboard cannot add a custom domain on a hostname that already has a CNAME record, such as one left by an old Pages custom domain; remove that record first.

The custom domain is attached only in the dashboard. In the `cf` 1.0.0 source, `cf deploy` calls the custom-domains API only when the configuration lists custom domains, and [cloudflare.config.ts](cloudflare.config.ts) lists none, so later deploys leave the domain in place. This was checked in the source, not against a live account.

### 6. Configure the optional Instagram feed

The Worker reads `INSTAGRAM_USER_ID` (the organizer-authorized professional account's numeric ID) and `INSTAGRAM_ACCESS_TOKEN` as secrets. Set them after the first deploy, from the repository root:

```sh
pnpm exec cf auth login
pnpm exec cf workers secrets update INSTAGRAM_USER_ID --worker festas-amiais-de-baixo --type secret_text
pnpm exec cf workers secrets update INSTAGRAM_ACCESS_TOKEN --worker festas-amiais-de-baixo --type secret_text
```

Each command prompts for the value, or reads it from standard input. Never pass a value with `--text`, which would leave the token in your shell history. Secrets persist across deploys. Keep these values in Cloudflare, not GitHub Actions or `NEXT_PUBLIC_*` variables, and follow [ADR 30100](docs/decisions/30100-live-instagram-feed.md) for authorization and renewal. Without them, `/api/instagram` returns HTTP 503 with `feed_not_configured`, and the page keeps its Instagram profile link; the static site remains usable.

### 7. Roll back

To undo a published change, merge a pull request that reverts it with a release-worthy title; a `[revert]` title releases a patch. If a fix cannot wait for a new release, re-running the build and publishing jobs of an earlier Release run redeploys that run's older tag, within GitHub's 30-day limit. The next release publishes `main` again.
