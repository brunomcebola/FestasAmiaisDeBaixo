# Festas de Amiais de Baixo

This repository contains the website implementation for the Festas de Amiais de Baixo in Portugal, along with project guidance, design references, and accepted architecture decisions.

The public pages are statically generated with Next.js and TypeScript and served as Cloudflare Workers Static Assets. The Home and History pages are currently available in Portuguese (`pt-PT`), and a maintenance page can replace them while the site is unavailable. The optional Instagram feed is served by a small Cloudflare Worker route and requires organizer-approved account access before it can serve live posts.

## Repository layout

The repository contains one statically generated Next.js site, with its application code in [src/](src/), on the `main` Git branch, as recorded in [ADR 30201](docs/decisions/30201-code-controlled-maintenance.md). The site is the repository's pnpm project, with its dependencies, Node.js version, configuration, quality checks, and deployment at the repository root, as recorded in [ADR 30001](docs/decisions/30001-independent-site-projects-with-pnpm.md).

- `src/app/(site)/`: the Home and History pages.
- `src/app/(maintenance)/manutencao/`: the maintenance page, with its own root layout. It shows the logo, the name, dedication, and dates of the current edition, and links to the official accounts. It uses the current edition's approved visual identity. Its copy is in `src/content/announcement.ts` and its styles in `src/app/maintenance.css`. A decorative `fireworks-js` animation loops behind the content, alternating longer calm stretches with brief lively flurries. Three points along the bottom edge share that rhythm but fire independently timed random volleys, with the centre bursts above the logo. A button at the bottom left plays, pauses and replays the track `public/marcha_de_amiais.wav`, which the browser loads only on click. While the music plays, the automated fireworks disappear at once and the show follows the song instead. `scripts/music-cues.mjs` cuts the track into calm, verse and chorus parts by how intense it sounds, and treats everything after the last calm part as the finale. Each part has its own density (from one rocket every second beat to several per beat, up to 15 at once), colours and burst size. Rockets build up ahead of a louder part, a silent beat and a big salvo open the big returns, quieter parts fade out, and the finale climbs to a closing salvo on the last beat. Pausing or finishing the track brings the automated show back unchanged. The cues come from `src/content/march-cues.json`; regenerate it after changing the track with `node scripts/music-cues.mjs && pnpm exec prettier --write src/content/march-cues.json`, which also prints the parts it found. The constants at the top of the script tune the plan. The fireworks have no pause control, and reduced motion hides them while the music still plays.
- [src/content/maintenance.ts](src/content/maintenance.ts): the maintenance toggle; see [Maintenance mode](#maintenance-mode).
- [worker/index.ts](worker/index.ts): the Worker entry. It serves `GET /api/instagram` and passes every other request to the static assets.
- [cloudflare.config.ts](cloudflare.config.ts): the Worker configuration, including its name, `festas-amiais-de-baixo`, and the rule that only `/api/*` requests run Worker code.
- [public/](public/): images and other public files.

Install [pnpm](https://pnpm.io/installation), then run the site's commands from the repository root (`pnpm install`). The site pins its pnpm version in the `packageManager` field of `package.json`, and pnpm switches to that version automatically. Keep pnpm's global virtual store disabled, which is the default: Next.js cannot build the site with it.

| Task              | Command, run in the repository root                                                                                              |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Install           | `pnpm install`                                                                                                                   |
| Local development | `pnpm run dev`: the Next.js development server on port 3000. It does not run the Worker or apply `_redirects`.                   |
| Build             | `pnpm run build`: `next build` writes the static site to `out/`, then `vite build` writes the Worker to `.cloudflare/output/v1/` |
| Preview           | `pnpm run preview`: runs the built Worker locally in workerd, with the `_redirects` rules applied                                |
| Deploy            | `pnpm run deploy`: `cf deploy --prebuilt`. Publishing normally runs in GitHub Actions; see [Cloudflare setup](#cloudflare-setup) |

The `lint`, `typecheck` (which also checks `worker/`), `test`, `test:watch`, `format`, and `format:check` scripts are in [package.json](package.json). The README, [glossary](GLOSSARY.md), [agent guidance](AGENTS.md), and documentation in [docs/](docs/) are format-checked from the repository root with `pnpm dlx prettier@3.10.1 --check README.md GLOSSARY.md AGENTS.md docs`. Building or previewing the site does not deploy it.

The Instagram feed section is enabled at build time with `NEXT_PUBLIC_INSTAGRAM_FEED_ENABLED` and `NEXT_PUBLIC_INSTAGRAM_PROFILE_URL`; see [.env.template](.env.template). The Worker's Instagram secrets are not available locally, so in `pnpm run preview` `/api/instagram` answers HTTP 503 with `{"error":"feed_not_configured"}`.

Only requests matching `/api/*` run Worker code. Pages and media are static asset requests, which are free and unlimited. On the Workers Free plan, Worker requests are limited to 100,000 per day for the account; past that, `/api/*` requests get HTTP 429 while the pages keep working. On the Free plan, a static asset file can be at most 25 MiB and one version can hold at most 20,000 files. Static assets do not answer HTTP range requests, which Safari needs for video. These choices are recorded in [ADR 20002](docs/decisions/20002-cloudflare-workers-static-assets-hosting.md).

## Maintenance mode

The maintenance page at `/manutencao/` can replace the Home and History pages. It is switched in code, as recorded in [ADR 30201](docs/decisions/30201-code-controlled-maintenance.md):

1. In a branch, set `MAINTENANCE_ENABLED` in [src/content/maintenance.ts](src/content/maintenance.ts) to `true` to enable maintenance, or `false` to disable it.
2. Open a pull request into `main` with a title that leads to a release, such as `[fix] Enable the maintenance page` or `[fix] Disable the maintenance page`. Titles of type `[chore]`, `[ci]`, `[test]`, or `[style]`, or with the `*` release modifier, do not release: the change would reach `main` without being published. See [GitHub automation](#github-automation).
3. Merge it. The release workflow creates a `main-vX.Y.Z` release and publishes it. The switch takes effect when the publishing job succeeds.

|                    | Maintenance enabled                                   | Maintenance disabled                   |
| ------------------ | ----------------------------------------------------- | -------------------------------------- |
| `/`                | The maintenance page (HTTP 200)                       | The Home page                          |
| `/historia/`       | A temporary redirect (HTTP 302) to `/`                | The History page                       |
| `/manutencao/`     | A temporary redirect (HTTP 302) to `/`                | A temporary redirect (HTTP 302) to `/` |
| Unknown page paths | A temporary redirect (HTTP 302) to `/`                | HTTP 404                               |
| Sitemap            | `/` only; the maintenance page's canonical URL is `/` | `/` and `/historia/`                   |

The build generates these rules as a static `_redirects` file, from the route handler `src/app/%5Fredirects/route.ts`. Cloudflare's static asset routing applies them, so maintenance costs no Worker requests. `_redirects` cannot return HTTP 503, so the maintenance page is served with HTTP 200.

While maintenance is enabled, `/` internally serves `/manutencao/`, and a final catch-all redirects other page URLs to `/`. Earlier pass-through rules preserve the existing public files and asset folders, Next.js scripts, styles and fonts, `robots.txt`, `sitemap.xml`, and `/api/*`. When adding a new top-level public file or asset folder, add it to `PASSTHROUGH_PATHS` in [src/content/maintenance.ts](src/content/maintenance.ts) so the catch-all does not redirect it.

`pnpm run dev` does not apply `_redirects`. To check the behavior locally, run `pnpm run build && pnpm run preview` from the repository root.

The first published version has maintenance enabled.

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

The organizer has approved every media file committed to the repository for publication: the photographs, the posters, the image extracted from the supplied design, the 2027 Festas poster in [docs/design/](docs/design/) and the portraits and logos on it, and the logo. From now on, committing a media file to the repository records its approval under [ADR 10100](docs/decisions/10100-verified-public-information-and-media.md), so commit only media the organizer has approved. Approval to publish an image does not confirm what it shows: dates and artists printed on any poster, including the current edition's, do not establish the confirmed programme. Keep images in the site build; videos need a separate hosting decision first ([ADR 30201](docs/decisions/30201-code-controlled-maintenance.md)). Add future ribbon photographs through the curated media content with Portuguese descriptions; simply adding a file does not show it in the page.

## GitHub automation

Commit and pull request titles use the `[type] Subject` format, for example `[feat] Add the programme page`. The types, the optional release and changelog modifiers after the type (such as `[fix!]`), and which of them lead to a release are defined in [.releaserc.mjs](.releaserc.mjs).

- The [release workflow](.github/workflows/release.yml) runs after a push to `main` that changes site code, public assets, Worker code, or project configuration, and can also be started by hand from the Actions tab. It releases the site with [semantic-release](https://semantic-release.gitbook.io/) and the settings in [.releaserc.mjs](.releaserc.mjs). A release requires a site-project change and a commit type that leads to a release. Each release adds an entry to `CHANGELOG.md`, commits it as `[chore] Release main-v1.2.0`, tags that commit `main-v1.2.0`, and publishes a GitHub release with the same name. The workflow then publishes that tag to Cloudflare. The release tools are installed with pinned versions. These choices are recorded in [ADR 30002](docs/decisions/30002-per-site-releases-on-github.md).
- The [pull request title workflow](.github/workflows/pull-request-title.yml) fails a pull request into `main` whose title does not follow the commit format. With the repository's current squash-merge setting, a squash-merged pull request with a single commit keeps that commit's title instead of the checked title; choose **Default to pull request title** in the repository settings to always use the pull request title.
- The workflow pushes with the built-in `GITHUB_TOKEN`; if `main` is later protected by rules that block direct pushes, the release workflow must be allowed to bypass them.
- The [checks workflow](.github/workflows/checks.yml) runs on pull requests into `main`: the release-output tests and the site workflow. Pull requests never publish or receive Cloudflare credentials.
- The [site workflow](.github/workflows/site.yml) installs the site with its pinned pnpm version, frozen lockfile, and `.nvmrc`, then checks formatting, lints, type-checks, tests, builds, tests the built Worker bundle with `node --test .github/tests/worker.test.mjs`, and runs `cf deploy --prebuilt --dry-run`, which checks the deployment without credentials. It uploads `.cloudflare/output` as an artifact. For a new release, it checks out that exact tag, and a separate `publish` job in the protected `cloudflare-main` environment checks that publishing is enabled and the secrets are set, then deploys the checked artifact with the pinned `cf deploy --prebuilt --force` and `CF_SEND_TELEMETRY=false`. A failed check blocks publishing.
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
2. Optionally add a **required reviewer** if every publication, including each maintenance switch, should wait for a person's approval.
3. Add the following **environment secrets**, not public variables:

   | Secret                  | Value                                |
   | ----------------------- | ------------------------------------ |
   | `CLOUDFLARE_API_TOKEN`  | The limited Workers token            |
   | `CLOUDFLARE_ACCOUNT_ID` | The account that will own the Worker |

4. Add the **environment variable** `CLOUDFLARE_PUBLISH_ENABLED` with the value `false` until setup is complete, then `true`.

Missing settings or a disabled publishing flag fail the publishing job with an explicit error; they do not report a successful deployment. Build jobs do not use this environment or its credentials. The `cloudflare-maintenance` environment and the `CLOUDFLARE_PAGES_PROJECT_NAME` variable from the earlier Pages setup are no longer used; delete them if they exist.

### 4. Enable and verify the first publication

Set `CLOUDFLARE_PUBLISH_ENABLED=true`. Merge a release-worthy change into `main`, or run **Actions > Release > Run workflow** on `main` if unreleased changes already exist. Starting Release by hand does not force a new version when nothing qualifies. The first published version has maintenance enabled.

The run should show a new `main-v` tag, successful site checks, an artifact upload, and the `publish` job. Approve it if a reviewer is configured. After the first deploy, the site is also available at `https://festas-amiais-de-baixo.<subdomain>.workers.dev`, where `<subdomain>` is the account's `workers.dev` subdomain. Check the release there before attaching the custom domain:

- With maintenance enabled, `/` shows the maintenance page. `/historia/`, `/manutencao/`, and unknown page paths such as `/ttt/` redirect to `/`. Images, scripts, styles, and fonts still load.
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

To undo a published change, merge a pull request that reverts it, or that flips the maintenance toggle, with a release-worthy title; a `[revert]` title releases a patch. If a fix cannot wait for a new release, re-running the build and publishing jobs of an earlier Release run redeploys that run's older tag, within GitHub's 30-day limit. The next release publishes `main` again.
