import { act, fireEvent, render, screen } from "@testing-library/react";
import { Fireworks } from "fireworks-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FireworksBackground } from "@/components/fireworks-background";
import { HomePage } from "@/components/home-page";

const effects = vi.hoisted(() => ({
  start: vi.fn(),
  stop: vi.fn(),
  clear: vi.fn(),
  launch: vi.fn(),
  updateSize: vi.fn(),
  updateOptions: vi.fn(),
}));

vi.mock("fireworks-js", () => ({
  Fireworks: vi.fn(function () {
    return effects;
  }),
}));

const WIDTH = 390;
const HEIGHT = 844;
let motionPreference: EventTarget & { matches: boolean };
let logo: HTMLImageElement;

const aimedRockets = () =>
  effects.updateOptions.mock.calls
    .map(([options]) => options)
    .filter(({ boundaries }) => boundaries);
const changeMotion = (reduce: boolean) =>
  act(() => {
    motionPreference.matches = reduce;
    motionPreference.dispatchEvent(new Event("change"));
  });

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  motionPreference = Object.assign(new EventTarget(), { matches: false });
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => motionPreference),
  );
  vi.spyOn(Element.prototype, "clientWidth", "get").mockReturnValue(WIDTH);
  vi.spyOn(Element.prototype, "clientHeight", "get").mockReturnValue(HEIGHT);
  logo = document.createElement("img");
  logo.className = "home__logo";
  vi.spyOn(logo, "getBoundingClientRect").mockReturnValue(
    new DOMRect(123, 240, 144, 144),
  );
  document.body.append(logo);
});

