# Festas de Amiais de Baixo

This repository contains the website implementation for the Festas de Amiais de Baixo in Portugal, along with project guidance, design references, and accepted architecture decisions.

The public pages are statically generated with Next.js and TypeScript for Cloudflare Pages. The Home and History pages are currently available in Portuguese (`pt-PT`). The optional Instagram feed uses a Cloudflare Pages Function and requires organizer-approved account access before it can serve live posts.

## Repository layout

The repository contains two independent statically generated Next.js sites and a reserved folder for a future admin application. They live on the `main` Git branch, as recorded in [ADR 0006](docs/decisions/0006-main-maintenance-admin-folders.md). Each site is its own pnpm project, with its own dependencies, Node.js version, configuration, quality checks, and deployment, as recorded in [ADR 0007](docs/decisions/0007-independent-site-projects-with-pnpm.md).

- [Main site](src/main/): the Home and History pages, public assets, and the Instagram feed Pages Function in [src/main/functions](src/main/functions/).
- [Maintenance site](src/maintenance/): a standalone Portuguese page with its own styling, public assets, and static build output, published instead of the main site when needed. It shows the logo, the name, dedication, and dates of the current edition, links to the official accounts, and the notice "Página em Manutenção. Tentaremos ser breves." It uses the current edition's approved visual identity, and any unknown path shows the same notice.
- [Admin](src/admin/): reserved for a future management interface; no admin application exists yet.

Neither site imports the other. Which public site visitors see is chosen in the hosting configuration, not by branch.

Install [pnpm](https://pnpm.io/installation), then run each site's commands from its folder (for example `cd src/main && pnpm install`). Each site pins its pnpm version in the `packageManager` field of its `package.json`, and pnpm switches to that version automatically. pnpm keeps one package store per machine, so a package version used by both sites is downloaded and stored once and each site's `node_modules` links to it. Keep pnpm's global virtual store disabled, which is the default: Next.js cannot build the sites with it.

| Task              | Main site (`src/main/`)            | Maintenance site (`src/maintenance/`)     |
| ----------------- | ---------------------------------- | ----------------------------------------- |
| Install           | `pnpm install`                     | `pnpm install`                            |
| Local development | `pnpm run dev` (port 3000)         | `pnpm run dev` (port 3001)                |
| Static build      | `pnpm run build` to `src/main/out` | `pnpm run build` to `src/maintenance/out` |

Each site's `lint`, `typecheck`, `test`, `test:watch`, `format`, and `format:check` scripts cover only that site; see the [main site](src/main/package.json) and [maintenance site](src/maintenance/package.json) package configuration. Files that belong to no site, currently this README, the [glossary](GLOSSARY.md), the [agent guidance](AGENTS.md), the documentation in [docs/](docs/), and [the admin README](src/admin/README.md), are format-checked from the repository root with `pnpm dlx prettier@3.10.1 --check README.md GLOSSARY.md AGENTS.md docs src/admin/README.md`. Building or previewing either site does not deploy it.

Each site is deployed by its own Cloudflare Pages project. Cloudflare Pages looks for Functions at the root of a Pages project, so a Pages project for the main site uses `src/main/` as its root directory. Local values for the Function go in an untracked `src/main/.dev.vars` file based on [src/main/.dev.vars.example](src/main/.dev.vars.example).

| Pages build setting         | Main site        | Maintenance site    |
| --------------------------- | ---------------- | ------------------- |
| Build system version        | 3                | 3                   |
| Root directory              | `src/main`       | `src/maintenance`   |
| Build command               | `pnpm run build` | `pnpm run build`    |
| Build output directory      | `out`            | `out`               |
| Build watch paths (include) | `src/main/*`     | `src/maintenance/*` |

Pages takes the Node.js version from the site's `.nvmrc`, and its preinstalled pnpm switches to the version pinned in the site's `package.json`. If a Pages project sets a `NODE_VERSION` variable, remove it so that `.nvmrc` decides the Node.js version. With these watch paths, a push rebuilds only the sites whose folders it changes; changes outside both site folders rebuild neither.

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
- [Original posters](src/main/public/posters/): the poster archive and the Feira Multissectorial posters
- [Original photographs](src/main/public/photos/)
- [Optimized preview imagery](src/main/public/media/)

Event details appearing in drafts or Source material, including posters, are not Confirmed until the organizer verifies them. Show `A confirmar` for missing information rather than inferring facts, as the [documentation guide](docs/README.md#source-of-truth-boundaries) describes.

The photographs, posters, and image extracted from the supplied design are **Preview-only**. They may be present in a production build, but must not be deployed until usage permissions, provenance, and any required credits are confirmed. The 2027 Festas poster in [docs/design/](docs/design/) is Preview-only too. Dates and artists printed on any poster, including the current edition's, do not establish the confirmed programme. Add future ribbon photographs through the curated media content with Portuguese descriptions; simply uploading a file does not publish it in the page.

## GitHub automation

- No GitHub workflows exist yet. Each site's releases, with their own version numbers, Git tags, and changelog, and the pull request title checks will be added together with the workflows, as recorded in [ADR 0007](docs/decisions/0007-independent-site-projects-with-pnpm.md).
