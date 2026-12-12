import Image from "next/image";
import "@/app/home.css";
import { getSiteCopy } from "@/content/site-copy";
import { ROUTES, type Locale } from "@/content/routes";
import { ARCHIVE_POSTERS, HERO_IMAGE, RIBBON_PHOTOS } from "@/content/media";
import {
  getInstagramFeedEnabled,
  getInstagramProfileUrl,
} from "@/lib/instagram";
import { InstagramFeed } from "@/components/instagram-feed";
import { PhotoRibbon } from "@/components/photo-ribbon";
import { SiteFrame } from "@/components/site-frame";

interface HomePageProps {
  locale: Locale;
}

export function HomePage({ locale }: HomePageProps) {
  const copy = getSiteCopy(locale);
  const photos = RIBBON_PHOTOS.map((photo) => ({
    src: photo.src,
    width: photo.width,
    height: photo.height,
    alt: photo.alt,
  }));
  const programmeCategories = [
    copy.programmeFaithLabel,
    copy.programmeCommunityLabel,
    copy.programmeMusicLabel,
  ];
  const practicalDetails = [
    { title: copy.locationLabel, value: copy.locationValue },
    {
      title: copy.practicalAccessibilityLabel,
      value: copy.practicalAccessPlaceholder,
    },
    {
      title: copy.practicalTransportLabel,
      value: copy.practicalTransportPlaceholder,
    },
    {
      title: copy.practicalContactLabel,
      value: copy.practicalContactPlaceholder,
    },
  ];
  const instagramEnabled = getInstagramFeedEnabled(
    process.env.NEXT_PUBLIC_INSTAGRAM_FEED_ENABLED,
  );
  const instagramProfileUrl = getInstagramProfileUrl(
    process.env.NEXT_PUBLIC_INSTAGRAM_PROFILE_URL,
  );

  return (
    <SiteFrame locale={locale} page="home">
      <section className="home-hero" aria-labelledby="home-heading">
        <Image
          className="home-hero__image"
          src={HERO_IMAGE}
          alt=""
          fill
          priority
          sizes="100vw"
        />
        <div className="home-hero__scrim" aria-hidden="true" />
        <div className="home-hero__inner">
          <p className="home-hero__kicker">{copy.brandSubtitle}</p>
          <h1 id="home-heading">{copy.siteName}</h1>
          <p className="home-hero__intro">{copy.heroIntro}</p>
          <dl className="home-hero__details">
            <div>
              <dt>{copy.datesLabel}</dt>
              <dd>{copy.datesPlaceholder}</dd>
            </div>
            <div>
              <dt>{copy.locationLabel}</dt>
              <dd>{copy.locationValue}</dd>
            </div>
          </dl>
          <div className="home-hero__actions">
            <a className="button button--primary" href="#tickets">
              {copy.heroTicketLink}
            </a>
            <a className="button home-hero__programme" href="#programme">
              {copy.programmeLink}
            </a>
          </div>
        </div>
      </section>

      <PhotoRibbon
        photos={photos}
        label={copy.photoRibbonBeforeLabel}
        pauseLabel={copy.pausePhotos}
        resumeLabel={copy.resumePhotos}
        direction="left"
      />

      <section
        className="history-preview"
        aria-labelledby="history-preview-heading"
      >
        <div className="history-preview__inner">
          <p className="eyebrow">{copy.historyEyebrow}</p>
          <h2 className="editorial-heading" id="history-preview-heading">
            {copy.historyTitle}
          </h2>
          <div className="history-preview__body">
            <p>{copy.historyPlaceholder}</p>
            <p>{copy.heroIntro}</p>
          </div>
          <a className="button button--outline" href={ROUTES[locale].history}>
            {copy.historyLink}
          </a>
        </div>
      </section>

      <PhotoRibbon
        photos={photos.slice().reverse()}
        label={copy.photoRibbonAfterLabel}
        pauseLabel={copy.pausePhotos}
        resumeLabel={copy.resumePhotos}
        direction="right"
      />

      <section
        className="artists-section"
        id="artists"
        aria-labelledby="artists-heading"
      >
        <div className="section-heading">
          <p className="eyebrow">{copy.artistsEyebrow}</p>
          <h2 id="artists-heading">{copy.artistsTitle}</h2>
          <p>{copy.artistsPlaceholder}</p>
        </div>
        <div className="artists-section__rows">
          <article className="artist-row">
            <div className="artist-row__portrait" aria-hidden="true" />
            <div className="artist-row__details">
              <p>
                {copy.datesLabel}: {copy.datesPlaceholder}
              </p>
              <h3>{copy.artistsPlaceholder}</h3>
              <p>{copy.ticketsPlaceholder}</p>
            </div>
          </article>
          {[0, 1, 2].map((index) => (
            <div
              className="artist-row artist-row--unfilled"
              key={index}
              aria-hidden="true"
            >
              <div className="artist-row__portrait" />
              <div className="artist-row__lines">
                <span />
                <span />
                <span />
              </div>
            </div>
          ))}
        </div>
      </section>

      <section
        className="tickets-section"
        id="tickets"
        aria-labelledby="tickets-heading"
      >
        <div className="tickets-section__inner">
          <p className="eyebrow">{copy.ticketsEyebrow}</p>
          <h2 id="tickets-heading">{copy.ticketsTitle}</h2>
          <div className="tickets-section__grid">
            <div className="tickets-section__feature">
              <p>{copy.navTickets}</p>
              <strong>{copy.datesPlaceholder}</strong>
              <p>{copy.ticketsPlaceholder}</p>
            </div>
            <div className="tickets-section__options">
              <h3>{copy.ticketOptionsTitle}</h3>
              <table>
                <thead>
                  <tr>
                    <th scope="col">{copy.ticketDateLabel}</th>
                    <th scope="col">{copy.ticketPriceLabel}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>{copy.datesPlaceholder}</td>
                    <td>{copy.datesPlaceholder}</td>
                  </tr>
                </tbody>
              </table>
              <p>{copy.ticketsPlaceholder}</p>
            </div>
          </div>
        </div>
      </section>

      <section
        className="programme-section"
        id="programme"
        aria-labelledby="programme-heading"
      >
        <div className="programme-section__inner">
          <div className="section-heading">
            <p className="eyebrow">{copy.programmeEyebrow}</p>
            <h2 className="editorial-heading" id="programme-heading">
              {copy.programmeTitle}
            </h2>
            <p>{copy.programmePlaceholder}</p>
          </div>
          <ul className="programme-section__list">
            {programmeCategories.map((category) => (
              <li className="programme-row" key={category}>
                <div>
                  <span>{copy.datesLabel}</span>
                  <strong>{copy.datesPlaceholder}</strong>
                </div>
                <div>
                  <span>{copy.programmeTimeLabel}</span>
                  <strong>{copy.datesPlaceholder}</strong>
                </div>
                <div className="programme-row__event">
                  <h3>{category}</h3>
                  <p>{copy.programmePlaceholder}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className="practical-section"
        id="information"
        aria-labelledby="information-heading"
      >
        <div className="practical-section__inner">
          <div className="section-heading">
            <p className="eyebrow">{copy.practicalEyebrow}</p>
            <h2 id="information-heading">{copy.practicalTitle}</h2>
          </div>
          <div className="practical-section__grid">
            <div className="practical-section__map">
              <strong>{copy.locationValue}</strong>
              <p>{copy.practicalAddressPlaceholder}</p>
            </div>
            <dl className="practical-section__details">
              {practicalDetails.map((detail) => (
                <div key={detail.title}>
                  <dt>{detail.title}</dt>
                  <dd>{detail.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="sponsors-section" aria-labelledby="sponsors-heading">
        <div className="sponsors-section__inner">
          <div className="section-heading">
            <p className="eyebrow">{copy.sponsorsEyebrow}</p>
            <h2 id="sponsors-heading">{copy.sponsorsTitle}</h2>
            <p>{copy.sponsorsPlaceholder}</p>
          </div>
          <div className="sponsors-section__spaces" aria-hidden="true">
            {Array.from({ length: 12 }, (_, index) => (
              <span key={index} />
            ))}
          </div>
        </div>
      </section>

      <section className="archive-section" aria-labelledby="archive-heading">
        <div className="archive-section__inner">
          <div className="archive-section__heading">
            <div>
              <p className="eyebrow">{copy.archiveEyebrow}</p>
              <h2 className="editorial-heading" id="archive-heading">
                {copy.archiveTitle}
              </h2>
            </div>
            <a className="button button--outline" href={ROUTES[locale].history}>
              {copy.historyLink}
            </a>
          </div>
          <div className="archive-section__posters">
            {ARCHIVE_POSTERS.slice(-3).map((poster) => (
              <figure key={poster.src}>
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  fill
                  sizes="(max-width: 700px) 85vw, 30vw"
                  loading="lazy"
                />
              </figure>
            ))}
          </div>
          <p className="archive-section__note">{copy.archivePlaceholder}</p>
        </div>
      </section>

      <InstagramFeed
        locale={locale}
        enabled={instagramEnabled}
        profileUrl={instagramProfileUrl}
      />
    </SiteFrame>
  );
}
