import type { Metadata } from "next";
import { ANNOUNCEMENT_COPY, EVENT_NAME } from "@/content/announcement";

export const SITE_ORIGIN = "https://festasamiaisdebaixo.pt";

export function getSiteMetadata(): Metadata {
  const description = `${ANNOUNCEMENT_COPY.dedication}.`;

  return {
    metadataBase: new URL(SITE_ORIGIN),
    title: EVENT_NAME,
    description,
    applicationName: EVENT_NAME,
    icons: { icon: "/logo.jpg" },
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      title: EVENT_NAME,
      description,
      url: "/",
      siteName: EVENT_NAME,
      locale: "pt_PT",
    },
  };
}
