"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_LINKS } from "@/lib/site";

export default function Nav() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  return (
    <header className={`n2${scrolled ? " is-scrolled" : ""}${open ? " is-open" : ""}`}>
      <div className="n2-inner">
        <Link className="n2-brand" href="/" aria-label="Base Aurum home">
          <img src="/brand/ba-monogram-dark.svg" alt="" width={30} height={30} />
          <span>
            Base Aurum
            <small>African gold company</small>
          </span>
        </Link>
        <nav className="n2-links" aria-label="Main">
          {NAV_LINKS.filter((l) => l.href !== "/").map((link) => (
            <Link key={link.href} href={link.href} aria-current={pathname === link.href ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
        </nav>
        <Link href="/contact" className="pill pill-dark n2-cta">
          Get in touch
        </Link>
        <button className="n2-toggle" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          <span />
          <span />
        </button>
      </div>
      <div className="n2-sheet" hidden={!open}>
        {NAV_LINKS.map((link, i) => (
          <Link key={link.href} href={link.href} style={{ transitionDelay: `${i * 40}ms` }}>
            <i>0{i + 1}</i>
            {link.label}
          </Link>
        ))}
        <Link href="/contact" className="pill pill-dark">
          Get in touch ↗
        </Link>
      </div>
    </header>
  );
}
