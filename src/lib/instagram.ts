export interface InstagramPost {
  id: string;
  permalink: string;
  imageUrl: string | null;
}

export interface InstagramFeedResponse {
  posts: InstagramPost[];
}

interface InstagramApiMedia {
  id: string;
  permalink: string;
  media_url?: string;
  thumbnail_url?: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isHttpsUrl(value: unknown): value is string {
  if (typeof value !== "string") {
    return false;
  }

  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function isInstagramPermalink(value: unknown): value is string {
  if (!isHttpsUrl(value)) {
    return false;
  }

  const hostname = new URL(value).hostname;
  return hostname === "instagram.com" || hostname === "www.instagram.com";
}

export function isInstagramMediaUrl(value: unknown): value is string {
  if (!isHttpsUrl(value)) {
    return false;
  }

  const hostname = new URL(value).hostname;
  return ["cdninstagram.com", "fbcdn.net", "fbsbx.com"].some(
    (domain) => hostname === domain || hostname.endsWith(`.${domain}`),
  );
}

export function parseInstagramApiPayload(
  value: unknown,
): InstagramFeedResponse | null {
  if (!isRecord(value) || !Array.isArray(value.data)) {
    return null;
  }

  const posts: InstagramPost[] = [];

  for (const item of value.data.slice(0, 5)) {
    if (
      !isRecord(item) ||
      typeof item.id !== "string" ||
      !isInstagramPermalink(item.permalink)
    ) {
      return null;
    }

    const mediaCandidate = item.media_url ?? item.thumbnail_url;
    if (mediaCandidate !== undefined && !isInstagramMediaUrl(mediaCandidate)) {
      return null;
    }

    posts.push({
      id: item.id,
      permalink: item.permalink,
      imageUrl: typeof mediaCandidate === "string" ? mediaCandidate : null,
    });
  }

  return { posts };
}

export function isInstagramFeedResponse(
  value: unknown,
): value is InstagramFeedResponse {
  if (
    !isRecord(value) ||
    !Array.isArray(value.posts) ||
    value.posts.length > 5
  ) {
    return false;
  }

  return value.posts.every(
    (post): post is InstagramPost =>
      isRecord(post) &&
      typeof post.id === "string" &&
      isInstagramPermalink(post.permalink) &&
      (post.imageUrl === null || isInstagramMediaUrl(post.imageUrl)),
  );
}

export function getInstagramFeedEnabled(value: string | undefined): boolean {
  if (value === undefined || value === "" || value === "false") {
    return false;
  }

  if (value === "true") {
    return true;
  }

  throw new Error(
    'NEXT_PUBLIC_INSTAGRAM_FEED_ENABLED must be either "true" or "false".',
  );
}

export function getInstagramProfileUrl(
  value: string | undefined,
): string | null {
  if (value === undefined || value.trim() === "") {
    return null;
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(
      "NEXT_PUBLIC_INSTAGRAM_PROFILE_URL must be a valid HTTPS Instagram profile URL.",
    );
  }

  if (
    url.protocol !== "https:" ||
    (url.hostname !== "instagram.com" &&
      url.hostname !== "www.instagram.com") ||
    url.username !== "" ||
    url.password !== "" ||
    url.pathname === "/"
  ) {
    throw new Error(
      "NEXT_PUBLIC_INSTAGRAM_PROFILE_URL must point to an Instagram profile.",
    );
  }

  url.search = "";
  url.hash = "";
  url.pathname = `${url.pathname.replace(/\/+$/, "")}/`;
  return url.toString();
}

export function parseInstagramApiMedia(
  value: unknown,
): InstagramApiMedia | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !isInstagramPermalink(value.permalink)
  ) {
    return null;
  }

  return {
    id: value.id,
    permalink: value.permalink,
    ...(typeof value.media_url === "string" && {
      media_url: value.media_url,
    }),
    ...(typeof value.thumbnail_url === "string" && {
      thumbnail_url: value.thumbnail_url,
    }),
  };
}
