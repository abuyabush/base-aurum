"use client";

import { useEffect, useRef } from "react";
import type { Clip } from "@/content/media";

/**
 * A silent looping clip that only loads and plays while it is on screen.
 * Visitors who ask for reduced motion get the still poster instead.
 */
export default function VideoLoop({
  clip,
  className = "",
  caption,
}: {
  clip: Clip;
  className?: string;
  caption?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          if (video.preload !== "auto") video.preload = "auto";
          video.play().catch(() => {});
        } else {
          video.pause();
        }
      },
      { rootMargin: "200px 0px", threshold: 0.01 }
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  return (
    <figure className={`clip ${className}`.trim()}>
      <video
        ref={ref}
        src={clip.src}
        poster={clip.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={clip.label}
      />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
