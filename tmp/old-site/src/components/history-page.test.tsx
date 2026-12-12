import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HistoryPage } from "@/components/history-page";
import { ARCHIVE_POSTERS, RIBBON_PHOTOS } from "@/content/media";
import { LOCALES, ROUTES } from "@/content/routes";
import { getSiteCopy } from "@/content/site-copy";

describe.each(LOCALES)("HistoryPage (%s)", (locale) => {
  it("shows localized headings, documented imagery and routes without invented history", () => {
    const copy = getSiteCopy(locale);
    render(<HistoryPage locale={locale} />);

    const main = within(screen.getByRole("main"));
    expect(
      main.getByRole("heading", { level: 1, name: copy.historyPageTitle }),
    ).toBeInTheDocument();
    expect(
      main.getByRole("heading", { level: 2, name: copy.historyChapterTitle }),
    ).toBeInTheDocument();
    expect(
      main.getByRole("heading", { level: 2, name: copy.historyGalleryTitle }),
    ).toBeInTheDocument();
    expect(main.getByText(copy.historyPageIntro)).toBeInTheDocument();
    expect(main.getByText(copy.historyChapterPlaceholder)).toBeInTheDocument();
    expect(main.getByText(copy.historyGalleryPlaceholder)).toBeInTheDocument();
    expect(main.getByText(copy.archivePlaceholder)).toBeInTheDocument();
    expect(
      main.getByRole("img", { name: RIBBON_PHOTOS[0].alt }),
    ).toBeInTheDocument();

    const gallery = within(
      main.getByRole("region", { name: copy.historyGalleryTitle }),
    );
    const posters = gallery.getAllByRole("img");
    expect(posters).toHaveLength(ARCHIVE_POSTERS.length);
    posters.forEach((poster, index) => {
      expect(poster).toHaveAccessibleName(ARCHIVE_POSTERS[index].alt);
    });

    expect(main.getByRole("link", { name: copy.returnHome })).toHaveAttribute(
      "href",
      ROUTES[locale].home,
    );
    expect(main.getByRole("link", { name: copy.navProgramme })).toHaveAttribute(
      "href",
      `${ROUTES[locale].home}#programme`,
    );
  });
});
