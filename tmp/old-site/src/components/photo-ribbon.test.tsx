import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { PhotoRibbon } from "@/components/photo-ribbon";

const photos = [
  { src: "/photos/one.jpeg", width: 480, height: 280, alt: "A procession" },
  { src: "/photos/two.jpeg", width: 480, height: 280, alt: "Musicians" },
];

describe("PhotoRibbon", () => {
  it("exposes each photograph once even when the sequence loops", () => {
    render(
      <PhotoRibbon
        photos={photos}
        label="Community photographs"
        pauseLabel="Pause photographs"
        resumeLabel="Resume photographs"
        direction="left"
      />,
    );

    expect(
      screen.getByRole("group", { name: "Community photographs" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("img")).toHaveLength(photos.length);
    expect(screen.getByRole("img", { name: "A procession" })).toBeVisible();
    expect(screen.getByRole("img", { name: "Musicians" })).toBeVisible();
  });

  it("lets visitors pause and resume the automatic movement", async () => {
    const user = userEvent.setup();
    render(
      <PhotoRibbon
        photos={photos}
        label="Community photographs"
        pauseLabel="Pause photographs"
        resumeLabel="Resume photographs"
        direction="right"
      />,
    );

    const pause = screen.getByRole("button", {
      name: "Pause photographs: Community photographs",
    });
    expect(pause).toHaveAttribute("aria-pressed", "false");

    await user.click(pause);
    const resume = screen.getByRole("button", {
      name: "Resume photographs: Community photographs",
    });
    expect(resume).toHaveAttribute("aria-pressed", "true");

    await user.click(resume);
    expect(pause).toHaveAttribute("aria-pressed", "false");
  });

  it("includes added photographs without limiting the sequence to two", () => {
    render(
      <PhotoRibbon
        photos={[
          ...photos,
          {
            src: "/photos/three.jpeg",
            width: 640,
            height: 480,
            alt: "A village street",
          },
        ]}
        label="Community photographs"
        pauseLabel="Pause photographs"
        resumeLabel="Resume photographs"
        direction="left"
      />,
    );

    expect(screen.getAllByRole("img")).toHaveLength(3);
    expect(
      screen.getByRole("img", { name: "A village street" }),
    ).toBeInTheDocument();
  });
});
