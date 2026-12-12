import type { MetadataRoute } from "next";
import { SITE_ORIGIN } from "@/content/metadata";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: new URL("/", SITE_ORIGIN).toString() }];
}
