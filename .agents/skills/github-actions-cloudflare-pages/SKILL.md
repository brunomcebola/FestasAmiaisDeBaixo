---
name: github-actions-cloudflare-pages
description: "Use when planning, creating, reviewing, or troubleshooting GitHub Actions CI/CD workflows for pull request (PR/MR) checks, Next.js static builds, Cloudflare Pages deployments, or Pages Functions in this repository."
---

# GitHub Actions and Cloudflare Pages

Use this project-specific workflow for GitHub Actions sanity checks and Cloudflare Pages CI/CD. Inspect the repository and current official documentation before choosing commands, triggers, action versions, or deployment settings.

## Sources of truth

- Follow the repository guidance in [AGENTS.md](../../../AGENTS.md).
- Follow accepted architecture decisions:
  - [ADR 20000: Next.js and TypeScript](../../../docs/decisions/20000-nextjs-and-typescript.md)
  - [ADR 20001: Cloudflare Pages hosting and deployment](../../../docs/decisions/20001-cloudflare-pages-hosting.md)
  - [ADR 30100: Instagram feed integration](../../../docs/decisions/30100-live-instagram-feed.md)
- Keep the site statically generated and deployed to Cloudflare Pages. ADR 30100 adds one narrowly scoped Pages Function; it does not authorize moving the site to Workers or request-time Next.js rendering.
- The accepted Pages decision takes precedence over general Cloudflare guidance recommending Workers for new projects. Use the existing Cloudflare skill for product guidance, then verify the Pages-specific deployment path against current official documentation.
- Do not assume a build command, package manager, Node version, Pages project name, production branch, output directory, or secret exists. Discover it from repository files or ask the user.

## Procedure

### 1. Inspect the current project

Before editing workflows, inspect:

- Repository instructions and accepted ADRs.
- Existing workflows, package manifests, lockfiles, runtime-version files, build configuration, and test/lint/type-check scripts.
- The static export output and how the Pages Function source is included in a deployment.
- Existing Cloudflare Pages Git integration or other deployment automation, to avoid duplicate builds or deployments.
- The repository's production branch and environment protections when available. If unavailable, ask rather than infer.

Use the package manager and scripts established by the repository. Do not add dependencies or invent placeholder checks to make a workflow appear complete.

### 2. Separate validation from deployment

- Run pull-request checks without Cloudflare credentials. Use the real project commands for installation, formatting, linting, type checking, tests, and production build, where configured.
- Keep deployment in a distinct job or workflow that runs only for a trusted, confirmed deployment event after required checks pass.
- Confirm whether pull requests should receive Pages preview deployments. Do not enable previews or production deployment triggers without a clear requirement.
- Preserve a single deployment owner. If Pages Git integration already deploys the same branch, coordinate or disable one path only with the user's approval.

### 3. Apply workflow security and reliability practices

- Set the minimum `GITHUB_TOKEN` permissions required, at the narrowest applicable scope.
- Store Cloudflare credentials in GitHub secrets or a protected environment, never in workflow source, logs, build output, or artifacts. Expose them only to the trusted deployment job.
- Scope the Cloudflare token to the Pages deployment permissions required by the current official guide. Use the current documented secret and variable names; never ask the user to paste secret values into chat.
- Never expose Cloudflare credentials to pull-request code from forks. Do not combine `pull_request_target`, checkout of untrusted pull-request code, and access to secrets.
- Avoid placing untrusted event values directly into shell scripts. Use safe action inputs or environment variables and validate values before use.
- Use maintained, trusted actions and verify their current versions and usage against official sources and repository policy. Do not copy stale version pins from examples.
- Use concurrency and dependency caching only when they fit the workflow and repository lockfiles; do not add tooling solely for marginal optimization.

### 4. Deploy the approved Pages site

- Follow Cloudflare's current Pages CI guide for the selected deployment method. Verify the build output path and Pages project name from actual project or deployment configuration.
- Ensure deployment includes the static export and the Pages Function according to current Pages documentation. Do not put the Instagram access token in GitHub Actions or the public build; it remains a Cloudflare Function secret as required by ADR 30100.
- Do not add a Worker runtime, migrate to Workers, or change the Pages architecture as part of CI setup. A confirmed architecture change requires a new accepted ADR.
- Do not trigger a production deployment while validating changes unless the user explicitly requests it.

### 5. Validate and report

- Run the repository's configured checks and build without deployment credentials.
- Validate workflow syntax with tooling already available in the repository or environment; do not add a dependency just for validation.
- Review the workflow diff for unintended triggers, excessive permissions, secret exposure, unsafe shell interpolation, duplicate deploy paths, and incorrect output paths.
- When practical, verify that a failing check blocks deployment, a forked PR cannot access secrets, the intended trusted branch deploys, and the Pages Function remains available.
- Report changed workflow files, trigger behavior, required secret names (never values), checks run, and any manual GitHub or Cloudflare setup still needed.

## Ask before making these choices

Ask the user when the repository does not establish:

- Which branch or protected environment is production.
- Whether pull-request preview deployments are wanted.
- Which deployment mechanism should own production releases if Cloudflare Git integration is already configured.
- Whether to add dependencies, change project scripts, or alter the accepted Pages architecture.

## Official references

- [Cloudflare Pages: Direct Upload with continuous integration](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
- [Cloudflare Pages build configuration](https://developers.cloudflare.com/pages/configuration/build-configuration/index.md)
- [Cloudflare Pages Functions](https://developers.cloudflare.com/pages/functions/)
- [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
