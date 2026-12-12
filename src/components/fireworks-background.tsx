"use client";

import { Fireworks } from "fireworks-js";
import { useEffect, useRef } from "react";

const LAUNCH_POINTS = [20, 50, 80];
const CONE_HALF_ANGLE = (15 * Math.PI) / 180;
const CADENCES = {
  calm: {
    duration: { min: 4000, max: 7000 },
    delay: { min: 1200, max: 2400 },
    rockets: { min: 1, max: 2 },
  },
  lively: {
    duration: { min: 1800, max: 3200 },
    delay: { min: 300, max: 650 },
    rockets: { min: 1, max: 3 },
  },
};
const BURST_RISE = { min: 0.5, max: 0.85 };
const CENTER_BURST_GAP = { min: 24, max: 72 };
const TRACE_SPEED = 10;
const ACCELERATION = 1.05;
const FIREWORKS_LOOK = {
  hue: { min: 0, max: 300 },
  particles: 90,
  traceLength: 2,
  explosion: 4,
  lineWidth: {
    trace: { min: 0.4, max: 0.8 },
    explosion: { min: 0.6, max: 1.2 },
  },
  opacity: 0.25,
  friction: 0.96,
  gravity: 1,
  decay: { min: 0.01, max: 0.018 },
};

const random = (min: number, max: number) => min + Math.random() * (max - min);

export function FireworksBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const logo = document.querySelector<HTMLElement>(".home__logo");
    if (!logo) {
      throw new Error("FireworksBackground requires the home page logo.");
    }

    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const fireworks = new Fireworks(container, {
      ...FIREWORKS_LOOK,
      intensity: 0,
      flickering: 0,
      traceSpeed: TRACE_SPEED,
      acceleration: ACCELERATION,
      sound: { enabled: false },
    });
    const timers = new Map<number, number>();
    let phaseTimer: number | undefined;

    const launchFrom = (point: number) => {
      const { clientWidth: width, clientHeight: height } = container;
      const y = Math.round(
        point === 50
          ? Math.max(
              0,
              logo.getBoundingClientRect().top -
                container.getBoundingClientRect().top -
                random(CENTER_BURST_GAP.min, CENTER_BURST_GAP.max),
            )
          : height * (1 - random(BURST_RISE.min, BURST_RISE.max)),
      );
      const rise = height - y;
      const drift = rise * Math.tan(random(-CONE_HALF_ANGLE, CONE_HALF_ANGLE));
      const x = Math.round(
        Math.min(Math.max((width * point) / 100 + drift, 0), width),
      );
      fireworks.updateOptions({
        rocketsPoint: { min: point, max: point },
        boundaries: { x, y, width: 3 * x, height: 2 * y },
        traceSpeed: TRACE_SPEED,
      });
      fireworks.launch(1);
    };
    const scheduleVolley = (point: number, cadence: keyof typeof CADENCES) => {
      const { delay, rockets } = CADENCES[cadence];
      const timer = window.setTimeout(
        () => {
          if (!document.hidden) {
            fireworks.start();
            const count = Math.floor(random(rockets.min, rockets.max + 1));
            for (let rocket = 0; rocket < count; rocket++) launchFrom(point);
          }
          scheduleVolley(point, cadence);
        },
        random(delay.min, delay.max),
      );
      timers.set(point, timer);
    };
    const clearTimers = () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      window.clearTimeout(phaseTimer);
    };
    const beginPhase = (cadence: keyof typeof CADENCES) => {
      clearTimers();
      LAUNCH_POINTS.forEach((point) => scheduleVolley(point, cadence));
      const { duration } = CADENCES[cadence];
      phaseTimer = window.setTimeout(
        () => beginPhase(cadence === "calm" ? "lively" : "calm"),
        random(duration.min, duration.max),
      );
    };

    let reducedMotion: boolean | undefined;
    const syncMotionPreference = () => {
      const next = motionPreference.matches;
      if (next === reducedMotion) return;
      reducedMotion = next;
      clearTimers();
      if (next) fireworks.stop();
      else {
        fireworks.updateSize();
        beginPhase("calm");
      }
    };
    const burstOnBackground = (event: MouseEvent) => {
      if (
        motionPreference.matches ||
        document.hidden ||
        event.button !== 0 ||
        !(event.target instanceof Element) ||
        !event.target.matches(".home, .home__content")
      ) {
        return;
      }

      const { left, top } = container.getBoundingClientRect();
      const x = Math.round(event.clientX - left);
      const y = Math.round(event.clientY - top);
      fireworks.start();
      fireworks.updateOptions({
        boundaries: { x, y, width: 3 * x, height: 2 * y },
        // Cross the canvas in one frame to burst at the click without a trail.
        traceSpeed: Math.hypot(container.clientWidth, container.clientHeight),
      });
      fireworks.launch(1);
    };

    syncMotionPreference();
    motionPreference.addEventListener("change", syncMotionPreference);
    document.addEventListener("click", burstOnBackground);

    return () => {
      motionPreference.removeEventListener("change", syncMotionPreference);
      document.removeEventListener("click", burstOnBackground);
      clearTimers();
      fireworks.stop();
      container.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fireworks-background"
      aria-hidden="true"
    />
  );
}
