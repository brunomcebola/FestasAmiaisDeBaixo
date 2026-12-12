import { describe, expect, it } from "vitest";
import { getRedirectRules, getSitemapPaths } from "@/content/maintenance";

describe("maintenance mode", () => {
  it("serves maintenance at the root and redirects other pages there", () => {
    const rules = getRedirectRules(true).trim().split("\n");
    expect(rules[0]).toBe("/ /manutencao/ 200");
    expect(rules.at(-1)).toBe("/* / 302");
    expect(getSitemapPaths(true)).toEqual(["/"]);
  });

  it("preserves assets and machine endpoints before the page catch-all", () => {
    const rules = getRedirectRules(true).trim().split("\n");
    expect(rules.slice(1, -1)).toEqual([
      "/logo.jpg /logo.jpg 200",
      "/image.png /image.png 200",
      "/robots.txt /robots.txt 200",
      "/sitemap.xml /sitemap.xml 200",
      "/_next/* /_next/:splat 200",
      "/media/* /media/:splat 200",
      "/photos/* /photos/:splat 200",
      "/posters/* /posters/:splat 200",
      "/api/* /api/:splat 200",
    ]);
  });

  it("sends visitors from the maintenance page home when disabled", () => {
    expect(getRedirectRules(false)).toBe("/manutencao/ / 302\n");
    expect(getSitemapPaths(false)).toEqual(["/", "/historia/"]);
  });
});
