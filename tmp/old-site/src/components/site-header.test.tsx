import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { SiteHeader } from "@/components/site-header";

describe("SiteHeader", () => {
  it("links to the Portuguese pages without language controls", () => {
    render(<SiteHeader locale="pt" page="history" />);

    expect(screen.getByRole("link", { name: "História" })).toHaveAttribute(
      "href",
      "/historia/",
    );
    expect(screen.getByRole("link", { name: "Informação" })).toHaveAttribute(
      "href",
      "/#information",
    );
    expect(
      screen.queryByRole("navigation", { name: "Idioma" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /comprar bilhetes/i }),
    ).toBeNull();
    expect(screen.getByText("Bilhetes")).toBeInTheDocument();
  });

  it("opens the mobile navigation and closes it with Escape", async () => {
    const user = userEvent.setup();
    render(<SiteHeader locale="pt" page="home" />);

    const menuButton = screen.getByRole("button", {
      name: "Abrir navegação",
    });
    const navigation = screen.getByRole("navigation", {
      name: "Navegação principal",
    });

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    await user.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    expect(navigation).toHaveAttribute("data-open", "true");

    await user.keyboard("{Escape}");
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
  });
});
