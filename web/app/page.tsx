import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Base Aurum — Minerals & Gold | East Africa · Nairobi",
  description:
    "Base Aurum is a diversified gold company headquartered in Nairobi, operating across East Africa — gold leaching and processing, gold deals, and the verified trade that connects miners in Kenya, Tanzania, Uganda, DR Congo and Sudan to the world.",
};

const PILLARS = [
  {
    n: "01",
    title: "Gold Leaching & Processing",
    body: "We recover and refine gold from ore using modern carbon-in-leach processing — achieving 85–92% recovery under NEMA-compliant conditions, far above mercury methods.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 20h16M6 20V10l6-4 6 4v10M9.5 20v-4h5v4" />
        <circle cx="12" cy="11.4" r="1.3" />
      </svg>
    ),
  },
  {
    n: "02",
    title: "Gold Deals & Trading",
    body: "We buy processed gold at transparent, spot-linked rates and structure deals with verified counterparties, with escrow-coordinated settlement so funds move only on verified delivery.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v10M9.5 9.2c0-1.2 1.1-1.8 2.5-1.8s2.5.7 2.5 1.9c0 2.4-5 1.4-5 3.8 0 1.2 1.1 1.9 2.5 1.9s2.5-.6 2.5-1.8" />
      </svg>
    ),
  },
  {
    n: "03",
    title: "Connecting Miners & Markets",
    body: "We bridge local artisanal producers to refiners, jewellers and global buyers — carrying assay, provenance and compliance the whole way, so honest gold reaches premium markets.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
      </svg>
    ),
  },
];

const TRUST = [
  {
    title: "Kenya-rooted",
    body: "We understand and operate inside a market that outsiders find opaque and risky.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M12 21s-7-4.4-7-10a7 7 0 0 1 14 0c0 5.6-7 10-7 10Z" />
        <circle cx="12" cy="11" r="2.4" />
      </svg>
    ),
  },
  {
    title: "Certified & compliant",
    body: "KEBS-certified assay, NEMA-compliant processing, and audit-ready due diligence.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M9 12l2 2 4-4" />
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />
      </svg>
    ),
  },
  {
    title: "A system of record",
    body: "Every verified deal adds assay and provenance data competitors can't copy.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <path d="M4 6h16v12H4zM4 10h16M9 14h6" />
      </svg>
    ),
  },
  {
    title: "Fair & ethical",
    body: "Better recovery and transparent rates mean fairer value for honest miners.",
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
      </svg>
    ),
  },
];

export default function HomePage() {
  return (
    <div className="home">
      <Hero />
      <Marquee />

      {/* WHAT WE DO */}
      <section className="sec dark">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow gold">What we do</span>
            <h2>Three businesses, one trusted chain</h2>
            <hr className="gold-rule" />
            <p>
              From ore at the pit to certified gold in a buyer&apos;s hands, Base Aurum
              operates the connected steps that make African gold safe to process,
              trade and source.
            </p>
          </Reveal>
          <div className="pillars">
            {PILLARS.map((p, i) => (
              <Reveal key={p.n} index={i} className="pillar-card">
                <span className="pn">{p.n}</span>
                <div className="ic">{p.icon}</div>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SITES FEATURE BAND */}
      <section className="sec feature">
        <div className="bg">
          <Image
            src="/assets/open-pit.jpg"
            alt="Open-pit artisanal gold workings in the Migori belt, Kenya"
            fill
            sizes="100vw"
            style={{ objectFit: "cover" }}
          />
        </div>
        <div className="container">
          <Reveal className="feature-inner">
            <span className="eyebrow gold">Our footprint</span>
            <h2>From the Migori belt, across East Africa</h2>
            <p>
              Base Aurum began in Nyatike, Migori County — one of Kenya&apos;s richest
              informal gold zones — and now runs over five leaching projects across
              the region: two completed sites in Kenya, and three more in development
              in Tanzania and Uganda.
            </p>
            <p>
              Wherever we operate, the job is the same: turn raw, informal supply into
              properly processed, certified, traceable gold the world can buy with
              confidence.
            </p>
            <div className="site-chips">
              <span className="chip">
                <span className="dot" />
                Kenya — Nyatike &amp; Rakwaro (completed)
              </span>
              <span className="chip">
                <span className="dot" />
                Tanzania — Geita (in development)
              </span>
              <span className="chip">
                <span className="dot" />
                Uganda — Karamoja (in development)
              </span>
            </div>
            <Link href="/process#watch" className="btn btn-ghost-light" style={{ marginTop: 26 }}>
              <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16">
                <path d="M8 5v14l11-7z" />
              </svg>
              Watch our sites
            </Link>
          </Reveal>
        </div>
      </section>

      {/* WHY US */}
      <section className="sec dark-2">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow gold">Why Base Aurum</span>
            <h2>A business built on trust</h2>
            <hr className="gold-rule" />
            <p>
              In a market defined by suspicion and fake-gold fraud, our edge is being
              trusted — and provably so. Compliance here is not overhead; it is the
              product.
            </p>
          </Reveal>
          <div className="trust-row">
            {TRUST.map((t, i) => (
              <Reveal key={t.title} index={i} className="trust">
                <div className="ic">{t.icon}</div>
                <h4>{t.title}</h4>
                <p>{t.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA BAND */}
      <section className="sec-tight dark cta-band">
        <Reveal className="container">
          <span className="eyebrow gold">Let&apos;s talk gold</span>
          <h2>Buy traceable gold. Sell with trust. Partner on the build.</h2>
          <p>
            Whether you&apos;re a global buyer, a miner or cooperative, or an investor
            exploring the opportunity — we&apos;d like to hear from you.
          </p>
          <Link href="/contact" className="btn btn-gold">
            Get in touch
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
