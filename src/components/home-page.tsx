import Image from "next/image";
import { FireworksBackground } from "@/components/fireworks-background";
import {
  ANNOUNCEMENT_COPY,
  EVENT,
  getEditionDates,
} from "@/content/announcement";

export function HomePage() {
  const copy = ANNOUNCEMENT_COPY;
  const dates = getEditionDates();

  return (
    <>
      <FireworksBackground />
      <a className="skip-link" href="#main-content">
        {copy.skipToContent}
      </a>
      <main className="home" id="main-content" tabIndex={-1}>
        <div className="home__content">
          <Image
            className="home__logo"
            src="/logo.jpg"
            alt={copy.logoAlt}
            width={200}
            height={200}
            preload
          />
          <h1 className="home__title">
            <span className="home__title-accent">{EVENT.titleAccent}</span>{" "}
            <span className="home__title-rest">
              <span className="home__title-connector">
                {EVENT.titleConnector}
              </span>{" "}
              {EVENT.titleRest}
            </span>
          </h1>
          <p className="home__dedication">{copy.dedication}</p>
          <p className="home__dates">
            <span className="visually-hidden">{copy.datesLabel}: </span>
            <time dateTime={EVENT.startDate}>{dates.start}</time>{" "}
            {copy.dateSeparator}{" "}
            <time dateTime={EVENT.endDate}>{dates.end}</time>
          </p>
          <nav className="home__socials" aria-label={copy.socialNavigation}>
            {EVENT.socialLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.name}
              </a>
            ))}
          </nav>
        </div>
      </main>
    </>
  );
}
