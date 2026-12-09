---
name: git-mr-creator
description: "Use when the user asks to draft or create one or more GitLab merge requests (MRs), or invokes /git-mr-creator. Routes requests to the correct repository, writes release-aware titles and commit-based descriptions."
argument-hint: "draft|create [repository] [source branch] [target branch] ..."
---

# GitLab Merge Request Creator

Draft or create GitLab merge requests from one or more source branches. For each target, base the title and description on its complete introduced change and commit range, using file summaries and targeted diff inspection instead of loading a large textual diff by default.

## When to use

- User asks to draft or create a GitLab merge request.
- User wants to base the MR title and description on the complete introduced change and commit range.
- User invokes `/git-mr-creator`.

## MR target resolution

Apply this gate before target-specific processing, drafting, or remote mutation. Use the deterministic defaults in `## Branch and change discovery` to resolve details where possible; read-only inspection needed for those defaults may occur there. If user input is still needed, ask and stop before processing any target.

1. Treat each distinct repository, source branch, and target branch combination as a separate MR target. Multiple source or target branches in the same repository are separate targets.
2. Build a list of every MR target requested. Handle every distinct target once and independently. Parallelize work for independent targets when the available tools permit it. Never combine targets, silently choose one, or discard requested targets.
3. Resolve the repository, source branch, and target branch for every target using the request and deterministic defaults. If any detail remains missing, ambiguous, or conflicting, use the environment's interactive question mechanism if available. Ask about all unclear targets in one interaction where practical, label questions with the repository and other known branch details, and use fixed-choice options only when the candidates are known.
4. If no interactive question mechanism is available, ask concise questions in the conversation and stop. Wait for the user's answers in a follow-up message or request.
5. Do not process or draft any target, or create or update an MR, while any question about the initial request remains unanswered. After the user replies, re-evaluate the complete target list; if any question remains, ask it and stop again. Do not partially process otherwise-clear targets.
6. A failure or blocked capability for one target does not erase other targets. Report the affected target and continue with remaining fully resolved targets when safe.

## Repository routing

Run this section independently for every target after its repository is resolved:

1. Resolve the target Git repository from the user's request first. Accept either an explicit folder path or a semantic name that has exactly one clear match among the workspace repositories. Do not guess when a name could refer to more than one repository.
2. If the user does not identify a repository, use the Git repository containing the current working directory, as resolved by `git -C "$PWD" rev-parse --show-toplevel`, only when that unambiguously identifies the target. Otherwise, follow the clarification-and-stop protocol in `## MR target resolution`.
3. Run every Git and GitLab operation against the corresponding target repository and project only. Never mix branch, commit, or project state between targets.

## Request mode

Choose one mode from the user's wording:

- **Draft mode:** The user asks to draft, write, suggest, or review an MR title or description. Produce the title and description without creating or updating a remote merge request.
- **Create mode:** The user explicitly asks to create, open, or submit a GitLab merge request. Draft and create it.
- If the request is ambiguous, use draft mode.

Apply the chosen mode to every requested target. Generate and handle each target's title, description, and result separately.

Draft mode describes local content and does not require remote GitLab access unless remote metadata is needed. Create mode requires authorized GitLab access for the operations defined below.

## GitLab access and capabilities

1. For each target, resolve the source remote from that source branch's upstream, falling back to `origin` only when no upstream remote is configured for that branch. Read its URL with `git -C "<target-repository>" remote get-url <remote>`.
2. Confirm for each target that the remote is GitLab.com or a self-managed GitLab instance, using the remote host or an unambiguous configured host alias. If the host is not clearly GitLab, report that target as blocked. Do not infer GitLab from the request alone.
3. Use existing, authorized GitLab access for remote operations. Do not use access for another hosting service.
4. For Create mode, the available access must support project metadata lookup, duplicate-MR lookup, resolving the requesting user's GitLab identity, and creating or updating an MR with that user assigned for each target project. Use the first required read-only operation, such as resolving the default branch or checking for an existing MR, to verify access and authorization; do not add a standalone probe when a required operation can establish the same facts.
5. Resolve the requesting user through the GitLab identity authenticated for this request. Do not infer the user from Git configuration, commit authorship, or a display name. If the authenticated identity cannot be confirmed as the requesting person, or if assignment is unavailable, report that target as blocked before remote mutation.
6. If a required GitLab operation is unavailable or unauthorized for a target, report the exact missing capability for that target and continue with other targets when safe. Do not install software, configure GitLab access, initiate authentication, request credentials, or otherwise repair the environment.

