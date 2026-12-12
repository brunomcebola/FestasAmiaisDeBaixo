import {
  isInstagramMediaUrl,
  parseInstagramApiMedia,
  type InstagramFeedResponse,
  type InstagramPost,
} from "../src/lib/instagram";

interface Env {
  ASSETS: Fetcher;
  INSTAGRAM_USER_ID?: string;
  INSTAGRAM_ACCESS_TOKEN?: string;
}

interface InstagramApiPayload {
  data: unknown[];
}

const CACHE_SECONDS = 300;
const INSTAGRAM_API_VERSION = "v27.0";
const INSTAGRAM_FIELDS =
  "id,media_type,media_url,permalink,thumbnail_url,timestamp";

function jsonResponse(
  body: unknown,
  status: number,
  cacheSeconds = 0,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control":
        cacheSeconds > 0 ? `public, max-age=${cacheSeconds}` : "no-store",
    },
  });
}

function isInstagramApiPayload(value: unknown): value is InstagramApiPayload {
  return (
    typeof value === "object" &&
    value !== null &&
    "data" in value &&
    Array.isArray(value.data)
  );
}

function toFeedResponse(media: unknown[]): InstagramFeedResponse | null {
  const posts: InstagramPost[] = [];

  for (const item of media.slice(0, 5)) {
    const parsed = parseInstagramApiMedia(item);
    if (!parsed) {
      return null;
    }

    const candidate = parsed.media_url ?? parsed.thumbnail_url ?? null;
    if (candidate !== null && !isInstagramMediaUrl(candidate)) {
      return null;
    }

    posts.push({
      id: parsed.id,
      permalink: parsed.permalink,
      imageUrl: candidate,
    });
  }

  return { posts };
}

async function getInstagramFeed(
  request: Request,
  env: Env,
  ctx: ExecutionContext,
): Promise<Response> {
  const userId = env.INSTAGRAM_USER_ID?.trim();
  const accessToken = env.INSTAGRAM_ACCESS_TOKEN?.trim();

  if (!userId || !/^\d+$/.test(userId) || !accessToken) {
    console.error(
      "Instagram feed is not configured with an account and token.",
    );
    return jsonResponse({ error: "feed_not_configured" }, 503);
  }

  const cacheKey = new Request(new URL("/api/instagram", request.url), {
    method: "GET",
  });
  const cache = caches.default;
  const cachedResponse = await cache.match(cacheKey);
  if (cachedResponse) {
    return cachedResponse;
  }

  const apiUrl = new URL(
    `https://graph.instagram.com/${INSTAGRAM_API_VERSION}/${userId}/media`,
  );
  apiUrl.searchParams.set("fields", INSTAGRAM_FIELDS);
  apiUrl.searchParams.set("limit", "5");
  apiUrl.searchParams.set("access_token", accessToken);

  let upstreamResponse: Response;
  try {
    upstreamResponse = await fetch(apiUrl, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
  } catch (error) {
    console.error("Instagram API request failed.", error);
    return jsonResponse({ error: "feed_upstream_unavailable" }, 502);
  }

  if (!upstreamResponse.ok) {
    console.error(
      "Instagram API returned an unsuccessful response.",
      upstreamResponse.status,
    );
    return jsonResponse({ error: "feed_upstream_error" }, 502);
  }

  let payload: unknown;
  try {
    payload = await upstreamResponse.json();
  } catch (error) {
    console.error("Instagram API returned invalid JSON.", error);
    return jsonResponse({ error: "feed_invalid_response" }, 502);
  }

  if (!isInstagramApiPayload(payload)) {
    console.error("Instagram API response did not contain a media list.");
    return jsonResponse({ error: "feed_invalid_response" }, 502);
  }

  const feed = toFeedResponse(payload.data);
  if (!feed) {
    console.error("Instagram API media did not match the expected feed shape.");
    return jsonResponse({ error: "feed_invalid_response" }, 502);
  }

  const response = jsonResponse(feed, 200, CACHE_SECONDS);
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}

export default {
  async fetch(request, env, ctx) {
    if (new URL(request.url).pathname === "/api/instagram") {
      if (request.method !== "GET") {
        return new Response(null, { status: 405, headers: { Allow: "GET" } });
      }
      return getInstagramFeed(request, env, ctx);
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
