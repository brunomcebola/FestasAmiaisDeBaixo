import { describe, expect, it } from "vitest";
import {
  getInstagramFeedEnabled,
  getInstagramProfileUrl,
  isInstagramFeedResponse,
  parseInstagramApiPayload,
} from "@/lib/instagram";

describe("Instagram configuration", () => {
  it("leaves the feed disabled until explicitly enabled", () => {
    expect(getInstagramFeedEnabled(undefined)).toBe(false);
    expect(getInstagramFeedEnabled("false")).toBe(false);
    expect(getInstagramFeedEnabled("true")).toBe(true);
  });

  it("normalizes only HTTPS Instagram profile URLs", () => {
    expect(
      getInstagramProfileUrl("https://www.instagram.com/example.event"),
    ).toBe("https://www.instagram.com/example.event/");
    expect(() => getInstagramProfileUrl("https://example.com/account")).toThrow(
      /must point to an Instagram profile/,
    );
  });
});

describe("Instagram feed payloads", () => {
  it("keeps at most five safe posts and omits captions", () => {
    const payload = {
      data: Array.from({ length: 6 }, (_, index) => ({
        id: `post-${index}`,
        permalink: `https://www.instagram.com/p/${index}/`,
        media_url: `https://scontent.cdninstagram.com/post-${index}.jpg`,
        caption: "Unapproved caption",
      })),
    };

    const feed = parseInstagramApiPayload(payload);

    expect(feed?.posts).toHaveLength(5);
    expect(feed?.posts[0]).toEqual({
      id: "post-0",
      permalink: "https://www.instagram.com/p/0/",
      imageUrl: "https://scontent.cdninstagram.com/post-0.jpg",
    });
    expect(feed?.posts[0]).not.toHaveProperty("caption");
  });

  it("rejects unsafe post and media URLs", () => {
    expect(
      isInstagramFeedResponse({
        posts: [
          {
            id: "post-1",
            permalink: "https://example.com/post",
            imageUrl: "https://scontent.cdninstagram.com/post.jpg",
          },
        ],
      }),
    ).toBe(false);

    expect(
      isInstagramFeedResponse({
        posts: [
          {
            id: "post-1",
            permalink: "https://www.instagram.com/p/1/",
            imageUrl: "javascript:alert(1)",
          },
        ],
      }),
    ).toBe(false);
  });
});