## Branch and change discovery

1. Resolve the source branch separately for each target. Use the branch named by the user; otherwise use the current branch only when it unambiguously identifies that target. Reject a detached `HEAD` when relying on the current branch. If the source remains unclear, follow the clarification-and-stop protocol in `## MR target resolution`.
2. Resolve each target branch in this order: a target explicitly named by the user, the GitLab project's configured default branch, then the remote symbolic `HEAD`. An explicit target takes precedence over defaults. If no source resolves, or the configured default and remote symbolic `HEAD` disagree when no target was explicit, follow the clarification-and-stop protocol in `## MR target resolution` instead of guessing.
3. Resolve the local or matching remote-tracking ref for each source and target branch. Do not assume `HEAD` is a source ref unless the current branch was selected for that target. Identify the merge base for each pair, then inspect every commit subject in `<target-ref>..<source-ref>`, oldest first, plus `<target-ref>...<source-ref>` using `--stat`, `--name-status`, and `--numstat`.
4. Inspect the textual diff progressively:
   - When the total textual additions and deletions are at most 500 lines, read the full diff.
   - For larger changes, read targeted diffs for the files needed to understand the aggregate purpose and release impact. Prioritize public interfaces, configuration, deployment behavior, and the most substantially changed source files.
   - Do not load binary content or generated artifacts unless they are directly needed to classify the change.
5. For each target, stop if the source and target are the same branch, the commit range is empty, or the introduced diff is empty. Report that target and continue with the remaining targets.
6. Warn that uncommitted changes are excluded from each target's title and description.
7. In Create mode, verify that each source branch and all included commits exist on that target's GitLab remote. Do not push or change upstream configuration unless the user explicitly asks.

## Title rules

Apply these rules independently to each target, using that target's source branch and introduced diff.

Infer the MR type from the source branch's first path segment when it has a recognized type prefix: `feat/` or `feature/` maps to `feat`, `fix/` or `bugfix/` to `fix`, and `docs/`, `refactor/`, `perf/`, `chore/`, `test/`, `ci/`, and `style/` map to their matching types. Treat a clear branch prefix as the primary signal; use the diff to confirm that intent, but do not override it solely because of the files changed. If the prefix is missing or unrecognized, or if the branch intent conflicts with the diff, ask the user which type to use before drafting or changing an MR.

The title must match this shape, with an optional release modifier followed by an optional changes modifier:

```text
[<type><release-modifier><changes-modifier>] <concise imperative summary>
```

Use at most one modifier of each kind. If both are present, put the release modifier first.

Use literal straight square brackets. Select exactly one type from:

- `feat`: introduce or extend a capability
- `docs`: change documentation
- `fix`: correct faulty behavior
- `refactor`: restructure implementation without intending a behavior change
- `perf`: improve performance
- `chore`: perform maintenance that does not fit another type
- `test`: change tests only
- `ci`: change build, release, deployment, or automation configuration
- `style`: change formatting or presentation without changing behavior

Use the inferred branch type as the title type, then select at most one release modifier independently from the type and changes modifier:

- `!`: the changes break a public, integration, configuration, deployment, or operational contract and require consumers or operators to adapt. This is a major release.
- `^`: the changes warrant a minor release, regardless of the type's normal release behavior.
- No release modifier: use the repository's normal release behavior. In `.releaserc.js`, `feat` and `docs` produce a minor release, `fix`, `refactor`, and `perf` produce a patch release, and `chore`, `test`, `ci`, and `style` do not produce a release.
- `*`: prevent a release when the selected type's normal rule would otherwise produce one. In this repository, omit `*` for `chore`, `test`, `ci`, and `style`, which already have `release: false` in `.releaserc.js`.

Before choosing a release modifier, compare its effect with the selected type's default release behavior. Omit it when it would not change the result; do not use a modifier merely to emphasize intent.

