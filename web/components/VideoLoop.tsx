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
  loopEnd,
}: {
  clip: Clip;
  className?: string;
  caption?: string;
  /** Loop only the first N seconds of the clip. */
  loopEnd?: number;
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
    const onTime = () => {
      if (loopEnd && video.currentTime >= loopEnd) video.currentTime = 0;
    };
    video.addEventListener("timeupdate", onTime);
    return () => {
      io.disconnect();
      video.removeEventListener("timeupdate", onTime);
    };
  }, [loopEnd]);

  return (
    <figure className={`clip ${className}`.trim()}>
      <video
        ref={ref}
        poster={clip.poster}
        muted
        loop
        playsInline
        preload="none"
        aria-label={clip.label}
      >
        {clip.small && <source src={clip.small} type="video/mp4" media="(max-width: 900px)" />}
        <source src={clip.src} type="video/mp4" />
      </video>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
