# Changelog

This file contains a curated list of notable changes for each version of the project.

## 1.0.0 (2026-12-12)

**<ins>[feat] Add the initial landing page with interactive fireworks (#3) ([**e3e107b3**](https://github.com/brunomcebola/FestasAmiaisDeBaixo/commit/e3e107b31dfa889b2463d2f72b07b674a56b4274)):</ins>**

- Implement the initial Portuguese (pt-PT) landing page at / with the
official commission logo, Amiais de Baixo branding, and dedication to
Saint Sebastian.
- Display the 2027 festival dates, 29 January to 2 February, with
Portuguese month names, UTC-safe formatting, and semantic time elements.
- Add a responsive, centered layout with Montserrat and Space Grotesk
typography, coral and teal neon headings, and a dark gradient
background.
- Introduce a silent fireworks-js background with three launch
positions, independently timed random volleys, alternating calm and
lively phases, and fading particle effects.
- Add immediate fireworks bursts at clicks on empty background without
interfering with clicks on the logo, text, or social links.
- Respect live reduced-motion preference changes, skip launches while
the tab is hidden, and clean up animation timers, event listeners, and
canvas content on unmount.
- Link to the official Instagram and Facebook profiles in new tabs with
noopener and noreferrer protection.
- Provide a skip-to-content link, visible keyboard focus styles,
accessible navigation labels, decorative animation hiding, and minimum
44-pixel social-link targets.
- Configure the page title, description, canonical URL, favicon,
Portuguese Open Graph metadata, robots rules, and a root-only sitemap
for festasamiaisdebaixo.pt.
- Send unknown addresses back to / through the exported 404 page using
an immediate HTML refresh that works without JavaScript.
- Set up the Next.js, React, TypeScript, and pnpm project with static
export and scripts for development, builds, linting, type checking,
formatting, and tests.
- Add Cloudflare Workers Static Assets and Vite configuration that
packages the static export, with trailing-slash HTML handling and the
404 page as fallback.
- Include the commission logo used on the page and as the favicon.
- Add Vitest and Testing Library tests covering page content, social
links, keyboard access, fireworks cadence and click handling, cleanup,
reduced motion, and hidden tabs.
- Update the project documentation, glossary, design brief, and
architecture decisions to describe the landing-page-only scope and
supersede maintenance mode.
