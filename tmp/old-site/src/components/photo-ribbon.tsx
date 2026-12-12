"use client";

import Image from "next/image";
import { useState } from "react";

interface RibbonPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

interface PhotoRibbonProps {
  photos: readonly RibbonPhoto[];
  label: string;
  pauseLabel: string;
  resumeLabel: string;
  direction: "left" | "right";
}

export function PhotoRibbon({
  photos,
  label,
  pauseLabel,
  resumeLabel,
  direction,
}: PhotoRibbonProps) {
  const [paused, setPaused] = useState(false);

  if (photos.length === 0) {
    throw new Error("Photo ribbons require at least one photograph.");
  }

  const loopPhotos = Array.from(
    { length: Math.max(photos.length, 9) },
    (_, index) => photos[index % photos.length],
  );

  return (
    <div className="photo-ribbon" role="group" aria-label={label}>
      <div className="photo-ribbon__viewport">
        <div
          className="photo-ribbon__track"
          data-direction={direction}
          data-paused={paused}
          style={{ animationDuration: `${loopPhotos.length * 4}s` }}
        >
          <div className="photo-ribbon__group">
            {loopPhotos.map((photo, index) => (
              <Image
                key={`${photo.src}-${index}`}
                src={photo.src}
                alt={index < photos.length ? photo.alt : ""}
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 600px) 208px, (max-width: 1100px) 24vw, 20vw"
                loading="lazy"
              />
            ))}
          </div>
          <div className="photo-ribbon__group" aria-hidden="true">
            {loopPhotos.map((photo, index) => (
              <Image
                key={`${photo.src}-${index}`}
                src={photo.src}
                alt=""
                width={photo.width}
                height={photo.height}
                sizes="(max-width: 600px) 208px, (max-width: 1100px) 24vw, 20vw"
                loading="lazy"
              />
            ))}
          </div>
        </div>
      </div>
      <button
        className="photo-ribbon__toggle"
        type="button"
        aria-label={`${paused ? resumeLabel : pauseLabel}: ${label}`}
        aria-pressed={paused}
        onClick={() => setPaused((wasPaused) => !wasPaused)}
      >
        {paused ? resumeLabel : pauseLabel}
      </button>
    </div>
  );
}
