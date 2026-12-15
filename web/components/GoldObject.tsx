"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { hasWebGL, prefersReducedMotion } from "./three/capability";
import type { GoldKind } from "./three/GoldObjectScene";

const Scene = dynamic(() => import("./three/GoldObjectScene"), { ssr: false });

/**
 * A 3D gold bar or ore rock. Without WebGL (or with reduced motion) it shows
 * a still CSS version, so the layout never has a hole in it.
 */
export default function GoldObject({ kind, className = "" }: { kind: GoldKind; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [onScreen, setOnScreen] = useState(true);

  useEffect(() => {
    if (prefersReducedMotion() || !hasWebGL()) return;
    setLive(true);
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting), { rootMargin: "120px" });
    io.observe(box.current!);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} className={`gold-obj gold-${kind} ${className}`} aria-hidden="true">
      {live ? <Scene kind={kind} active={onScreen} /> : <div className="gold-still" />}
    </div>
  );
}
