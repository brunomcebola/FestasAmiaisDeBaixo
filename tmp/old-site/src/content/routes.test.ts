import { describe, expect, it } from "vitest";
import { ROUTES } from "@/content/routes";

describe("Portuguese routes", () => {
  it("keeps the approved Home and History paths", () => {
    expect(ROUTES).toEqual({
      pt: { home: "/", history: "/historia/" },
    });
  });
});
