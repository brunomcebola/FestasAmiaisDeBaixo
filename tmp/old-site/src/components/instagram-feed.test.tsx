import { render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InstagramFeed } from "@/components/instagram-feed";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("InstagramFeed", () => {
  it("does not request the endpoint until the feed is configured", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    render(<InstagramFeed locale="pt" enabled={false} profileUrl={null} />);

    expect(
      screen.getByText("Conta oficial e integração: a confirmar."),
    ).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows linked posts without using captions", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          posts: [
            {
              id: "post-1",
              permalink: "https://www.instagram.com/p/example/",
              imageUrl: "https://scontent.cdninstagram.com/example.jpg",
            },
          ],
        }),
      }),
    );

    render(
      <InstagramFeed
        locale="pt"
        enabled
        profileUrl="https://www.instagram.com/example.event/"
      />,
    );

    const postLink = await screen.findByRole("link", {
      name: "Ver publicação no Instagram 1",
    });
    expect(postLink).toHaveAttribute(
      "href",
      "https://www.instagram.com/p/example/",
    );
    expect(
      screen.getByRole("link", { name: "Visitar o perfil no Instagram" }),
    ).toHaveAttribute("href", "https://www.instagram.com/example.event/");
    expect(screen.queryByText(/caption/i)).not.toBeInTheDocument();
  });

  it("shows an explicit unavailable state and keeps the profile link", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 503,
        json: async () => ({ error: "feed_not_configured" }),
      }),
    );
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    render(
      <InstagramFeed
        locale="pt"
        enabled
        profileUrl="https://www.instagram.com/example.event/"
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByText("As publicações não estão disponíveis neste momento."),
      ).toBeInTheDocument();
    });
    expect(
      screen.getByRole("link", { name: "Visitar o perfil no Instagram" }),
    ).toBeInTheDocument();
  });
});