afterEach(() => {
  logo.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("FireworksBackground", () => {
  it("keeps only the silent background show and cleans up on unmount", () => {
    const { container, unmount } = render(<FireworksBackground />);
    const stage = container.firstElementChild!;

    expect(container.querySelector("audio, button, canvas")).toBeNull();
    expect(stage).toHaveAttribute("aria-hidden", "true");
    expect(Fireworks).toHaveBeenCalledWith(
      stage,
      expect.objectContaining({ intensity: 0, sound: { enabled: false } }),
    );
    act(() => vi.advanceTimersByTime(10 * 60 * 1000));

    const points = aimedRockets().map(({ rocketsPoint }) => rocketsPoint);
    expect(new Set(points.map(({ min }) => min))).toEqual(
      new Set([20, 50, 80]),
    );
    expect(points.every(({ min, max }) => min === max)).toBe(true);
    expect(points.length).toBeGreaterThan(3 * (600 / 2.4));
    expect(effects.launch).toHaveBeenCalledTimes(points.length);
    expect(
      effects.updateOptions.mock.calls.every(
        ([options]) => !("hue" in options || "particles" in options),
      ),
    ).toBe(true);
    expect(effects.stop).not.toHaveBeenCalled();

    stage.append(document.createElement("canvas"));
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    motionPreference.matches = false;
    motionPreference.dispatchEvent(new Event("change"));
    render(<main className="home" />);
    fireEvent.click(screen.getByRole("main"));
    vi.advanceTimersByTime(10_000);
    expect(effects.launch).toHaveBeenCalledTimes(points.length);
    expect(effects.stop).toHaveBeenCalledOnce();
    expect(stage).toBeEmptyDOMElement();
  });

  it.each([".home", ".home__content"])(
    "bursts immediately at the background click on %s",
    (selector) => {
      const { container } = render(<HomePage />);
      const stage = container.querySelector(".fireworks-background")!;
      vi.spyOn(stage, "getBoundingClientRect").mockReturnValue(
        new DOMRect(12, 34, WIDTH, HEIGHT),
      );

      fireEvent.click(container.querySelector(selector)!, {
        clientX: 132,
        clientY: 214,
      });

      expect(effects.launch).toHaveBeenCalledExactlyOnceWith(1);
      expect(effects.updateOptions).toHaveBeenCalledExactlyOnceWith({
        boundaries: { x: 120, y: 180, width: 360, height: 360 },
        traceSpeed: expect.any(Number),
      });
      const [{ traceSpeed }] = effects.updateOptions.mock.calls[0];
      expect(traceSpeed).toBeGreaterThanOrEqual(Math.hypot(WIDTH, HEIGHT));
    },
  );

  it("ignores every existing item without cancelling its click", () => {
    const { container } = render(<HomePage />);
    const content = container.querySelector(".home__content")!;
    const items = [
      ...content.querySelectorAll("*"),
      screen.getByRole("link", { name: "Saltar para o conteúdo" }),
    ];

    for (const item of items) {
      expect(fireEvent.click(item, { clientX: 132, clientY: 214 })).toBe(true);
    }
    fireEvent.click(screen.getByRole("main"), { button: 2 });
    fireEvent.click(document.body);

    expect(effects.launch).not.toHaveBeenCalled();
    expect(effects.updateOptions).not.toHaveBeenCalled();
  });

  it("keeps the normal rocket speed and cadence after a click burst", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<HomePage />);
    fireEvent.click(screen.getByRole("main"), {
      clientX: 40,
      clientY: 80,
    });
    vi.clearAllMocks();

    act(() => vi.advanceTimersByTime(1200));

    expect(effects.launch).toHaveBeenCalledTimes(3);
    expect(aimedRockets().every(({ traceSpeed }) => traceSpeed === 10)).toBe(
      true,
    );
  });

  it.each([
    {
      roll: 0,
      firstVolleyMs: 1200,
      rockets: 1,
      calmDurationMs: 4000,
      livelyVolleyMs: 300,
      livelyRockets: 1,
    },
    {
      roll: 0.9999,
      firstVolleyMs: 2400,
      rockets: 2,
      calmDurationMs: 7000,
      livelyVolleyMs: 650,
      livelyRockets: 3,
    },
  ])(
    "varies volley timing and size in both cadences (roll $roll)",
    ({
      roll,
      firstVolleyMs,
      rockets,
      calmDurationMs,
      livelyVolleyMs,
      livelyRockets,
    }) => {
      vi.spyOn(Math, "random").mockReturnValue(roll);
      render(<FireworksBackground />);
      act(() => vi.advanceTimersByTime(firstVolleyMs));

      expect(effects.launch).toHaveBeenCalledTimes(3 * rockets);

      act(() => vi.advanceTimersByTime(calmDurationMs - firstVolleyMs));
      effects.launch.mockClear();
      act(() => vi.advanceTimersByTime(livelyVolleyMs));
      expect(effects.launch).toHaveBeenCalledTimes(3 * livelyRockets);
    },
  );

  it("returns to a calm pace after a brief faster passage", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<FireworksBackground />);
    act(() => vi.advanceTimersByTime(4000));
    expect(effects.launch).toHaveBeenCalledTimes(9);

    effects.launch.mockClear();
    act(() => vi.advanceTimersByTime(1800));
    expect(effects.launch).toHaveBeenCalledTimes(15);

    effects.launch.mockClear();
    act(() => vi.advanceTimersByTime(1199));
    expect(effects.launch).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(effects.launch).toHaveBeenCalledTimes(3);
  });

  it("allows overlapping volleys during the lively passages", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    render(<FireworksBackground />);
    act(() => vi.advanceTimersByTime(4000));
    effects.launch.mockClear();

    act(() => vi.advanceTimersByTime(300));
    expect(effects.launch).toHaveBeenCalledTimes(3);
    act(() => vi.advanceTimersByTime(300));
    expect(effects.launch).toHaveBeenCalledTimes(6);
  });

  it.each([0, 0.9999])(
    "keeps central burst points above the logo as the layout changes (roll %s)",
    (roll) => {
      vi.spyOn(Math, "random").mockReturnValue(roll);
      render(<FireworksBackground />);

      for (const top of [240, 120, 32]) {
        vi.mocked(logo.getBoundingClientRect).mockReturnValue(
          new DOMRect(123, top, 144, 144),
        );
        effects.updateOptions.mockClear();
        act(() => vi.advanceTimersByTime(3200));

        const centralRockets = aimedRockets().filter(
          ({ rocketsPoint }) => rocketsPoint.min === 50,
        );
        expect(centralRockets.length).toBeGreaterThan(0);
        for (const { boundaries } of centralRockets) {
          expect(boundaries.y).toBeGreaterThanOrEqual(Math.max(0, top - 72));
          expect(boundaries.y).toBeLessThanOrEqual(Math.max(0, top - 24));
        }
      }
    },
  );

  it.each([0, 0.5, 0.9999])(
    "aims each rocket inside a 15° cone above its place (roll %s)",
    (roll) => {
      vi.spyOn(Math, "random").mockReturnValue(roll);
      render(<FireworksBackground />);
      act(() => vi.advanceTimersByTime(2400));

      for (const { rocketsPoint, boundaries } of aimedRockets()) {
        const { x, y } = boundaries;
        const rise = HEIGHT - y;
        const drift = x - (WIDTH * rocketsPoint.min) / 100;
        const angle = (Math.atan(Math.abs(drift) / rise) * 180) / Math.PI;

        expect(boundaries).toEqual({ x, y, width: 3 * x, height: 2 * y });
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(WIDTH);
        expect(rise).toBeGreaterThanOrEqual(Math.floor(HEIGHT * 0.5));
        expect(rise).toBeLessThanOrEqual(Math.ceil(HEIGHT * 0.85));
        expect(angle).toBeLessThanOrEqual(15.1);
      }
    },
  );

  it("follows live reduced-motion changes", () => {
    motionPreference.matches = true;
    render(<HomePage />);
    const background = screen.getByRole("main");
    fireEvent.click(background);
    act(() => vi.advanceTimersByTime(10_000));
    expect(effects.launch).not.toHaveBeenCalled();
    expect(effects.updateSize).not.toHaveBeenCalled();

    changeMotion(false);
    expect(effects.updateSize).toHaveBeenCalledOnce();
    fireEvent.click(background);
    expect(effects.launch).toHaveBeenCalledExactlyOnceWith(1);
    act(() => vi.advanceTimersByTime(2400));
    expect(effects.launch).toHaveBeenCalled();

    vi.clearAllMocks();
    changeMotion(true);
    fireEvent.click(background);
    act(() => vi.advanceTimersByTime(10_000));
    expect(effects.stop).toHaveBeenCalledOnce();
    expect(effects.launch).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("skips volleys while the tab is hidden", () => {
    const hidden = vi.spyOn(document, "hidden", "get").mockReturnValue(true);
    render(<FireworksBackground />);
    act(() => vi.advanceTimersByTime(10_000));
    expect(effects.launch).not.toHaveBeenCalled();

    hidden.mockReturnValue(false);
    act(() => vi.advanceTimersByTime(3200));
    expect(effects.launch).toHaveBeenCalled();
  });
});