Then select at most one changes modifier independently from the type and release modifier:

- `-`: omit the change from generated release notes.
- `+`: include the change in generated release notes, even when the type is normally hidden.
- No changes modifier: use the type's default release-notes visibility.

Examples of valid tags are `[feat]`, `[fix!]`, `[fix^+]`, `[feat*-]`, `[fix-]`, and `[test+]`. Determine the modifiers from the actual introduced changes; do not copy them mechanically from commit titles or infer a breaking change merely from diff size.

Keep the complete title concise, use imperative mood, omit a trailing period, and describe the aggregate outcome rather than a file name. Aim for no more than 70 characters when that can be done without becoming vague.

Before continuing, validate the title against:

```regex
^\[(feat|docs|fix|refactor|perf|chore|test|ci|style)([*!^]?[-+]?)\] \S.+$
```

## Description rules

1. Each MR description/body must contain only consecutive bullet lines, one per commit from that target's commit range, in this form:

   ```markdown
   - Exact first commit subject
   - Exact second commit subject
   ```

2. Use no headings, labels, blank lines, introduction, conclusion, explanatory prose, template content, checklists, screenshots, notes, issue references, testing information, migration guidance, or other body text. Use no Markdown formatting beyond the bullet marker and exact commit subject.
3. Add every commit subject from `<target-ref>..<source-ref>` in oldest-first order. Preserve each subject exactly; include duplicate subjects as separate bullets and do not combine, rewrite, summarize, or omit merge commit subjects. Never combine commit subjects from different MR targets.
4. If GitLab prepopulates a merge request template, replace its entire content with the bullet list. If a required template or validation rule prevents a body containing only these bullets, do not create or update that MR; report the conflict and continue with other targets.

## Draft workflow

1. Complete repository routing, branch discovery, and change discovery for every target.
2. Generate and validate a separate title and description for each target using the rules above.
3. For every target, show the repository and resolved source and target branches, then show its title and description in fenced blocks.
4. Do not create, update, push, or otherwise mutate remote state for any target.

## Create workflow

1. Complete repository routing, GitLab tool selection, branch discovery, and change discovery for every target before the first remote mutation.
2. Generate and validate a separate title and description for each target.
3. For each target, independently check through GitLab for an existing open MR with the same repository, source branch, and target branch. Run duplicate checks concurrently when the available tools permit it. Do not create a duplicate. If one exists, return its link unless the user explicitly asked to update it, and continue handling the remaining targets.
4. Create or explicitly update each MR independently with that target's resolved source branch, target branch, title, bullet-only description, and the requesting user's GitLab account as assignee. Run independent create or update operations concurrently when the available tools permit it. Replace any prepopulated template text with the commit bullets. Do not enable auto-merge, alter reviewers or labels, or change draft status unless the user requested it. If creation, update, or assignment fails for a target, report the failure and continue with the remaining targets when safe. If the MR was created but assignment failed, retain it, report that it remains unassigned, and include its link.
5. Capture the MR identifier and URL separately for each successful creation or update.

## Completion report

- In Create mode, report the outcome for every target separately: created or updated, already existed, blocked, or failed. For each created or updated MR, name its assignee and include the direct MR link.
- On GitLab access or operation failure, state which target was not created or updated and identify the unavailable capability or failure.

## Prohibited behavior

- Do not combine commits, titles, descriptions, or check results across MR targets.
- Do not skip a requested target without reporting its outcome.
- Do not create or update an MR, or process any target, while a repository, source branch, or target branch is ambiguous; follow the clarification-and-stop protocol in `## MR target resolution`.
- Do not create an MR in Draft/WIP state unless the user explicitly requested it.
- Do not omit commits from the description.
- Do not install software, establish credentials, or change GitLab access configuration.
- Do not push branches or commits unless explicitly requested.
- Do not create duplicate MRs.
- Do not modify repository content to fix a failed check.

## Example invocations

- `/git-mr-creator create` - Creates a GitLab merge request for the unambiguous current repository and branch.
- "Create GitLab MRs for <repository-a> from <branch-a> into main and <repository-b> from <branch-b> into release/1.x."
- "Create MRs from <branch-a> into main and <branch-b> into release/1.x in <target-repository>."