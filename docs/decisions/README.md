# Decision Records

These records describe the project's intent, behavior, architecture, technology choices, and operations. Shared decisions come before repository-specific decisions, name roles rather than products, and keep the same IDs in every repository. Component implementations and sibling baseline copies remain owned by their repositories.

---

## Global Decision Index

| ADR                                                        | Title                                    | Scope      | Status     | Builds on                  |
| ---------------------------------------------------------- | ---------------------------------------- | ---------- | ---------- | -------------------------- |
| [10000](10000-project-purpose.md)                          | Project Purpose                          | Shared     | Accepted   | —                          |
| [10100](10100-verified-public-information-and-media.md)    | Verified Public Information and Media    | Shared     | Accepted   | 10000                      |
| [20000](20000-nextjs-and-typescript.md)                    | Next.js and TypeScript                   | Shared     | Accepted   | 10000                      |
| [20001](20001-cloudflare-pages-hosting.md)                 | Cloudflare Pages Hosting and Deployment  | Shared     | Superseded | 20000                      |
| [20002](20002-cloudflare-workers-static-assets-hosting.md) | Cloudflare Workers Static Assets Hosting | Shared     | Accepted   | 20000                      |
| [20100](20100-search-discovery-and-localized-urls.md)      | Search Discovery and Localized URLs      | Shared     | Accepted   | 10100, 20000, 20002        |
| [20101](20101-portuguese-only-public-pages.md)             | Portuguese-only Public Pages             | Shared     | Accepted   | 20000, 20002, 20100        |
| [30000](30000-main-maintenance-admin-folders.md)           | Main, Maintenance, and Admin Folders     | Repository | Superseded | 20000, 20001               |
| [30001](30001-independent-site-projects-with-pnpm.md)      | Independent Site Projects with pnpm      | Repository | Accepted   | 20002, 30202               |
| [30002](30002-per-site-releases-on-github.md)              | Per-site Releases on GitHub              | Repository | Proposed   | 30001, 30201               |
| [30003](30003-cloudflare-pages-publishing.md)              | Cloudflare Pages Publishing              | Repository | Superseded | 20001, 30001               |
| [30004](30004-cloudflare-workers-publishing.md)            | Cloudflare Workers Publishing            | Repository | Proposed   | 20002, 30001, 30002        |
| [30100](30100-live-instagram-feed.md)                      | Instagram Feed Integration               | Repository | Accepted   | 20000, 20002               |
| [30200](30200-admin-controlled-maintenance.md)             | Admin-controlled Maintenance             | Repository | Superseded | 20001, 30001               |
| [30201](30201-code-controlled-maintenance.md)              | Code-controlled Maintenance              | Repository | Superseded | 10100, 20002, 20100, 20101 |
| [30202](30202-no-maintenance-mode.md)                      | No Maintenance Mode                      | Repository | Accepted   | 10100, 20002, 20100, 20101 |

---

## ADR Structure

The Architecture Decision Record (ADR) structure follows a consistent numbering and categorization scheme to ensure clarity and traceability of decisions across shared and repository-specific contexts.

### Numbering

Reserve **10000-19999 for shared platform intent records**, **20000-29999 for shared architecture records** and **30000-39999 for repository-specific records**. Every shared record must have a lower number than every specific record, not merely a lower number within its area.

Copy the shared baseline without renumbering, changing its status, or replacing its text with a repository-specific interpretation. Shared records depend on and link only to other shared records, so the baseline can travel together without requiring copies of infrastructure-specific decisions. Keep component exceptions and implementation choices in specific records.

This index is the current canonical allocation for shared IDs. Coordinate changes here before synchronizing sibling copies; do not independently assign a new meaning to a shared ID. Copying a Proposed record does not approve it or its production implementation.

A number reads as `X YY ZZ`:

- **`X` — class.** `1` is shared intent; `2` is shared architecture; `3` is repository-specific decisions.
- **`YY` — area.** Groups the related records of one decision, such as the inference engine and the model it serves. Area `00` holds the records that frame the whole class: the purpose, the platform architecture, or, in class 3, repository-wide decisions outside any component area. Other areas start at `01`. Moving to the next area is a step sideways, not a step down.
- **`ZZ` — sequence.** Order within the area, starting at `00`. Allocate dependencies before their implementations.

## Header

The header contains only the decision's scope, dependencies, and supersession state.

- **Scope:** Indicates whether the ADR is shared across the platform or specific to a repository.
- **Builds on:** References any previous ADRs that this record depends on or extends.
- **Superseded by:** `none` unless a later ADR replaces this decision; otherwise link to the replacing ADR.

## Revision History Format

Each ADR includes a revision history table that tracks changes over time, with columns for version, update date, editor, description of the change, and status.

```markdown
| Version   | Updated on                  | Updated by                              | Change                            | Status              |
| --------- | --------------------------- | --------------------------------------- | --------------------------------- | ------------------- |
| <version> | <date in YYYY-MM-DD format> | <Your Name> (<mention to AI assistant>) | <Short description of the change> | <Proposed|Accepted|Superseded> |
```

- **Version** numbers are positive integers local to each ADR, not platform release versions. Append the next number for each coherent update; keep earlier entries unchanged.
- **Updated on** is the actual date of the change in `YYYY-MM-DD` format.
- **Updated by** is the responsible editor's name or stable username.
- **Change** is a short factual description of what was modified.
- **Status** indicates the approval state of the revision (`Proposed`, `Accepted`, or `Superseded`).
