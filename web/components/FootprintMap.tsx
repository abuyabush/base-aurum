"use client";

import dynamic from "next/dynamic";
import { Suspense, useEffect, useRef, useState } from "react";
import { SITES, STATUS_LABEL } from "@/content/sites";
import { hasWebGL, pickQuality, type Quality } from "./three/capability";

const MapScene = dynamic(() => import("./three/EastAfricaMapScene"), { ssr: false });

// The list is the real content (crawlable, keyboard-friendly); the 3D map
// mirrors its selection. Only leaching sites and HQ are listed here; the
// sourcing regions appear on the map and in the network strip below it.
const LISTED = SITES.filter((s) => s.status !== "sourcing");

export default function FootprintMap() {
  const box = useRef<HTMLDivElement>(null);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [selected, setSelected] = useState<string | null>("nyatike");

  // Only load the map's JS once it is about to scroll into view.
  useEffect(() => {
    if (!hasWebGL()) return;
    const el = box.current!;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setQuality(pickQuality());
          io.disconnect();
        }
      },
      { rootMargin: "400px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="map-wrap">
      <div>
        <span className="eyebrow">Our footprint</span>
        <h2 className="display" style={{ fontSize: "clamp(2.4rem,4.6vw,3.8rem)", margin: "20px 0 22px" }}>
          Rooted in Africa. Connected to global markets.
        </h2>
        <p style={{ color: "var(--ink-soft)", fontSize: "1.05rem" }}>
          Base Aurum began in Nyatike, Migori County, one of Kenya&apos;s richest informal
          gold zones. Two leaching projects in Kenya are complete; three more, in Tanzania,
          Uganda and the wider region, are in development and not yet operating.
        </p>
        <ul className="site-list">
          {LISTED.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={selected === s.id}
                onClick={() => setSelected(s.id)}
                onMouseEnter={() => setSelected(s.id)}
                onFocus={() => setSelected(s.id)}
              >
                <span>
                  <b>{s.name}</b>
                  <small>{s.country}</small>
                </span>
                <span className={`badge ${s.status === "development" ? "dev" : "done"}`}>
                  {STATUS_LABEL[s.status]}
                </span>
              </button>
            </li>
          ))}
          <li>
            <button type="button" disabled style={{ cursor: "default" }}>
              <span>
                <b>A further regional site</b>
                <small>East Africa</small>
              </span>
              <span className="badge dev">In development</span>
            </button>
          </li>
        </ul>
      </div>

      <div ref={box} className={`map-canvas dark${quality ? " is-live" : ""}`}>
        <p className="map-fallback">
          Kenya · Uganda · Tanzania · DR Congo · Sudan. Our sites and sourcing regions are
          listed alongside.
        </p>
        {quality && (
          <Suspense fallback={null}>
            <MapScene selected={selected} onSelect={setSelected} quality={quality} />
          </Suspense>
        )}
        <div className="map-legend" aria-hidden="true">
          <span><i className="l-done" />Completed / HQ</span>
          <span><i className="l-dev" />In development</span>
          <span><i className="l-src" />Sourcing</span>
        </div>
      </div>
    </div>
  );
}
