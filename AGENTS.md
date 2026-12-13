# Agent Orchestration

This file defines how agents organize and complete work. Project facts, architectural decisions, technical context, and operational commands belong in READMEs and ADRs, not here.

At each step, invoke the named skills when available and their stated triggers apply; read their instructions before acting. Discover available skills through the current harness and [local skill directory](.agents/skills/), including other task-specific skills not named here. If a skill, agent, or execution mode is unavailable, follow an equivalent available workflow and disclose any resulting limitation; do not install capabilities without approval or bypass the worktree policy.

## 1. Route by Requested Outcome

- Determine the requested outcome before selecting actions. These sections are conditional guidance, not a mandatory pipeline. For combined requests, perform the requested parts in dependency order.
- For questions, research, or reviews, gather the evidence needed and report findings; do not automatically edit files or implement fixes.
- For planning-only requests, clarify consequential gaps and deliver the plan; do not proceed to implementation.
- For validation-only requests, run the requested checks and report results; do not automatically repair failures.
- For commit messages, commits, or other delivery-only requests, go directly to the relevant skill in section 5.4 and its operation-specific checks. Do not start a requirements interview, implementation plan, or source-editing workflow.
- For project-file changes, use the relevant context, isolation, planning, implementation, and validation steps. Scale effort to the change; a small, well-specified edit needs only a brief outline, not a formal design exercise.
- Invoke skills and delegate only as needed for the selected path. Neither a skill nor completion of one stage authorizes additional deliverables or actions. Stop when the requested outcome has been verified and reported.

## 2. Interview Flow

This section outlines the flow for conducting interviews, including how to pace questions, record decisions, and manage checkpoints.

### 2.1. Pacing and Language

Apply these rules to all clarification and interview workflows, including when using the `grill-with-docs`, `grill-me`, and `grilling` skills.

- Ask exactly one question about one decision at a time.
- Each ask_user popup must contain exactly one form field. Do not hide additional questions in its title, description, or options.
- Wait for my answer before asking the next question. Choose the next question based on that answer.
- Use short sentences and everyday language. Avoid jargon and acronyms; briefly explain any technical term that is necessary.
- Keep pending questions internal. Do not present question batches, numbered question lists, or question checklists.
- When a skill requests a round or batch, work through it sequentially, one question at a time. Preserve its investigation and documentation workflow, but use these rules for pacing and wording.

### 2.2. Decision Checkpoints

- Save a written checkpoint after each confirmed decision or revision, and at least every five answers since the last checkpoint even if decisions remain open. Save before asking the next question; do not wait until the interview ends.
- Update the relevant existing plan or decision document, following its conventions and the worktree rules. If no document is agreed, ask where to save the interview record before continuing.
- Record confirmed decisions and their brief reasons. Keep assumptions and open issues separate, and clearly mark changed or superseded decisions.
- After saving, show a short summary of what was recorded and link to the updated file. A chat-only summary does not replace the written record.
- Use the saved record and latest answer to choose the next question. Focus on unresolved issues or conflicts; revisit a settled decision only when new information or a changed answer requires it.
- Save any remaining interview notes before pausing or ending the interview.

## 3. Establish Context

- Confirm the requested outcome, target repository, and worktree. Check existing changes before planning edits.
- Read only the context needed for the selected path. When project behavior or architecture matters, start with [README.md](README.md) and the [ADR index](docs/adr/README.md). Read the relevant decisions, then follow links to owning documentation and implementation.
- Check each relevant ADR's current status, not merely a historical status. Use applicable Accepted ADRs as constraints for planning and implementation; do not silently override them or apply superseded decisions. Ask for clarification if their status, applicability, or consistency is unclear.
- For relevant Proposed ADRs, ask the user to resolve open choices and confirm whether the proposal should guide the current task before relying on it. Do not treat a proposal as an accepted decision or change its status without explicit approval. Follow the interview pacing rules in section 2.
- Use [domain-modeling](.agents/skills/domain-modeling/SKILL.md) when interpreting architectural decision history.
- Inspect the relevant source, configuration, tests, and CI definitions rather than exploring unrelated areas.
- Distinguish documented intent from observed behavior. Surface contradictions or missing guidance instead of inventing project rules.
- Ask for clarification when uncertainty changes scope, design, authorization, or acceptance criteria; otherwise proceed with evidence-backed assumptions.

