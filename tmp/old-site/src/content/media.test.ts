import { describe, expect, it } from "vitest";
import { ARCHIVE_POSTERS, RIBBON_PHOTOS } from "@/content/media";

describe("preview media", () => {
  it("gives every photograph and poster a Portuguese description", () => {
    expect(RIBBON_PHOTOS.length).toBeGreaterThan(0);
    expect(ARCHIVE_POSTERS.length).toBeGreaterThan(0);

    for (const image of [...RIBBON_PHOTOS, ...ARCHIVE_POSTERS]) {
      expect(image.alt.trim().length).toBeGreaterThan(0);
    }
  });

  it("keeps the separate fair posters out of the celebration archive", () => {
    expect(
      ARCHIVE_POSTERS.every((poster) => !poster.src.includes("feira")),
    ).toBe(true);
  });
});
