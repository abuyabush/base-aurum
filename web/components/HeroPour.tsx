"use client";

import { useEffect, useRef } from "react";

/**
 * Molten gold pouring into a mould, in a capsule window between the two
 * words of the wordmark. A seamless 4.4-second loop; visitors who ask for
 * reduced motion see the still frame.
 */
export default function HeroPour() {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <span className="h1-pour" aria-hidden="true">
      <video ref={ref} src="/media/pour-hero-hd.mp4" poster="/media/pour-hero-hd.jpg" muted loop playsInline preload="auto" />
    </span>
  );
}
