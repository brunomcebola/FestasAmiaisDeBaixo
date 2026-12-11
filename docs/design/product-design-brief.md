# Product design brief

This brief is the canonical source for the website's product scope, visitor needs, experience principles, accessibility, search discovery and sharing requirements, design exploration, visual references, and content gaps. It is planning and reference material, not confirmation of event facts, an approved brand identity, or a record of technical decisions.

Terms follow the [glossary](../../GLOSSARY.md), and the [documentation guide](../README.md) says which document owns what. Where an [architecture decision record](../decisions/README.md) governs a mechanism, the record owns the technical choice and this brief owns the visitor-facing requirement and links to the record instead of restating it.

## Project context

- The current scope is a two-page main site, Home and History, for the Festas de Amiais de Baixo: an annual celebration in Amiais de Baixo, Portugal, that brings together Catholic devotion, local tradition, and live music. While the site is unavailable, a maintenance page at `/manutencao/`, within the same site, replaces the other pages and announces the current edition ([ADR 30201](../decisions/30201-code-controlled-maintenance.md)).
- The site should help visitors understand the celebration, find programme and artist information, learn its history, and access ticket and practical information when confirmed.
- The working audience includes residents, families, visitors, emigrants, and concertgoers, roughly ages 15 to 75.
- The public pages are in Portuguese from Portugal (`pt-PT`) only, as decided in [ADR 20101](../decisions/20101-portuguese-only-public-pages.md).
- The accepted framework, language, and rendering choices are recorded in [ADR 20000](../decisions/20000-nextjs-and-typescript.md); hosting and deployment are recorded separately in [ADR 20002](../decisions/20002-cloudflare-workers-static-assets-hosting.md).
- Search discovery is an explicit goal, but no position in search results can be guaranteed. The search metadata approach is recorded in [ADR 20100](../decisions/20100-search-discovery-and-localized-urls.md); ADR 20101 supersedes its language routes.
- The Home page should include the latest five posts from the Festas' official Instagram account. The technical integration is recorded in [ADR 30100](../decisions/30100-live-instagram-feed.md).

## Site scope

### Home

The Home page should help visitors quickly establish what the celebration is, when and where it takes place, what is planned, and how to attend. Its content may include:

1. Identity, navigation, and a ticket action only when ticket information is confirmed.
2. An introduction to the Festas with the confirmed name, edition, dates, location, and a clear primary action.
3. A short history with a link to the History page.
4. Confirmed artists and musical highlights.
5. Religious, community, and concert programme items with equal editorial care.
6. Ticket details and purchase route when available.
7. Confirmed sponsors and institutional partners.
8. Practical information such as location, contacts, social links, and accessibility details when available.
9. The Instagram feed: the five newest posts from the confirmed official Instagram account, with links to the individual posts and a clear call to action to visit the profile.

### Instagram feed

The feed supplements the site's confirmed information and never replaces it. If it cannot load, keep a route to the official Instagram profile and do not invent posts or captions. Refresh, caching, and failure behavior are recorded in [ADR 30100](../decisions/30100-live-instagram-feed.md). The account's username and profile URL are `A confirmar` (see the open inputs below).

### History

The History page should provide an introductory account of the celebration and its relationship to the town, followed by a scannable chronology or themed chapters. A gallery may include previous-year photographs with dates, captions, sources, and permissions when known. It should offer a clear route back to the current edition and its programme and ticket information.

## Visitor needs

- Confirm dates, location, prices, accessibility, and ticket availability without searching through unrelated content.
- Find a particular artist, ceremony, or activity and its confirmed start time.
- Understand how Catholic devotion, local tradition, and live music belong to the same celebration.
- See recent posts from the official Instagram account and follow a link to the original post or profile.
- Read and navigate comfortably on a phone, including with long artist names and programme lines.

## Experience principles

1. **The town is central.** Prefer authentic local people, places, processions, decorations, stages, and crowds over generic festival imagery.
2. **Sacred and celebratory moments coexist.** Treat religious moments with dignity and visual calm while allowing concerts and community celebration to feel energetic.
3. **Clarity comes before spectacle.** Keep dates, times, prices, locations, and actions easy to find.
4. **Feel local, not packaged.** Use documentary imagery, editorial pacing, and details rooted in Amiais de Baixo rather than a corporate-event template.
5. **Avoid stereotypes.** Do not reduce Catholic identity to decorative symbols or solemn stock imagery, or popular music to nightclub imagery.
6. **Design for real content.** Layouts must tolerate changing artist counts, sponsor marks, and incomplete historical records.

