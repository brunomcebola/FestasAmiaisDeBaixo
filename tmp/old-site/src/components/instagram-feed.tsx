"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import type { Locale } from "@/content/routes";
import { getSiteCopy } from "@/content/site-copy";
import { isInstagramFeedResponse, type InstagramPost } from "@/lib/instagram";

type FeedState =
  | { status: "loading" }
  | { status: "not-configured" }
  | { status: "unavailable" }
  | { status: "loaded"; posts: InstagramPost[] };

interface InstagramFeedProps {
  locale: Locale;
  enabled: boolean;
  profileUrl: string | null;
}

export function InstagramFeed({
  locale,
  enabled,
  profileUrl,
}: InstagramFeedProps) {
  const copy = getSiteCopy(locale);
  const shouldFetch = enabled && profileUrl !== null;
  const [state, setState] = useState<FeedState>(() =>
    shouldFetch ? { status: "loading" } : { status: "not-configured" },
  );

  useEffect(() => {
    if (!shouldFetch) {
      return;
    }

    const controller = new AbortController();

    async function loadPosts() {
      try {
        const response = await fetch("/api/instagram", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Instagram feed returned HTTP ${response.status}.`);
        }

        const payload: unknown = await response.json();
        if (!isInstagramFeedResponse(payload)) {
          throw new Error("Instagram feed returned an invalid response.");
        }

        setState({ status: "loaded", posts: payload.posts });
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        console.error("Instagram feed could not be loaded.", error);
        setState({ status: "unavailable" });
      }
    }

    void loadPosts();
    return () => controller.abort();
  }, [shouldFetch]);

  return (
    <section
      className="instagram-section"
      id="instagram"
      aria-labelledby="instagram-heading"
    >
      <div className="instagram-section__heading">
        <p className="eyebrow">{copy.instagramEyebrow}</p>
        <h2 id="instagram-heading">{copy.instagramTitle}</h2>
        <p>{copy.instagramIntro}</p>
      </div>

      <div className="instagram-section__content" aria-live="polite">
        {state.status === "loading" && <p>{copy.instagramLoading}</p>}
        {state.status === "not-configured" && (
          <p>{copy.instagramNotConfigured}</p>
        )}
        {state.status === "unavailable" && <p>{copy.instagramUnavailable}</p>}
        {state.status === "loaded" && state.posts.length === 0 && (
          <p>{copy.instagramNoPosts}</p>
        )}
        {state.status === "loaded" && state.posts.length > 0 && (
          <ul className="instagram-section__posts">
            {state.posts.map((post, index) => (
              <li key={post.id}>
                <a
                  href={post.permalink}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${copy.instagramPostLink} ${index + 1}`}
                >
                  {post.imageUrl ? (
                    <Image
                      src={post.imageUrl}
                      alt=""
                      width={640}
                      height={640}
                      sizes="(max-width: 700px) 80vw, 18vw"
                    />
                  ) : (
                    <span>{copy.instagramPostLink}</span>
                  )}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>

      {profileUrl ? (
        <a
          className="text-link"
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {copy.instagramProfileLink}
        </a>
      ) : (
        <p className="content-placeholder">{copy.instagramProfileMissing}</p>
      )}
    </section>
  );
}
