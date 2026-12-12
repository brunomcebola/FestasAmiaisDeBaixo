# Old site

A snapshot of the previous Festas de Amiais de Baixo site, with the home page (`/`) and the history page (`/historia/`), kept so it can be viewed locally.

This folder is a standalone Next.js project. It has its own dependencies, lockfile and public assets, and does not use anything from the repository root.

## Run it

Requires Node.js 26.13.0 (see the root [`.nvmrc`](../../.nvmrc)) and pnpm 12.26.0.

```bash
cd tmp/old-site
pnpm install
pnpm dev
```

Then open <http://localhost:3000>. The dev server also accepts requests through `festasamiaisdebaixo.vm:3000` (see `allowedDevOrigins` in [`next.config.mjs`](next.config.mjs)).

> [!NOTE]
> `next dev` writes the Next.js block in [`AGENTS.md`](AGENTS.md) and updates [`next-env.d.ts`](next-env.d.ts). Both are committed so running the site leaves the tree clean.

## Limitations

- Only the dev server is set up. Maintenance redirects from `src/app/%5Fredirects` are applied by Cloudflare, not by `next dev`, so the full site is always shown.
- The Instagram feed is off by default. Even with `NEXT_PUBLIC_INSTAGRAM_FEED_ENABLED=true`, it needs the `/api/instagram` Worker endpoint, which this project does not include.
- Fonts come from Google Fonts, so the first run needs network access.
- The `*.test.ts(x)` files are kept for reference; no test runner is installed here.