## Art direction to explore

The working concept is **“Da procissão ao palco” / “From procession to stage”**: the visual rhythm moves between daylight tradition and evening celebration. This is an exploration, not an approved identity.

Compare three distinct style tiles before redesigning complete pages:

- **Luz da Procissão:** warm daylight, restrained editorial typography, and tactile details drawn from flowers, banners, candles, stone, and village streets.
- **Arraial à Noite:** concert-forward energy, bolder scale, poster-like typography, and color sampled from stage lighting and festive street decorations.
- **Entre o Sagrado e a Festa:** the current brief's recommended balanced exploration, pairing calm documentary passages with vivid programme and artist moments. It has not been selected as the final direction.

Each tile should demonstrate typography, color, photography treatment, a hero fragment, programme and artist treatments, a ticket action, and mobile behavior. Sample final colors and ornament from approved local photography and identity assets rather than assuming them. The `Impresso em Amiais` hypothesis, documented below, is also unselected.

**Approved identity:** the organizer has approved the look of the current edition's [2027 Festas poster](2027-festas-poster.md), nearest to _Arraial à Noite_, as the visual identity of the website: the black field, coral and teal accents, and white type described in its [visual identity](2027-festas-poster.md#visual-identity) section. The maintenance page uses it; the Home and History pages have not been restyled yet. The poster's font matches remain unconfirmed, and its pills, round badges, and glow still fall under "Design to avoid" if overused.

## Design to avoid

- Corporate statistic ribbons, SaaS pricing tables, and generic three-card grids.
- Long sequences of identical centered content bands.
- Excessive floating cards, pills, rounded rectangles, gradients, or decorative blobs.
- Generic stock photography, fabricated artist likenesses, or imagery that is only atmospheric.
- Tiny uppercase labels, low-contrast text, or typography that reads as luxury branding.
- Applying the same dark overlay to every image.
- Religious imagery without an authentic connection to the event.
- Any invented dates, artists, prices, sponsors, historical claims, or ticket benefits.

## Accessibility and language

- Target WCAG 2.2 AA contrast and interaction behavior.
- Use body text of at least 16 px, comfortable line height, and readable line lengths.
- Provide semantic heading order, visible keyboard focus, and interactive targets of at least 44 by 44 px.
- Do not rely on color alone to distinguish religious, musical, community, or ticketed programme items.
- Respect reduced-motion preferences and keep essential information available without animation.
- Mark page language as `pt-PT` and write visitor-facing content in Portuguese from Portugal ([ADR 20101](../decisions/20101-portuguese-only-public-pages.md)).
- Format dates, times, and currency, and write image alternative text, captions, and accessibility labels, for Portuguese from Portugal.
- Avoid fixed-height text containers: artist names, programme lines, and sponsor names vary in length and must be able to wrap.
- Write the feed heading, profile call to action, and loading or unavailable states in Portuguese. Give each post link an accessible name and its media a meaningful text alternative when available; do not invent image descriptions.
- Include Instagram captions only when approved. Do not make feed captions the only accessible description or source of essential event information, and do not alter organizer-authored captions automatically.
- Do not place essential text over uncontrolled photography without a reliable contrast treatment.

## Search discovery and sharing

The canonical host, metadata and crawler files, and structured-data approach are recorded in [ADR 20100](../decisions/20100-search-discovery-and-localized-urls.md); [ADR 20101](../decisions/20101-portuguese-only-public-pages.md) supersedes its language routes. The content requirements are:

- Help people find the official information about the Festas when they search for “Festas de Amiais de Baixo”. This is a goal, not a promise: search engines choose their own result titles and snippets, and no metadata guarantees indexing, a rich result, or a ranking.
- Confirm the official name of the Festas with the organizer before final copy. Use the confirmed name and location naturally in useful Portuguese content rather than repeating keywords unnaturally.
- Give each page a clear, accurate heading and summary in Portuguese, with accurate sharing previews.
- Keep essential event information visible in the page and easy to reach through links and headings; do not rely on text embedded in images or information available only after an interaction.
- Use accurate, descriptive link text and image alternatives. Add captions, dates, credits, and permissions only when confirmed.
- Use event-specific structured information only when the page visibly contains the same confirmed facts and the page meets the relevant search-engine eligibility rules. It must not be used to fill gaps or imply unconfirmed programme, prices, artists, or attendance details.

