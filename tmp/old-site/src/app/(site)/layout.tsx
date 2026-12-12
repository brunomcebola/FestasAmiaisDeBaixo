import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@/app/site.css";
import { LocaleDocument } from "@/components/locale-document";
import { SITE_ORIGIN } from "@/content/metadata";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_ORIGIN),
  applicationName: "Festas de Amiais de Baixo",
};

export default function PortugueseLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <LocaleDocument lang="pt-PT">{children}</LocaleDocument>;
}
