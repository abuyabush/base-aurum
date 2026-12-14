"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { hasWebGL, pickQuality, prefersReducedMotion, type Quality } from "./three/capability";

// The 3D scene is its own chunk and never renders on the server, so the
// hero copy and the stage list below are always in the HTML.
const Scene = dynamic(() => import("./three/PitToBarScene"), { ssr: false });

export type Step = { n: string; title: string; body: string };

// Scroll progress where each caption takes over (0 = hero).
const STEP_AT = [0.1, 0.31, 0.5, 0.67, 0.84];

/**
 * Home hero + "From Pit to Bar" journey.
 * - Default (no JS, no WebGL, reduced motion): a normal hero over a static
 *   poster, followed by the five stages as a readable list.
 * - Live: a tall scroll track; the sticky stage holds the 3D canvas and the
 *   captions swap as the gold moves from pit to bar.
 */
export default function PitToBar({ hero, steps }: { hero: ReactNode; steps: Step[] }) {
  const section = useRef<HTMLElement>(null);
  const progress = useRef(0);
  const [live, setLive] = useState<Quality | null>(null);
  const [active, setActive] = useState(true);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (prefersReducedMotion() || !hasWebGL()) return;
    setLive(pickQuality());
  }, []);

  useEffect(() => {
    if (!live) return;
    const el = section.current!;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
      progress.current = p;
      let s = -1;
      STEP_AT.forEach((at, i) => {
        if (p >= at) s = i;
      });
      setStep(s);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Stop rendering entirely once the section is off screen.
    const io = new IntersectionObserver(([e]) => setActive(e.isIntersecting), { rootMargin: "100px" });
    io.observe(el);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, [live]);

  return (
    <section ref={section} className={`ptb${live ? " is-live" : ""}`} aria-label="From pit to bar">
      <div className="ptb-stage">
        <div className="ptb-poster" aria-hidden="true" />
        <div className="ptb-dust" aria-hidden="true" />
        <span className="watermark ptb-au" aria-hidden="true">
          Au
        </span>
        {live && (
          <div className="ptb-canvas">
            <Suspense fallback={null}>
              <Scene progress={progress} quality={live} active={active} />
            </Suspense>
          </div>
        )}

        <div className={`container ptb-hero${step >= 0 ? " gone" : ""}`}>{hero}</div>

        <ol className="container ptb-steps">
          {steps.map((s, i) => (
            <li key={s.n} className={`ptb-step${i === step ? " on" : ""}`}>
              <span className="n">{s.n}</span>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </li>
          ))}
        </ol>

        <ol className={`ptb-progress${step >= 0 ? " shown" : ""}`} aria-hidden="true">
          {steps.map((s, i) => (
            <li key={s.n} className={i === step ? "on" : ""}>
              {s.title}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
