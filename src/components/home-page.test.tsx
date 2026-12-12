import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { HomePage } from "@/components/home-page";

vi.mock("@/components/fireworks-background", () => ({
  FireworksBackground: () => null,
}));

describe("HomePage", () => {
  it("shows the identity, dedication and confirmed dates", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("img", {
        name: "Comissão de Festas de Amiais de Baixo 2027",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Amiais de Baixo",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Festa em Honra do Mártir São Sebastião"),
    ).toBeInTheDocument();
    expect(screen.getByText("29 de Janeiro")).toHaveAttribute(
      "datetime",
      "2027-01-29",
    );
    expect(screen.getByText("2 de Fevereiro de 2027")).toHaveAttribute(
      "datetime",
      "2027-02-02",
    );
    expect(screen.queryByText("Página em Manutenção")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Tentaremos ser breves."),
    ).not.toBeInTheDocument();
  });

  it("links directly to both confirmed official social profiles", () => {
    render(<HomePage />);

    const navigation = within(
      screen.getByRole("navigation", { name: "Redes sociais" }),
    );
    expect(navigation.getAllByRole("link")).toHaveLength(2);
    expect(navigation.getByRole("link", { name: "Instagram" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/festasamiaisdebaixo",
    );
    expect(navigation.getByRole("link", { name: "Facebook" })).toHaveAttribute(
      "href",
      "https://www.facebook.com/festasamiaisdebaixo",
    );
  });

  it("opens the social profiles in a new tab", () => {
    render(<HomePage />);

    for (const link of within(
      screen.getByRole("navigation", { name: "Redes sociais" }),
    ).getAllByRole("link")) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("keeps the skip link and both social profiles keyboard accessible", async () => {
    const user = userEvent.setup();
    render(<HomePage />);

    for (const name of ["Saltar para o conteúdo", "Instagram", "Facebook"]) {
      await user.tab();
      expect(screen.getByRole("link", { name })).toHaveFocus();
    }
    expect(screen.queryByRole("navigation", { name: "Idioma" })).toBeNull();
    expect(screen.queryByRole("link", { name: "English" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Français" })).toBeNull();
  });
});
