# ADR 10100: Verified Public Information and Media

- **Scope:** Shared
- **Builds on:** [10000](10000-project-purpose.md)
- **Superseded by:** none

## Context

The website's source material includes posters, photographs, drafts, and earlier designs. These can contain event details or media that have not been verified or cleared for publication. Visitors need reliable information, while organizers may still be confirming details and usage permissions.

## Decision

Publish event facts only after the organizer confirms them. Treat facts found in source material as unconfirmed until then, and show `A confirmar` rather than infer or invent missing details.

Treat images and other media as Preview-only until their usage permissions, provenance, and required credits are confirmed. Preview-only material must not be deployed. Organizer-approved media may be published according to its approval.

## Consequences

- Published event information is grounded in organizer-confirmed facts.
- Pages may show incomplete information while details are being confirmed.
- Media may remain unavailable until permission, provenance, and credits are resolved.

## Related Decisions

- [ADR 10000](10000-project-purpose.md) records the purpose of the public websites.
- The [documentation guide](../README.md#source-of-truth-boundaries) describes the source-of-truth boundaries and content statuses used by the project.

## Revision History

| Version | Updated on | Updated by                  | Change           | Status   |
| ------- | ---------- | --------------------------- | ---------------- | -------- |
| 1       | 2026-12-09 | Bruno Cebola (with Copilot) | Initial version. | Accepted |
