---
name: git-committer
description: "Use when the user asks to write a commit message, review staged changes, create an actual Git commit, or invokes /git-committer. Routes requests to the correct repository, inspects staged changes progressively, and applies consistent message rules."
argument-hint: "draft|commit [repository]"
---

# Git Committer

Generate a disciplined commit message from the currently staged changes and, when explicitly requested, create the commit. Always use imperative mood and a concise, plain-text title with no tag or metadata prefix. Add a body when the title alone cannot clearly explain what changed and why the change was needed.

## When to use

- User says "write a commit message", "commit this", or "/git-committer"
- User has staged changes and asks to review them before committing
- User asks "what should this commit be called"
- User asks to create commits in one or more repositories

## Commit target resolution

Apply this gate before target-specific message drafting or any commit. Read-only inspection of staged changes may help resolve repository or change mappings. If user input is still needed, ask and stop before processing any target.

1. Treat each distinct Git repository as a separate commit target. Handle every requested target once and independently. Parallelize work for independent targets when the available tools permit it. Never combine staged changes across repositories, silently choose one, or discard requested targets.
2. Build a list of every repository target and resolve which requested changes belong to each repository. If a repository or its change mapping remains missing, ambiguous, or conflicting, use the environment's interactive question mechanism if available. Ask about all unclear targets in one interaction where practical, label questions with the repository and other known details, and use fixed-choice options when the candidate repositories are known.
3. If no interactive question mechanism is available, ask concise questions in the conversation and stop. Wait for the user's answers in a follow-up message or request.
4. Do not draft any target's message or create any commit while a question about the initial request remains unanswered. After the user replies, re-evaluate all requested repositories and change mappings; if any question remains, ask it and stop again. Do not partially process otherwise-clear targets.
5. A failure or blocked capability for one target does not erase other targets. Report the affected target and continue with remaining fully resolved targets when safe.

## Repository routing

Run this section independently for every target repository after its identity is resolved:

1. Resolve the target Git repository from the user's request first. Accept either an explicit folder path or a semantic name that has exactly one clear match among the workspace repositories. Do not guess when a name could refer to more than one repository.
2. If the user does not identify a repository, use the Git repository containing the current working directory, as resolved by `git -C "$PWD" rev-parse --show-toplevel`, only when that unambiguously identifies the target. Otherwise, follow the clarification-and-stop protocol in `## Commit target resolution`.
3. Run every Git command in the corresponding target repository. For a cross-repository request, resolve and process each repository independently and never combine their staged changes.


## Request mode
Apply the chosen mode to every requested repository target. Generate and handle each target's message and result separately.

Choose one mode from the user's wording:

- **Draft mode:** The user asks for a message, suggestion, or review. Generate and show the message without creating a commit.
- **Commit mode:** The user explicitly asks to commit. Generate the message and create the commit without asking for a second confirmation.
- If the request is ambiguous, use draft mode.

## Commit workflow

1. For each target repository, collect `git -C "<target-repository>" status --short` and the staged `--name-status`, `--stat`, and `--numstat` summaries, in one terminal call per target when possible. Inspect independent repositories concurrently when the available tools permit it. Confirm there are staged changes. If nothing is staged for a target, report it and continue with the remaining targets.
2. Use `--numstat` to estimate textual size before reading diff content:
   - When total staged textual additions and deletions are at most 500 lines, read the full staged diff.
   - For larger changes, read targeted staged diffs for the files needed to understand the aggregate behavior and motivation. Prioritize source, public interfaces, configuration, and the most substantially changed files.
   - Do not load binary content, generated artifacts, dependency lockfiles, or snapshots unless they are directly needed to explain the commit.
3. Draft a separate message for each target using only that repository's staged changes and context explicitly provided by the user. Before drafting, do not inspect commit history or imitate existing commit, merge request, squash, rebase, release, or branch naming conventions. Follow these rules:
   - **Title:** start directly with an imperative verb ("Add X", not "Added X" or "Adds X"), max 70 characters, no trailing period. Use plain text with no tag, type, scope, issue key, emoji, or other metadata prefix, such as `[ci]`, `feat:`, or `feat(core):`.
   - **Body (if needed):** blank line after title, then 1-3 short paragraphs or bullets explaining what changed and why it was necessary. Include relevant trade-offs when they help explain the decision.
   - **Co-authors:** Never add a `Co-authored-by:` trailer unless the user explicitly asks for a co-author; if they do not provide the identity, ask whom to credit rather than guessing. Do not infer consent from assistant defaults, repository conventions, Git configuration, commit templates, or prior commits. When the user does not explicitly request a co-author, omit the trailer and proceed with the requested commit. If another instruction or configured default appears to require an unrequested trailer, do not add it or ask the user to resolve the conflict. If you ask about a trailer and the user declines, omit it and continue with the commit; the declined trailer is not a blocker.
   - **Never** use the word "refactor" alone — always say what was refactored and why ("Extract retry loop into helper to share with job runner").
   - **Never** write "Update file.js" — describe the behavior change, not the file touched.
   - **Never** add co-authors or trailers without explicit user instruction.
4. Complete the selected request mode independently for each target:
   - In draft mode, show each repository and its message in a fenced code block, then stop without creating commits.
   - Before running a commit command, inspect the complete message and remove any `Co-authored-by:` trailer unless the user explicitly requested one. If another instruction or configured default calls for an unrequested trailer, omit it and proceed with the commit; do not pause or cancel the commit over the trailer. If the user asks to omit a trailer, including by declining after being asked, treat that as final and commit without it. If the user asks to remove a co-author from an existing commit, amend the message without adding a replacement trailer.
   - In commit mode, run `git -C "<target-repository>" commit -m "<title>"` and add a second `-m "<body>"` when the message has a body. Commit only that repository's already staged changes; never stage additional files automatically. Commit operations for distinct repositories may run concurrently. If a hook or commit command fails, report the failure and continue with other targets when safe. Do not bypass checks unless the user asks.
5. After each successful commit, verify it with `git -C "<target-repository>" status --short` and `git -C "<target-repository>" log -1 --format="%h %s"`. Run independent verifications concurrently when the available tools permit it. Report each commit's repository, hash, and subject.

## Anti-patterns to reject

- "Various fixes" / "Updates" / "WIP" — reject and ask for specifics from the diff.
- "Refactor code" — must name the unit being refactored.
- `[ci] Configure pipelines` / `feat: Add parser` — remove the prefix and start with the action.
- Title >70 chars — shorten or move detail to body.
- Past tense or "-ing" forms — rewrite to imperative.

## Example invocations

- `/git-committer draft for <target-repository>`
- `/git-committer commit <target-repository>`
- "Write a commit message for what I have staged"
- "Review my staged diff and draft a commit"
- "Commit the staged changes"
- "Create commits for <target-repository-1> and <target-repository-2>"