## Design review guidance

- Preserve existing design work as a reference; keep new directions separate and clearly labelled rather than overwriting the original.
- Establish shared visual styles and reusable patterns only for recurring, approved screens.
- Review complete page directions at 1440 px desktop and 390 px mobile, and check responsive behavior around 768 px.
- Include navigation, programme and ticket states, gallery behavior, keyboard focus, unavailable content, and the mobile menu in design reviews.
- Identify each image as Approved or Preview-only, or show `A confirmar` in place of a missing one; preserve its aspect ratio and define focal-point behavior.

### Earlier Figma design

[Festas Amiais de Baixo.pdf](Festas%20Amiais%20de%20Baixo.pdf) is a Figma export dated 2026-10-30; the editable `.fig` file beside it was not opened. It is Source material. The points below were checked against the PDF:

- It is a single 1440 px desktop frame with no History page, mobile layout, or design-system states. It alternates dark, red, and cream bands and uses capsule cards and a daily-ticket table. No statistic strips were found.
- Its header offers a PT, EN, and FR language selector, which predates [ADR 20101](../decisions/20101-portuguese-only-public-pages.md); the website is Portuguese only.
- Its event facts (end date, ticket prices, programme, and artists) are placeholders that differ from the current edition's poster and must not be reused. See the [conflicts in the 2027 poster record](2027-festas-poster.md#conflicts-with-other-project-material).
- If its information inventory is useful, retain it while reconsidering the composition.

## Poster observations and design hypotheses

The following working notes describe visual characteristics observed in the current edition's [2027 Festas poster](2027-festas-poster.md) and in the supplied posters in [public/posters/](../../public/posters/). They are visual references, not an authoritative event history, approved brand identity, or confirmation of dates, artists, sponsors, or other event facts. Check the original images before making final design decisions; filenames and year labels do not confirm event dates or programme details.

### Current edition poster

[2027_festas.png](2027_festas.png) is the poster of the current edition, so it is not part of the poster archive. The [2027 Festas poster record](2027-festas-poster.md) holds its transcription, measured palette, type matches, and open questions.

