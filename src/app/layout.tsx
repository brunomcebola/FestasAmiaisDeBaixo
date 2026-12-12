import type { ReactNode } from "react";
import "@/app/site.css";
import { SiteDocument } from "@/components/site-document";
import { getSiteMetadata } from "@/content/metadata";

export const metadata = getSiteMetadata();

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return <SiteDocument>{children}</SiteDocument>;
}
