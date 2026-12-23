"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MENU, PORTAL_URL } from "@/lib/site";
import { StartConversation } from "./Conversation";

/*
 * Navigation in three parts:
 *  - at the top of a page: only the company name and a Menu button;
 *  - once the visitor scrolls down: a floating ribbon with Services,
 *    Explore and Insights dropdowns (it hides again back at the top);
 *  - the Menu button opens a side menu with everything in it.
 */
// React 18 does not know the inert attribute yet; pass it through as a string.
const inert = (on: boolean) => (on ? ({ inert: "" } as Record<string, string>) : {});

export default function Nav() {
  const pathname = usePathname();
  const [floating, setFloating] = useState(false);
  const [side, setSide] = useState(false);
  const [drop, setDrop] = useState<string | null>(null);
  const ribbon = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setFloating(window.scrollY > 140);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setSide(false);
    setDrop(null);
  }, [pathname]);

  useEffect(() => {
    if (!floating) setDrop(null);
  }, [floating]);

  useEffect(() => {
    document.documentElement.classList.toggle("cv-lock", side);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSide(false);
        setDrop(null);
      }
    };
    const onDown = (e: MouseEvent) => {
      if (ribbon.current && !ribbon.current.contains(e.target as Node)) setDrop(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [side]);

  const brand = (
    <Link className="n3-brand" href="/" aria-label="Base Aurum home">
      <img src="/brand/ba-monogram-dark.svg" alt="" width={30} height={30} />
      <span>
        Base Aurum
        <small>African gold company</small>
      </span>
    </Link>
  );

  const menuButton = (cls: string) => (
    <button className={cls} onClick={() => setSide(true)} aria-label="Open menu" aria-expanded={side} aria-controls="side-menu">
      <span className="n3-menu-word">Menu</span>
      <span className="n3-lines" aria-hidden="true">
        <i />
        <i />
      </span>
    </button>
  );

  return (
    <>
      {/* top of page: name + menu only */}
      <header className="n3-top">
        <div className="n3-top-inner">
          {brand}
          {menuButton("n3-menu")}
        </div>
      </header>

      {/* floating ribbon */}
      <div className={`n3-float${floating ? " is-on" : ""}`} aria-hidden={!floating} {...inert(!floating)}>
        <div className="n3-ribbon" ref={ribbon}>
          <Link className="n3-mark" href="/" aria-label="Base Aurum home">
            <img src="/brand/ba-monogram-dark.svg" alt="" width={26} height={26} />
            <span>Base Aurum</span>
          </Link>
          <nav className="n3-groups" aria-label="Main">
            {MENU.map((g) => (
              <div
                key={g.label}
                className={`n3-group${drop === g.label ? " is-open" : ""}`}
                onMouseEnter={() => window.matchMedia("(hover: hover)").matches && setDrop(g.label)}
                onMouseLeave={() => window.matchMedia("(hover: hover)").matches && setDrop(null)}
              >
                <button
                  type="button"
                  aria-expanded={drop === g.label}
                  onClick={() => setDrop((d) => (d === g.label ? null : g.label))}
                >
                  {g.label}
                  <svg viewBox="0 0 10 6" aria-hidden="true">
                    <path d="m1 1 4 4 4-4" />
                  </svg>
                </button>
                <div className="n3-drop">
                  <ul>
                    {g.items.map((it) => (
                      <li key={it.href}>
                        <Link href={it.href} aria-current={pathname === it.href ? "page" : undefined}>
                          <b>{it.label}</b>
                          {it.note && <small>{it.note}</small>}
                        </Link>
                      </li>
                    ))}
                  </ul>
                  {g.label === "Services" && (
                    <Link className="n3-all" href="/services">
                      All services →
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </nav>
          {PORTAL_URL && (
            <a className="n3-in" href={`${PORTAL_URL}/login`}>
              Member sign in
            </a>
          )}
          <span className="n3-cta-wrap" onClickCapture={() => setDrop(null)}>
            <StartConversation className="pill pill-dark n3-cta">Start a conversation</StartConversation>
          </span>
          {menuButton("n3-menu n3-menu-sm")}
        </div>
      </div>

      {/* side menu */}
      <div className={`n3-side${side ? " is-open" : ""}`} aria-hidden={!side} {...inert(!side)}>
        <div className="n3-scrim" onClick={() => setSide(false)} />
        <aside id="side-menu" className="n3-panel" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="n3-panel-head">
            {brand}
            <button className="n3-close" onClick={() => setSide(false)} aria-label="Close menu">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <div className="n3-panel-body">
            {MENU.map((g, gi) => (
              <section key={g.label} className="n3-sec">
                <span className="label">
                  0{gi + 1} · {g.label}
                </span>
                <ul>
                  {g.items.map((it) => (
                    <li key={it.href}>
                      <Link href={it.href}>
                        {it.label}
                        <span aria-hidden="true">→</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <div className="n3-panel-foot">
            <StartConversation className="pill pill-dark">Start a conversation ↗</StartConversation>
            <span className="n3-ends">
              {PORTAL_URL && (
                <a className="n3-home" href={`${PORTAL_URL}/login`}>
                  Member sign in
                </a>
              )}
              <Link href="/" className="n3-home">
                Home
              </Link>
            </span>
          </div>
        </aside>
      </div>
    </>
  );
}
