"use client";

import { useEffect, useRef, type ReactNode } from "react";

export type Stage = { n: string; title: string; body: string; media: ReactNode };

/**
 * The home page's signature section: a rail of molten gold that pours down
 * the page as the visitor scrolls through the five stages from pit to bar.
 */
export default function PitToBar({ stages }: { stages: Stage[] }) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const start = window.innerHeight * 0.6;
      const p = Math.min(1, Math.max(0, (start - r.top) / r.height));
      el.style.setProperty("--pour", p.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <ol className="pour" ref={ref}>
      <span className="pour-rail" aria-hidden="true">
        <span className="pour-fill" />
      </span>
      {stages.map((s) => (
        <li key={s.n} className="pour-stage">
          <div className="pour-text">
            <span className="pour-n">{s.n}</span>
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </div>
          <div className="pour-media">{s.media}</div>
        </li>
      ))}
    </ol>
  );
}