## 4. Isolate Changes in a Worktree

Apply this section when creating or editing project files. Git-only operations on existing changes, such as a commit-only request, use the checkout that owns those changes; do not create a new worktree or transfer staged changes to satisfy isolation. Reuse an existing chat worktree when it owns the requested changes.

### 4.1 Worktree Setup and Verification

- Use [using-git-worktrees](.agents/skills/using-git-worktrees/SKILL.md) before setting up or verifying isolation for project-file changes. Apply the stricter requirements below even if the skill suggests a fallback.
- Creating a worktree does not require dependency installation, a full baseline test suite, or service startup. Perform only the setup and focused checks needed for the requested work and repository requirements.
- For each target repository, use one unique named chat branch and a linked worktree dedicated exclusively to this chat whenever it changes files. Preserve and reuse this association across all interactions; do not create a new worktree for each request. Read-only research or review does not require one. Honor an explicit user request to work in place only for the scope they authorize.
- Before creating the worktree, record the confirmed source branch (the merge target), full starting commit SHA, and source checkout path. Branch from the agreed starting point, not an assumed default branch. Preserve this source association across interactions unless the user explicitly changes it. Reuse an existing worktree only after verifying that it uses the required location and is owned exclusively by this chat.
- Name each chat worktree `<id>-<description>` and use that exact name for both the worktree folder and the chat branch: place the worktree at `<target-repo>/.worktrees/<id>-<description>` on branch `chat/<id>-<description>`. `<target-repo>` is the recorded source checkout path, `<id>` is the first 8 characters of the chat ID, and `<description>` is a short lowercase kebab-case summary of the chat's task (for example, `.worktrees/d0f4bfb4-old-site-port-3000` on `chat/d0f4bfb4-old-site-port-3000`). Choose the name once when creating the worktree, use the same name in `git worktree add "<target-repo>/.worktrees/<name>" -b "chat/<name>"`, and do not rename either one afterward. Before creating, verify that neither the folder nor the branch already exists. When reusing a worktree, verify that its folder name and branch name still match. Start by ensuring the parent directory exists with `mkdir -p "<target-repo>/.worktrees"`. Verify `.worktrees/` is Git-ignored before adding a worktree; if not, stop and request approval to add the ignore rule.
- Prefer harness-native worktree tools when they support the required location; otherwise use Git. Do not silently use a different location. If isolation cannot be established or verified, stop and report the blocker; never fall back to the shared checkout without explicit permission.
- On later interactions, reverify the recorded worktree and branch before editing. If they are missing, reassigned, or inconsistent with the recorded association, stop and ask rather than silently replacing them.
- Resolve requested file paths, edits, and validation commands against the assigned worktree, not the original checkout. Worktrees isolate files, not shared runtimes or external resources.
- New worktrees start from committed history. Do not silently copy, stash, or commit existing changes to seed them. If required inputs or guidance exist only as uncommitted files, ask how to include them.

### 4.2 First Agent Message

