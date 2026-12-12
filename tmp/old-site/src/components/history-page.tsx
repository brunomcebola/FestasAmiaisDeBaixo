import Image from "next/image";
import "@/app/history.css";
import { ROUTES, type Locale } from "@/content/routes";
import { ARCHIVE_POSTERS, RIBBON_PHOTOS } from "@/content/media";
import { getSiteCopy } from "@/content/site-copy";
import { SiteFrame } from "@/components/site-frame";

interface HistoryPageProps {
  locale: Locale;
}

export function HistoryPage({ locale }: HistoryPageProps) {
  const copy = getSiteCopy(locale);
  const photo = RIBBON_PHOTOS[0];

  return (
    <SiteFrame locale={locale} page="history">
      <section
        className="history-page__intro"
        aria-labelledby="history-heading"
      >
        <div className="history-page__intro-inner">
          <div className="history-page__lead">
            <h1 id="history-heading">{copy.historyPageTitle}</h1>
            <p>{copy.historyPageIntro}</p>
          </div>
          <figure className="history-page__photo">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="(max-width: 520px) calc(100vw - 40px), 480px"
              loading="eager"
            />
            <figcaption>{copy.historyGalleryPlaceholder}</figcaption>
          </figure>
        </div>
      </section>

      <section
        className="history-page__chapters"
        aria-labelledby="chapters-heading"
      >
        <div className="history-page__chapters-inner">
          <h2 id="chapters-heading">{copy.historyChapterTitle}</h2>
          <p>{copy.historyChapterPlaceholder}</p>
        </div>
      </section>

      <section
        className="history-page__archive"
        aria-labelledby="gallery-heading"
      >
        <div className="history-page__archive-inner">
          <div className="history-page__archive-lead">
            <h2 id="gallery-heading">{copy.historyGalleryTitle}</h2>
            <p>{copy.archivePlaceholder}</p>
          </div>
          <ul className="history-page__posters">
            {ARCHIVE_POSTERS.map((poster) => (
              <li key={poster.src}>
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  width={poster.width}
                  height={poster.height}
                  sizes="(max-width: 640px) 44vw, (max-width: 1024px) 29vw, 21vw"
                  loading="lazy"
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="history-page__return">
        <div className="history-page__return-inner">
          <a className="history-page__return-home" href={ROUTES[locale].home}>
            {copy.returnHome}
          </a>
          <a href={`${ROUTES[locale].home}#programme`}>{copy.navProgramme}</a>
        </div>
      </div>
    </SiteFrame>
  );
}
