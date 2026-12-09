# ADR 10000: Project Purpose

- **Scope:** Shared
- **Builds on:** none
- **Superseded by:** none

| Version | Updated on | Updated by                  | Change           | Status   |
| ------- | ---------- | --------------------------- | ---------------- | -------- |
| 1       | 2026-12-09 | Bruno Cebola (with Copilot) | Initial version. | Accepted |

## Purpose

The Festas de Amiais de Baixo website helps people learn about and take part in the annual celebration in Amiais de Baixo, Portugal. The celebration brings together Catholic devotion, local tradition, and live music. The website serves residents, families, visitors, emigrants, and concertgoers with clear information about the celebration and its history.

The public experience is in Portuguese from Portugal (`pt-PT`). Event details are published as confirmed by the organizer; missing or unverified information is not presented as fact.

### Capabilities

- Introduce the celebration and provide current-edition information, including dates, location, programme, artists, tickets, and practical details when confirmed.
- Share the history of the celebration and its relationship with Amiais de Baixo.
- Provide a separate maintenance page to communicate when the main site is unavailable.
- Link visitors to the celebration's official social accounts and, when authorized and available, show recent Instagram posts.

### Deployment and Interfaces

The project provides public websites for visitors. The main and maintenance sites can be published independently, with the hosting configuration determining which one visitors see. The websites link to official social accounts; the optional Instagram feed retrieves posts from the organizer-authorized account. No visitor accounts or transactional services are part of the current website purpose.
