import { LOCALES, ROUTES } from "@/content/routes";

// Change this value in a pull request to switch maintenance mode on or off.
export const MAINTENANCE_ENABLED = true;

export const MAINTENANCE_PATH = "/manutencao/";

const SITE_PATHS = LOCALES.flatMap((locale) => Object.values(ROUTES[locale]));

const PASSTHROUGH_PATHS = [
  "/logo.jpg",
  "/image.png",
  "/robots.txt",
  "/sitemap.xml",
  "/_next/*",
  "/media/*",
  "/photos/*",
  "/posters/*",
  "/api/*",
];

export function getRedirectRules(enabled = MAINTENANCE_ENABLED): string {
  const rules = enabled
    ? [
        `/ ${MAINTENANCE_PATH} 200`,
        ...PASSTHROUGH_PATHS.map(
          (path) => `${path} ${path.replace("*", ":splat")} 200`,
        ),
        "/* / 302",
      ]
    : [`${MAINTENANCE_PATH} / 302`];

  return `${rules.join("\n")}\n`;
}

export function getSitemapPaths(enabled = MAINTENANCE_ENABLED): string[] {
  return enabled ? ["/"] : SITE_PATHS;
}