- Establish or verify isolation before the first user-facing message for project-file changes, including when a previously read-only chat first requests edits. If setup is blocked or needs clarification, report that instead of inventing workspace metadata. For an authorized in-place exception, state the exception and that no separate worktree merge is needed. Requests that do not require project-file changes do not need a workspace-setup message.
- Include the full chat ID, the `<id>-<description>` worktree name, absolute worktree and source checkout paths, chat and source branch names, and full starting commit SHA. State when there are no chat commits yet; use branch names in commands that must work for future commits rather than inventing commit IDs.
- Include exact, copy-pastable commands with verified paths and branch names for reviewing changes since the starting commit, checking merge prerequisites, merging the chat branch into the recorded source branch, post-merge validation, and optional cleanup. Do not defer these instructions to the final response. Explain that only committed changes are merged.
- Require the source checkout to be on the recorded source branch and clean before merging; stop if either check fails rather than switching branches or stashing other work. Include the source-checkout command to abort a conflicted merge with `git merge --abort` if the user chooses not to resolve it.
- Make cleanup optional and only for when the user has finished the chat: require successful merge validation, a clean chat worktree, and `git merge-base --is-ancestor` confirmation that the chat branch is contained in the source branch. Check ignored files for data that must be preserved before removal. Provide `git worktree remove` from outside the chat worktree, followed by `git branch -d`. Never suggest forced removal or deletion, or cleanup of another chat's worktree.
- Label integration and cleanup commands as instructions for the user to run later, not actions already performed or permission to execute them. Preserve the worktree while the chat continues.

## 5. Assign Work and Parallelize

- Before implementation, split multi-part requests into concrete workstreams and identify dependencies, shared resources, and file ownership. Do not assume request bullets are dependent just because they appear together.
- When a request has two or more non-trivial workstreams that can proceed independently, use separate execution-capable agents and start them concurrently by default. Do not wait for an explicit request to parallelize.
- Keep trivial or tightly coupled work with one owner. Do not create one agent per bullet when the work shares state, overlaps, or is too small to benefit from delegation.
- Use [ponytail](.agents/skills/ponytail/SKILL.md) when decomposing coding work to keep scopes minimal and avoid unnecessary delegation. When the task involves designing evaluator/optimizer agents, use [agentic-eval](.agents/skills/agentic-eval/SKILL.md) to define their roles and evaluation criteria.
- Give each worker a bounded objective, relevant documentation and findings, assigned worktree path and branch, file ownership, dependencies, applicable skills, required checks, and a clear completion condition.
- Parallelize only independent work with non-overlapping write ownership and no conflicting shared-state operations. Assign shared files and repository-wide mutations (such as branch, worktree, index, or remote changes) to one owner; sequence dependent operations within that workstream while other independent work proceeds.
- Sequence dependent tasks: pass the prerequisite findings or artifacts to the next worker before it starts dependent work.
- While workers run, the coordinator handles an independent workstream instead of duplicating their investigation. If the coordinator has no independent work, wait for the workers rather than repeating their assigned work.
- Require handoffs to include findings or changed files, validation results, assumptions, and blockers. The coordinator remains accountable for integration and the final outcome.
- Before reporting completion, wait for all workers, integrate their results, and validate the combined outcome. If safe parallel execution is not possible, briefly state the concrete constraint.

## 6. Orchestrate Tasks

Use only the subsections needed for the requested outcome. Planning does not imply implementation, verification does not imply repairs, and a delivery request does not restart the development workflow.

## 6.1. Layout Requirements and Plan Implementation

- Before planning, identify the requested outcome, constraints, non-goals, and acceptance criteria. Consult repository context before asking questions. Resolve consequential ambiguities without inventing requirements or changing the user's intent. If the request is clear, proceed without a separate rewrite or approval round.
- Automatically check the [ADR index](docs/adr/README.md) and read decisions relevant to the request before asking questions; do not wait for the user to mention ADRs or request an interview. Apply the status rules in section 3: resolve questions already answered by applicable Accepted decisions, and clarify relevant Proposed decisions with the user. Ground any remaining questions in those records. If consequential questions remain, use [grill-with-docs](.agents/skills/grill-with-docs/SKILL.md) when relevant ADRs exist, or [grill-me](.agents/skills/grill-me/SKILL.md) when none exist. If no questions remain, skip the interview.
- Use [requirements-clarity](.agents/skills/requirements-clarity/SKILL.md) when unclear requirements, complex features, or cross-team dependencies warrant focused clarification, subject to the skill's stated triggers. Keep clarification in the conversation; do not require numeric scoring, create a PRD, or add an approval gate unless the user requests it.
- Once requirements are clear, state a short implementation plan covering affected files, workstreams and dependencies, and focused validation before editing. For research or review requests, deliver findings rather than silently switching to implementation.
- Use [domain-modeling](.agents/skills/domain-modeling/SKILL.md) when comparing or changing durable architectural choices, and include the required ADR work in the plan.
When authorized project work reveals an architectural decision that is not yet recorded, create a new ADR according to the [ADR README](docs/adr/README.md), rather than leaving the decision only in chat or code. That README is the source of truth for creation criteria, location, naming, numbering, structure, and status/lifecycle rules; do not substitute a generic skill template. Clarify unresolved decisions with the user. If the README's required rules are missing or ambiguous, ask for guidance before creating the ADR rather than inventing conventions.
- For coding tasks, use [ponytail](.agents/skills/ponytail/SKILL.md) to choose the smallest complete implementation. When the user requests test-first development or integration tests, use [tdd](.agents/skills/tdd/SKILL.md) during planning to agree on public test seams before writing tests.