- It has a black field with neon glow and firework photography, a coral and teal two-colour title, white condensed dates, round numbered day badges, teal-ringed circular artist portraits, full-width date pills, and a wall of unlabelled logos on white cards.
- It is Source material: the dates, artists, and logos it shows are not Confirmed. The poster and the images on it are Approved for publication.
- Its black, coral, and teal look matches none of the palettes below and is nearest to _Arraial à Noite_. The organizer has approved this look as the identity of the website (see [Art direction to explore](#art-direction-to-explore)). Its pills, round badges, and glow fall under "Design to avoid" if overused on the website.

### Festas posters

These are the posters of previous editions that form the poster archive. The folder has no 2021 poster.

| Poster                                       | Working visual notes                                                                                                                        |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [2019](../../public/posters/2019_festas.png) | White field, purple and orange, fireworks, artist cut-outs, compact programme blocks, and a prominent stacked place-name.                   |
| [2020](../../public/posters/2020_festas.png) | Brick-red field, white display lettering, yellow line accents, angled date panels, fireworks, saint image, and a programme-led composition. |
| [2022](../../public/posters/2022_festas.png) | Orange and gold light, large white place-name, artist cut-outs (some monochrome), saint image, fireworks, and outlined programme blocks.    |
| [2023](../../public/posters/2023_festas.png) | Pale lilac and silver fireworks, red title, circular portraits, saint image near the title, and a dense three-column programme.             |
| [2024](../../public/posters/2024_festas.png) | Pink and coral fireworks, large condensed red title, black supporting type, framed artist cut-outs, and the saint in the title area.        |
| [2025](../../public/posters/2025_festas.png) | Teal and yellow palette, condensed title, circular portraits, fireworks, saint image, and a contained poster field.                         |
| [2026](../../public/posters/2026_festas.png) | Red, orange, and white palette, bold condensed title, circular portraits, fireworks, saint image, and a direct programme hierarchy.         |

### Feira Multissectorial posters

The same folder also holds Feira Multissectorial posters. The Feira Multissectorial is a separate local fair, not part of the Festas, so these posters are not part of the poster archive.

| Poster                                                      | Working visual notes                                                                                                                         |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| [2024](../../public/posters/2024_feira_multissectorial.png) | Navy field, red geometric panels, gold details, vertical type, and artist cut-outs.                                                          |
| [2025](../../public/posters/2025_feira_multissectorial.png) | Teal field, white type, sparse diagonal marks, and a digital-event treatment.                                                                |
| [2026](../../public/posters/2026_feira_multissectorial.png) | Coral and red field, oversized condensed title, simple illustrations, fireworks, and programme columns.                                      |
| [2027](../../public/posters/2027_feira_multissectorial.png) | Warm paper, civic red, charcoal, muted gold brush marks, distressed condensed type, line pictograms, and a locally printed-poster character. |

The 2027 Feira poster carries the Comissão de Festas 2027 logo, but it does not establish a Festas edition or date, and its programme, people, slogans, sectors, sponsors, and claims must not be transferred to the Festas without independent confirmation. The year in each Feira file name is one later than the dates printed on it (for example, `2024_feira_multissectorial.png` prints 1, 3, and 4 November 2023), so the file name appears to follow the year of the Comissão de Festas; treat it as unconfirmed.

### Patterns to consider

Across the reviewed Festas posters, including the current edition's, the working notes identify a prominent Amiais de Baixo name, strong programme hierarchy, celebratory marks such as fireworks, and images of artists and the saint. Color and composition change between editions, and no single palette recurs. These observations can inform design exploration, but they do not require a website to reproduce poster density or use the same motifs.

### Unapproved design hypothesis

Earlier working notes proposed **“Impresso em Amiais”**: a locally printed announcement turned into a calm digital publication, using oversized condensed type, a broad imperfect brush mark, warm paper, charcoal, civic red, and muted gold. It echoes the Feira Multissectorial 2027 poster rather than the current edition's. This remains an unapproved hypothesis; it does not replace the three art-direction explorations above or authorize transferring Feira-specific content to the Festas.

The following values and typefaces were recorded as digital experiments, not official identity specifications:

| Candidate                  | Working value    |
| -------------------------- | ---------------- |
| Light paper                | `#FFF8E8`        |
| Base paper                 | `#F2DEB6`        |
| Charcoal ink               | `#292B29`        |
| Civic red                  | `#B3261E`        |
| Strong red                 | `#8E1F18`        |
| Muted gold                 | `#D7A63B`        |
| Display type               | Barlow Condensed |
| Reading and interface type | Source Sans 3    |

The palette was digitally normalized from raster material and is not a print specification. Verify contrast, language coverage, and suitability against approved identity assets before adoption. Do not treat any candidate value or typeface as selected.

The Home and History pages still use these experiments: their [site.css](../../src/app/site.css) defines the paper, sand, ink, civic red, strong red, and gold values as tokens, and their [locale-document.tsx](../../src/components/locale-document.tsx) loads Barlow Condensed, Source Sans 3, and Lora (not in the table above; used for editorial text). These values describe what those pages use, not a selected identity.

The maintenance page follows the approved 2027 poster identity instead. Its [maintenance.css](../../src/app/maintenance.css) uses the poster's black, white, coral, and teal values: a coral glow (`#FE4D4C` at 42% opacity) from the top-left corner meets a teal glow (`#3AF3DC` at 32% opacity) from the bottom-right corner. The title "Amiais DE Baixo" sits on one line, with coral and teal glows behind its letters and a smaller uppercase "DE", as on the poster. Its [maintenance-document.tsx](../../src/components/maintenance-document.tsx) loads Montserrat for the title and Space Grotesk for all other text; neither is among the poster record's unconfirmed font matches. A looping `fireworks-js` animation plays behind the content, starting calmly and alternating longer calm stretches (4–7 s, one or two rockets per volley, 1.2–2.4 s gaps) with brief lively flurries (1.8–3.2 s, one to three rockets per volley, 300–650 ms gaps). Launch points at 20%, 50%, and 80% of the page width share that rhythm but independently randomize their volley timing, counts, and directions within 15° of vertical. Launches do not wait for earlier rockets to burst. The centre rockets burst 24–72 px above the logo's current top edge (clamped to the viewport top on short screens), rather than behind the title. A pill button fixed at the bottom left plays the track `public/marcha_de_amiais.wav` (loaded only on click, because browsers block autoplay), turns into a pause control while it plays, and offers a replay when the track ends. While the music plays, the automated fireworks are cleared at once and the show follows the song: each rocket launches 26 animation frames (about 433 ms) before its beat so that it bursts on it. [music-cues.mjs](../../scripts/music-cues.mjs) cuts the track into calm, verse, and chorus parts by how intense it sounds (onset density, brightness, and high-frequency shimmer, averaged over about nine beats) and treats everything after the last calm part as the finale; the plan for each part is in [march-cues.json](../../src/content/march-cues.json). A calm part fires one rocket every second beat with small warm bursts, a verse one or two per beat, a chorus about four per beat plus an offbeat rocket, with bigger bursts and teal accents, and the finale five rising to eight per beat in full-spectrum, large bursts, climbing to twelve over its last eight beats and ending with a closing salvo of fifteen on the last beat. Up to three rockets rise from the 20%, 50%, and 80% places at once and any further ones share the places in turn, leaving up to 80 ms apart. The parts hand over to each other: rockets build up over the six beats before a louder part, a silent beat precedes a jump of two parts or more, a salvo of six (chorus) or nine (finale) opens the louder part, and a quieter part fades in over four beats. Pausing or finishing the music returns to the automated show with its own look. The fireworks themselves have no pause control, and they do not run when reduced motion is requested, while the music button still works.

### Visual reference guardrails

- Do not infer event facts from a poster filename, year, layout, image, or slogan.
- Keep Festas and Feira Multissectorial content distinct.
- Treat the saint and other devotional imagery as meaningful content, not decoration.
- Prefer approved local documentary imagery over generic stock imagery; identify unknown image sources and captions as `A confirmar`.
- Preserve information hierarchy while improving screen readability; do not reproduce dense poster layouts literally.
- Keep design interpretations visibly separate from organizer-confirmed information and approved identity.

## Content integrity and open inputs

Factual material visible in posters, photographs, drafts, or earlier designs is Source material, and none of it is Confirmed until the organizer verifies it ([documentation guide](../README.md#source-of-truth-boundaries)). That includes dates, edition, duration, artists, prices, ticket benefits, sponsors, statistics, addresses, contacts, religious programme details, and historical claims, and everything printed on the [2027 Festas poster](2027-festas-poster.md). Show `A confirmar` in place of missing, unconfirmed, or unapproved information rather than plausible-sounding copy.

The following inputs remain open in the current project material:

- Official name of the Festas, edition, and location. The organizer has Confirmed the 2027 dates (29 January to 2 February 2027) and the dedication "Festa em Honra do Mártir São Sebastião" (see the [poster record](2027-festas-poster.md#open-items-for-the-organizer)).
- Confirmed programme, artists, ticket options and prices, and purchase method. The poster prints a programme and artists but no ticket options or prices.
- Approved history in Portuguese.
- Logo or existing identity assets. A 200 × 200 px [logo.jpg](../../public/logo.jpg) of the Comissão de Festas 2027 logo is in the repository and is Approved for publication; its original file is `A confirmar`.
- Year, caption, credit, and source for the photographs, including the artist portraits and saint image on the 2027 poster. The organizer has approved the committed photographs for publication.
- Confirmed sponsors, institutional partners, contacts, social links, and map location. The 2027 poster's logo wall is unlabelled, so which logos are sponsors and which are institutional partners is `A confirmar`.
- Official Instagram account username and profile URL; confirm that it is a professional account and that its owner can authorize API access. Account status and authorization are `A confirmar`.
- The organizer responsible for Meta app access and ongoing token maintenance.
- Accessibility details for the venue and ceremonies.
- Restyling the Home and History pages with the approved 2027 poster identity, and the poster designer's actual fonts and licences.
