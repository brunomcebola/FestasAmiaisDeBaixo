import type { Metadata } from "next";
import { ANNOUNCEMENT_COPY, EVENT_NAME } from "@/content/announcement";
import { type Locale, type PageKey, ROUTES } from "@/content/routes";
import { getSiteCopy } from "@/content/site-copy";

export const SITE_ORIGIN = "https://festasamiaisdebaixo.pt";

export function getPageMetadata(locale: Locale, page: PageKey): Metadata {
  const copy = getSiteCopy(locale);
  const title =
    page === "home"
      ? copy.siteName
      : `${copy.historyPageTitle} | ${copy.siteName}`;
  const description =
    page === "home"
      ? "Informação sobre a celebração em Amiais de Baixo. Datas, programa e detalhes práticos: a confirmar."
      : "A história das festas em Amiais de Baixo. Informação histórica aprovada: conteúdo necessário.";

  return {
    title,
    description,
    alternates: {
      canonical: ROUTES[locale][page],
    },
    openGraph: {
      type: "website",
      title,
      description,
      url: new URL(ROUTES[locale][page], SITE_ORIGIN),
      siteName: copy.siteName,
      locale: "pt_PT",
    },
  };
}

export function getMaintenanceMetadata(): Metadata {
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