## 6.2. Execute and Integrate

- Enter implementation only when the requested outcome authorizes project-file changes. Once the scoped plan is complete and isolation is verified or explicitly waived, implement directly or through an available execution-capable agent. Keep changes within the agreed scope and preserve existing user work.
- Use [ponytail](.agents/skills/ponytail/SKILL.md) while writing, fixing, refactoring, or reviewing code. For requested test-first development or integration tests, use [tdd](.agents/skills/tdd/SKILL.md) and implement one agreed behavior at a time through the red-green loop.
- Reuse repository patterns and helpers. If new evidence materially changes the plan, update it before proceeding.
- Put usage and operational guidance in the owning README, using [create-readme](.agents/skills/create-readme/SKILL.md) for a new README or a matching README-maintenance skill exposed by the harness for updates. Use [domain-modeling](.agents/skills/domain-modeling/SKILL.md) for durable decisions and [create-agentsmd](.agents/skills/create-agentsmd/SKILL.md) for orchestration changes here. Follow the relevant documentation's own conventions rather than duplicating them.
- Use [adr-formatting](.agents/skills/adr-formatting/SKILL.md) whenever creating or editing an ADR. Follow its formatting and verification workflow before reporting completion.
- Integrate worker outputs in dependency order. Resolve conflicting assumptions before combining changes; do not treat a worker's completion report as proof that the combined result works.
- Escalate blockers that require a decision or authorization. Missing tooling is not permission to bypass project constraints.

## 6.3. Verify the Result

