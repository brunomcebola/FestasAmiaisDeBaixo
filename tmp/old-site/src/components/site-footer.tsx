import { ROUTES, type Locale } from "@/content/routes";
import { getSiteCopy } from "@/content/site-copy";

interface SiteFooterProps {
  locale: Locale;
}

export function SiteFooter({ locale }: SiteFooterProps) {
  const copy = getSiteCopy(locale);

  return (
    <footer className="site-footer">
      <div className="site-footer__main">
        <div className="site-footer__identity">
          <a
            className="site-footer__brand"
            href={ROUTES[locale].home}
            aria-label={copy.siteName}
          >
            {copy.brandName}
          </a>
          <p>{copy.brandSubtitle}</p>
        </div>
        <nav aria-label={copy.footerNavigation}>
          <h2>{copy.footerNavigation}</h2>
          <ul className="site-footer__links">
            <li>
              <a href={ROUTES[locale].home}>{copy.navHome}</a>
            </li>
            <li>
              <a href={ROUTES[locale].history}>{copy.navHistory}</a>
            </li>
            <li>
              <a href={`${ROUTES[locale].home}#programme`}>
                {copy.navProgramme}
              </a>
            </li>
            <li>
              <a href={`${ROUTES[locale].home}#information`}>
                {copy.navInformation}
              </a>
            </li>
          </ul>
        </nav>
        <div className="site-footer__information">
          <h2>{copy.navInformation}</h2>
          <p>{copy.locationValue}</p>
          <p>
            {copy.datesLabel}: {copy.datesPlaceholder}
          </p>
          <a href={`${ROUTES[locale].home}#instagram`}>{copy.instagramTitle}</a>
        </div>
      </div>
      <p className="site-footer__legal">{copy.footerLegal}</p>
    </footer>
  );
}
