"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * "One pour": a melt-and-pour clip scrubbed frame by frame by the scroll.
 * The clip is pre-cut into JPEG frames (public/media/pour/f-000.jpg ...),
 * which scrub smoothly in every browser, unlike seeking a <video>.
 *
 * Layout: the frame window stays pinned on the right, chapters of copy
 * change on the left, a handwritten note names what is happening, and the
 * last chapter brings in a product card.
 *
 * Without JS or with reduced motion: chapters render as a normal list next
 * to a still of the finished bar.
 */

const FRAMES = 183;
const FPS = 12;
const END = (FRAMES - 1) / FPS;
const frameSrc = (i: number) => `/media/pour/f-${String(i).padStart(3, "0")}.jpg`;

// Scroll progress through the section -> clip time (seconds).
const MAP: [number, number][] = [
  [0, 0],
  [0.28, 4.9],
  [0.56, 9.6],
  [0.8, END],
];
const timeAt = (p: number) => {
  if (p <= 0) return 0;
  for (let k = 1; k < MAP.length; k++) {
    const [p1, t1] = MAP[k];
    const [p0, t0] = MAP[k - 1];
    if (p <= p1) return t0 + ((p - p0) / (p1 - p0)) * (t1 - t0);
  }
  return END;
};

const CHAPTERS = [
  {
    n: "01",
    mega: ["Melt it", "down."],
    body: "Gold concentrate recovered at our leaching sites goes into the crucible. At 1,064 °C the gold melts and the impurities rise as slag.",
  },
  {
    n: "02",
    mega: ["One", "pour."],
    body: "The melt goes into a single mould: one bar, one batch, one record. Nothing from another batch is mixed in.",
  },
  {
    n: "03",
    mega: ["Poured,", "not promised."],
    body: "The bar is quenched, cleaned and weighed, then fire-assayed in our lab before any buyer sees a price.",
  },
];
const CHAPTER_AT = [0, 0.27, 0.55];
const CARD_AT = 0.78;

const NOTES: { from: number; to: number; text: string }[] = [
  { from: 0.4, to: 4.8, text: "concentrate from Migori" },
  { from: 5.1, to: 9.4, text: "1,064 °C" },
  { from: 9.8, to: 13.0, text: "quenched in water" },
  { from: 13.2, to: END + 1, text: "a Base Aurum doré bar" },
];

export default function PourScroll() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const note = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [card, setCard] = useState(false);
  const [noteText, setNoteText] = useState(NOTES[0].text);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLive(true);
  }, []);

  useEffect(() => {
    if (!live) return;
    const el = section.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const imgs: (HTMLImageElement | null)[] = new Array(FRAMES).fill(null);
    const ready: boolean[] = new Array(FRAMES).fill(false);
    let started = false;
    let raf = 0;
    let shown = -1;
    let t = 0;
    let last = performance.now();
    let visible = false;

    // Load coarse frames first, then fill in, so scrubbing works early.
    const load = () => {
      if (started) return;
      started = true;
      const order: number[] = [];
      for (const step of [16, 8, 4, 2, 1])
        for (let i = 0; i < FRAMES; i += step) if (!order.includes(i)) order.push(i);
      let next = 0;
      const pump = () => {
        if (next >= order.length) return;
        const i = order[next++];
        const im = new Image();
        im.decoding = "async";
        im.onload = () => {
          ready[i] = true;
          shown = -1; // allow a redraw with a closer frame
          pump();
        };
        im.onerror = pump;
        im.src = frameSrc(i);
        imgs[i] = im;
      };
      for (let k = 0; k < 6; k++) pump();
    };

    const nearestReady = (i: number) => {
      for (let d = 0; d < FRAMES; d++) {
        if (i - d >= 0 && ready[i - d]) return i - d;
        if (i + d < FRAMES && ready[i + d]) return i + d;
      }
      return -1;
    };

    const size = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      shown = -1;
    };

    const draw = (i: number) => {
      const im = imgs[i]!;
      const cw = cv.width, ch = cv.height;
      const s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight); // cover
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      ctx.drawImage(im, (cw - w) / 2, (ch - h) / 2, w, h);
    };

    const progress = () => {
      const r = el.getBoundingClientRect();
      const span = r.height - window.innerHeight;
      return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : 0;
    };

    let lastChapter = -1, lastCard = false, lastNote = "";
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      const p = progress();
      const goal = timeAt(p);
      // Damped follow with a speed cap: smooth, but never a long lag.
      let step = (goal - t) * (1 - Math.exp(-9 * dt));
      step = Math.max(-5 * dt, Math.min(5 * dt, step));
      t += step;
      if (Math.abs(goal - t) < 0.01) t = goal;

      const i = nearestReady(Math.round(t * FPS));
      if (i >= 0 && i !== shown) {
        draw(i);
        shown = i;
      }

      let c = 0;
      CHAPTER_AT.forEach((at, k) => p >= at && (c = k));
      if (c !== lastChapter) setChapter((lastChapter = c));
      const showCard = p >= CARD_AT;
      if (showCard !== lastCard) setCard((lastCard = showCard));

      const n = NOTES.find((x) => t >= x.from && t < x.to);
      if (note.current) {
        const o = n ? Math.max(0, Math.min(1, (t - n.from + 0.05) / 0.35, (n.to - t) / 0.3)) : 0;
        note.current.style.opacity = o.toFixed(3);
      }
      if (n && n.text !== lastNote) setNoteText((lastNote = n.text));
    };

    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) {
          load();
          last = performance.now();
        }
      },
      { rootMargin: "600px 0px" }
    );
    io.observe(el);
    size();
    window.addEventListener("resize", size);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", size);
    };
  }, [live]);

  return (
    <section ref={section} className={`pour-scroll${live ? " is-live" : ""}`} aria-label="One pour: from melt to bar">
      <div className="ps-pin">
        <div className="ps-frame">
          {/* still for no-JS / reduced motion; covered by the canvas when live */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="ps-still" src={frameSrc(FRAMES - 1)} alt="A freshly poured gold bar being cooled in water" />
          <canvas ref={canvas} className="ps-canvas" aria-hidden="true" />
          <span className="ps-tag">Smelting · illustrative footage</span>
        </div>

        <div ref={note} className="ps-note" aria-hidden="true">
          {noteText}
          <svg viewBox="0 0 62 40" aria-hidden="true">
            <path d="M2 4 C 18 6, 30 30, 56 30 M46 22 L57 30 L47 37" />
          </svg>
        </div>

        <div className="container ps-copy">
          <ol className="ps-chapters">
            {CHAPTERS.map((c, k) => (
              <li key={c.n} className={k === chapter && !card ? "on" : ""}>
                <span className="ps-n">{c.n}</span>
                <h2 className="mega">
                  {c.mega.map((line) => (
                    <span key={line} className="line">
                      <span>{line}</span>
                    </span>
                  ))}
                </h2>
                <p>{c.body}</p>
              </li>
            ))}
          </ol>

          <div className={`ps-card${card ? " show" : ""}`}>
            <span className="ps-n">04</span>
            <h3>The Base Aurum doré bar</h3>
            <p>
              Recovered with carbon-in-leach, smelted in a single pour, fire-assayed and sold
              with a full chain-of-custody record.
            </p>
            <ul className="ps-tags">
              <li>Fire-assayed</li>
              <li>Escrow-settled</li>
              <li>Full provenance</li>
            </ul>
            <div className="ps-row">
              <span>
                <b>Spot-linked</b> pricing
              </span>
              <Link href="/contact" className="btn btn-gold">
                Request a quote
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
