"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ROUTES, type Locale, type PageKey } from "@/content/routes";
import { getSiteCopy } from "@/content/site-copy";

interface SiteHeaderProps {
  locale: Locale;
  page: PageKey;
}

export function SiteHeader({ locale, page }: SiteHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const copy = getSiteCopy(locale);
  const menuId = `site-menu-${locale}`;

  function closeMenuOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && isOpen) {
      setIsOpen(false);
      menuButtonRef.current?.focus();
    }
  }

  const homePath = ROUTES[locale].home;
  const navigationLinks = [
    {
      href: ROUTES[locale].history,
      label: copy.navHistory,
      current: page === "history",
    },
    {
      href: `${homePath}#programme`,
      label: copy.navProgramme,
      current: false,
    },
    {
      href: `${homePath}#artists`,
      label: copy.navArtists,
      current: false,
    },
    {
      href: `${homePath}#information`,
      label: copy.navInformation,
      current: false,
    },
  ];

  return (
    <header className="site-header" onKeyDown={closeMenuOnEscape}>
      <div className="site-header__inner">
        <a
          className="site-header__brand"
          href={homePath}
          aria-label={copy.siteName}
        >
          <span className="site-header__brand-name">{copy.brandName}</span>
          <span className="site-header__brand-subtitle">
            {copy.brandSubtitle}
          </span>
        </a>
        <button
          ref={menuButtonRef}
          className="site-header__menu-button"
          type="button"
          aria-expanded={isOpen}
          aria-controls={menuId}
          onClick={() => setIsOpen((open) => !open)}
        >
          <span>{isOpen ? copy.menuClose : copy.menuOpen}</span>
          <span className="site-header__menu-icon" aria-hidden="true" />
        </button>
        <div className="site-header__panel" id={menuId} data-open={isOpen}>
          <nav
            className="site-header__navigation"
            aria-label={copy.primaryNavigation}
            data-open={isOpen}
          >
            <ul className="site-header__links">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={link.current ? "page" : undefined}
                    onClick={() => setIsOpen(false)}
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="site-header__ticket-status">
            <span>{copy.navTickets}</span>
            <strong>{copy.datesPlaceholder}</strong>
          </div>
        </div>
      </div>
    </header>
  );
}