- Match verification to the action performed: substantiate findings, check a generated plan against the request, verify a Git operation's result, or test changed behavior as appropriate. Do not run a test suite merely because a commit or MR was requested. Required repository checks and commit hooks still apply; do not bypass them.
- Use [ponytail](.agents/skills/ponytail/SKILL.md) when reviewing a coding change for completeness and focused regression coverage. For requested test-first or integration-test work, use [tdd](.agents/skills/tdd/SKILL.md) to verify behavior at the agreed public seams rather than implementation details.
- Use [agentic-eval](.agents/skills/agentic-eval/SKILL.md) when the task requires measuring or refining agent-output quality against explicit criteria. Do not substitute model judgment for executable checks.
- Derive checks from acceptance criteria and the owning documentation, test configuration, and CI. Do not invent commands or assume a successful exit proves the requested behavior.
- For project-file changes, identify affected dependencies and consumers, then run the smallest checks that exercise the integrated change and those contracts, including relevant failure paths, even when the user did not explicitly ask for tests. A single component passing a health check is not sufficient evidence for a change that crosses component boundaries; verify affected interactions and access boundaries with representative test doubles. Reuse recorded validation evidence for an unchanged result where sufficient and check integration separately where needed.
- Prefer static/offline checks first, then disposable integration environments with only the dependencies and representative consumers needed to verify the changed behavior. Do not substitute an isolated component health check for an affected cross-service workflow.
- Before checks with runtime or external side effects, identify existing workloads and shared resources, record a read-only baseline of relevant state and health, and define isolation, resource limits, and cleanup. Worktrees isolate files, not shared runtimes, host resources, or external systems.
- Never stop, restart, replace, reconfigure, or deploy existing shared services merely to test a change, or modify another worktree or its resources. Operations affecting existing infrastructure require explicit authorization for the affected environment and dependencies; approval to edit files is not deployment approval.
- Give disposable test resources unique per-chat/worktree/run identities. Isolate endpoints, shared state, storage, temporary paths, test data, and credentials from existing workloads; never use live data or credentials. Verify the resolved test setup before startup, since unique names alone do not guarantee isolation when resources or identifiers are shared. Restrict visibility and access so test workloads cannot unintentionally discover or modify existing systems, and vice versa.
- Bound CPU, memory, disk usage, execution time, and concurrency so validation does not starve running workloads. If safe containment or ownership cannot be established, stop and request a decision on a safe validation environment; report the validation gap rather than using the running platform as a fallback.
- For documentation-only changes, check accuracy, links, and formatting; do not start infrastructure merely to validate prose.
- During authorized project-file changes, fix regressions introduced by those edits. For validation-only or delivery-only requests, report failures instead of starting repairs without authorization. Distinguish unrelated baseline failures from regressions, and report checks that could not run.
- Track exact resources created for validation and arrange cleanup before creating them. On success, failure, cancellation, or timeout, stop test-owned helper processes and remove only test-owned resources, data, and temporary files. Target exact owned resource and process IDs; never use global cleanup, name-based process termination, or cleanup with uncertain ownership. Preserve pre-existing resources, other worktrees' state, and the chat branch/worktree retained for handoff.
- Verify cleanup and recheck the relevant baseline to confirm existing workloads were not unintentionally changed or degraded. Report the checks and results, isolation used, remaining validation gaps, and any cleanup failures or leftover test resources; a passing test alone does not complete verification.
- Confirm that only intended files were changed and that the result satisfies the original request.

## 6.4. Report or Hand Off

- Use [git-committer](.agents/skills/git-committer/SKILL.md) for requested commit messages, staged-change reviews, or authorized commits. Use [git-mr-creator](.agents/skills/git-mr-creator/SKILL.md) for requested merge request drafts or creation, or the matching provider-specific skill exposed by the harness. Preserve draft-only requests; providing integration commands does not authorize executing them.
- For commit-only work, inspect the requested staged changes in their owning checkout, follow the skill's draft or commit mode, and verify the result. If nothing is staged, report it rather than selecting files to stage. An unambiguous request to commit is sufficient authorization; do not add a second approval round. If a hook fails, report it for that target rather than silently editing files, broadening the staged scope, bypassing hooks, or entering a repair-and-retry loop.
- Lead with the outcome. Summarize changed files, checks and results, remaining risks, blockers, and cross-repository follow-ups.
- Separate verified facts from assumptions and untested behavior. If work is incomplete, give the next actionable step and what it depends on.
- After project-file changes or delivery from this chat's worktree, refresh the first-message handoff with the full chat ID, `<id>-<description>` worktree name, worktree path and branch, recorded source checkout path and branch, starting commit, resulting commit IDs, and any uncommitted changes. For an authorized in-place exception, state it and explain that no separate worktree merge is needed.
- For these worktree handoffs, provide updated, exact, copy-pastable integration and optional cleanup commands using verified paths and branch names and the first-message safeguards. Include a scoped commit step if needed, source branch and clean-checkout checks before merging, and relevant post-merge validation. Explain that merging transfers commits, not uncommitted edits. Do not invent a worktree handoff for a delivery-only request in an ordinary checkout; report the operation's result and actual repository, branch, and commit ID or MR URL instead.
- Preserve the chat branch and worktree across interactions and for the user's handoff. Do not switch branches in another chat's checkout. Commit, merge, publish, deploy, delete branches, or remove worktrees only when included in the authorized task; use the matching skill for requested delivery actions.
