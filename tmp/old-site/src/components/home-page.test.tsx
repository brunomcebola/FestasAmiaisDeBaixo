import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HomePage } from "@/components/home-page";
import { getSiteCopy } from "@/content/site-copy";
import { LOCALES, ROUTES, type Locale } from "@/content/routes";

describe.each(LOCALES)("HomePage (%s)", (locale: Locale) => {
  it("keeps the approved routes and unconfirmed information visible", () => {
    const copy = getSiteCopy(locale);
    render(<HomePage locale={locale} />);

    expect(
      screen.getByRole("heading", { level: 1, name: copy.siteName }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: copy.heroTicketLink }),
    ).toHaveAttribute("href", "#tickets");
    expect(
      within(screen.getByRole("region", { name: copy.historyTitle })).getByRole(
        "link",
        { name: copy.historyLink },
      ),
    ).toHaveAttribute("href", ROUTES[locale].history);
    expect(
      within(
        screen.getByRole("region", { name: copy.ticketsTitle }),
      ).getAllByText(copy.ticketsPlaceholder).length,
    ).toBeGreaterThan(0);
    expect(
      screen.getByRole("group", { name: copy.photoRibbonBeforeLabel }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: copy.photoRibbonAfterLabel }),
    ).toBeInTheDocument();
  });
});
