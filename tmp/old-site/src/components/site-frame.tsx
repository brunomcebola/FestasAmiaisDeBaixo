import type { ReactNode } from "react";
import { type Locale, type PageKey } from "@/content/routes";
import { getSiteCopy } from "@/content/site-copy";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

interface SiteFrameProps {
  locale: Locale;
  page: PageKey;
  children: ReactNode;
}

export function SiteFrame({ locale, page, children }: SiteFrameProps) {
  const copy = getSiteCopy(locale);

  return (
    <>
      <a className="skip-link" href="#main-content">
        {copy.skipToContent}
      </a>
      <SiteHeader locale={locale} page={page} />
      <main id="main-content">{children}</main>
      <SiteFooter locale={locale} />
    </>
  );
}
