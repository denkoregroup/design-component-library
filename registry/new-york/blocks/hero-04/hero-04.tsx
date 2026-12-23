"use client";

import { useEffect, useState } from "react";

export interface BetweenShowsPhoto {
  src: string;
  alt: string;
  width: number;
  height: number;
  srcSet?: string;
  sizes?: string;
  /** Short museum-style label shown under the frame. */
  caption?: string;
}

export interface BetweenShowsLink {
  label: string;
  href: string;
}

export interface BetweenShowsHeroProps {
  headline: string;
  eyebrow?: string;
  body?: string;
  /** The first link is the main action; the rest render as quiet text links. */
  links?: BetweenShowsLink[];
  /** Up to three hang on the wall at once. With more, one frame swaps at a time. */
  photos: BetweenShowsPhoto[];
  /** Time between swaps. Ignored when reduced motion is on. */
  intervalMs?: number;
}

const FRAMES = 3;

// Position and shape of each frame on the wall. Staggered on purpose, like a salon hang.
const FRAME_LAYOUT = [
  { cell: "col-span-4", shape: "aspect-[4/5]" },
  { cell: "col-span-2 mt-12", shape: "aspect-[3/4]" },
  { cell: "col-span-4 col-start-3 -mt-2", shape: "aspect-[3/2]" },
];

function Frame({
  photo,
  index,
  cell,
  shape,
}: {
  photo: BetweenShowsPhoto;
  index: number;
  cell: string;
  shape: string;
}) {
  return (
    <figure className={cell}>
      <div className="border border-border bg-card p-1.5 shadow-sm md:p-2">
        <div className={`relative overflow-hidden bg-muted ${shape}`}>
          {/* Plain img on purpose: the block must install into any React site, not only Next.
              Keyed by src so a swap remounts the image and replays the fade. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={photo.src}
            src={photo.src}
            srcSet={photo.srcSet}
            sizes={photo.sizes}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 size-full object-cover motion-safe:animate-[bsh-fade_1400ms_ease-out]"
          />
        </div>
      </div>
      {photo.caption ? (
        <figcaption className="mt-2 text-xs tracking-wide text-muted-foreground">
          {photo.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

export default function BetweenShowsHero({
  headline,
  eyebrow,
  body,
  links = [],
  photos,
  intervalMs = 6000,
}: BetweenShowsHeroProps) {
  const frames = Math.min(FRAMES, photos.length);
  const canRotate = photos.length > frames;

  // slots: which photo each frame shows. swapFrame: the frame that changes next.
  // nextPhoto: the photo that comes in next.
  const [wall, setWall] = useState({
    slots: Array.from({ length: frames }, (_, i) => i),
    swapFrame: 0,
    nextPhoto: frames,
  });

  useEffect(() => {
    if (!canRotate) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    const swap = () => {
      if (document.hidden) return;
      setWall((w) => ({
        slots: w.slots.map((p, i) => (i === w.swapFrame ? w.nextPhoto % photos.length : p)),
        swapFrame: (w.swapFrame + 1) % frames,
        nextPhoto: w.nextPhoto + 1,
      }));
    };
    const sync = () => {
      window.clearInterval(timer);
      timer = reduced.matches ? undefined : window.setInterval(swap, intervalMs);
    };

    sync();
    reduced.addEventListener("change", sync);
    return () => {
      window.clearInterval(timer);
      reduced.removeEventListener("change", sync);
    };
  }, [canRotate, frames, intervalMs, photos.length]);

  return (
    <section className="mx-auto max-w-6xl px-6 py-16 md:py-24">
      <style>{"@keyframes bsh-fade{from{opacity:0}to{opacity:1}}"}</style>
      <div className="grid items-center gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          {eyebrow ? (
            <p className="mb-6 text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="text-5xl font-extralight leading-[1.05] tracking-tight text-foreground md:text-6xl">
            {headline}
          </h1>
          {body ? (
            <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">{body}</p>
          ) : null}
          {links.length > 0 ? (
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              {links.map((link, i) => (
                <a
                  key={link.href + link.label}
                  href={link.href}
                  className={
                    i === 0
                      ? "rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
                      : "text-sm font-medium text-foreground underline underline-offset-4 hover:text-muted-foreground"
                  }
                >
                  {link.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>

        {frames > 0 ? (
          <div className="grid grid-cols-6 gap-3 md:col-span-7 md:gap-4">
            {wall.slots.map((photoIndex, i) => (
              <Frame
                key={i}
                photo={photos[photoIndex]}
                index={i}
                cell={FRAME_LAYOUT[i].cell}
                shape={FRAME_LAYOUT[i].shape}
              />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
