import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
import VideoFacade from "@/components/VideoFacade";
import { YOUTUBE_CHANNEL_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Process — Base Aurum | Gold leaching & certified assay",
  description:
    "How Base Aurum turns ore into certified gold: carbon-in-leach processing at 85–92% recovery, a certified assay laboratory, and a verified pit-to-buyer trade chain.",
};

const FLOW = [
  { no: 1, title: "Ore acquisition", body: "Gold-bearing ore is purchased from local artisanal miners at transparent, spot-linked rates — giving producers a fair, reliable buyer." },
  { no: 2, title: "Crushing & milling", body: "Ore is crushed and milled into a fine powder — jaw crusher then ball mill — to expose the gold particles for recovery." },
  { no: 3, title: "Leaching (CIL)", body: "The milled ore enters a 6–8 tank carbon-in-leach cascade for 24–48 hours, where the gold dissolves into solution.", tag: "Carbon-in-leach" },
  { no: 4, title: "Carbon adsorption", body: "Granular activated carbon adsorbs the dissolved gold directly from the leach solution." },
  { no: 5, title: "Electrowinning", body: "Gold is stripped from the loaded carbon and recovered onto cathodes (Zadra / AARL elution)." },
  { no: 6, title: "Smelting", body: "The recovered gold is induction-smelted into doré bars, ready for assay, sale or onward refining." },
  { no: 7, title: "Detox & recycling", body: "NEMA-compliant cyanide detoxification (INCO SO₂/air) and water recycling close the loop — a zero-discharge operation.", tag: "NEMA-compliant" },
];

const CHAIN = [
  { title: "Verified seller", body: "KYC/KYB: permits, licences, tax compliance." },
  { title: "Assay & authenticate", body: "Certified lab confirms purity and weight." },
  { title: "Provenance", body: "Digital chain-of-custody from pit to refiner." },
  { title: "Escrow settlement", body: "Funds release only on verified delivery." },
  { title: "Verified buyer", body: "Audit-ready compliance record delivered." },
];

const GALLERY = [
  { src: "/assets/open-pit.jpg", alt: "Open-pit artisanal gold workings", cap: "Open-pit workings, Nyatike", span: true },
  { src: "/assets/miners-reef.jpg", alt: "Miners at the reef underground", cap: "Working the reef", span: false },
  { src: "/assets/miners-belt.jpg", alt: "Miners across the Migori gold belt", cap: "The Migori belt", span: false },
  { src: "/assets/gold-trade.jpg", alt: "Local gold trade under a shelter", cap: "The local gold trade", span: true },
];

export default function ProcessPage() {
  return (
    <div className="inner">
      <PageHero
        crumb="Process"
        eyebrow="How it works"
        title="From raw ore to certified gold."
        lead="We use a modern carbon-in-leach (CIL) process — the globally accepted alternative to mercury — recovering 85–92% of contained gold under NEMA-compliant conditions, with a certified assay lab at the centre of it all."
      />

      {/* PROCESS FLOW */}
      <section className="sec inner">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">The leaching process</span>
            <h2>Seven steps, fully controlled</h2>
            <hr className="gold-rule" />
          </Reveal>
          <div className="flow">
            {FLOW.map((step, i) => (
              <Reveal key={step.no} index={i} className="flow-step">
                <div className="no">{step.no}</div>
                <div>
                  <h3>{step.title}</h3>
                  <p>
                    {step.body}
                    {step.tag && <span className="tag">{step.tag}</span>}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CIL VS MERCURY */}
      <section className="sec inner sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Why carbon-in-leach</span>
            <h2>More gold, far less harm</h2>
            <hr className="gold-rule" />
            <p>
              Mercury amalgamation — still used by most artisanal operators in
              Nyatike — leaves most of the gold behind and contaminates people and
              water. CIL is the better answer on every measure.
            </p>
          </Reveal>
          <div className="compare">
            <Reveal className="box good">
              <div className="pct">85–92%</div>
              <h4>Carbon-in-leach (our method)</h4>
              <p>
                High recovery under controlled, NEMA-compliant conditions, with
                cyanide detoxified and water recycled before anything leaves the
                site.
              </p>
            </Reveal>
            <Reveal index={1} className="box bad">
              <div className="pct">40–60%</div>
              <h4>Mercury amalgamation</h4>
              <p>
                Low recovery and serious, well-documented contamination risk to
                people and to water sources such as the River Kuja.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ASSAY LAB */}
      <section className="sec inner">
        <div className="container split">
          <Reveal className="prose">
            <span className="eyebrow">Certified testing</span>
            <h3>An assay laboratory the market can trust.</h3>
            <p>
              No certified lab currently operates within Nyatike Constituency. Ours
              issues <strong>formal, stamped certificates</strong> — the trust
              infrastructure the corridor has always lacked.
            </p>
            <p>
              We offer fire assay, atomic-absorption spectroscopy (AAS) and density
              testing, with turnaround from one to 48 hours depending on method.
              Certified results let miners prove what their gold is really worth —
              and let buyers act with confidence.
            </p>
            <ul style={{ listStyle: "none", marginTop: 6 }}>
              <li style={{ padding: "9px 0", borderTop: "1px solid var(--line)", color: "var(--ink-soft)" }}>
                <strong style={{ color: "var(--gold-deep)" }}>Fire assay</strong> — the industry benchmark for gold content.
              </li>
              <li style={{ padding: "9px 0", borderTop: "1px solid var(--line)", color: "var(--ink-soft)" }}>
                <strong style={{ color: "var(--gold-deep)" }}>AAS &amp; density testing</strong> — fast, precise verification.
              </li>
              <li style={{ padding: "9px 0", borderTop: "1px solid var(--line)", color: "var(--ink-soft)" }}>
                <strong style={{ color: "var(--gold-deep)" }}>KEBS-certified reporting</strong> — stamped certificates buyers accept.
              </li>
            </ul>
          </Reveal>
          <Reveal index={1} className="figure wide framed">
            <Image src="/assets/ore-sorting.jpg" alt="Miners sorting and processing gold-bearing ore in the Migori belt" width={800} height={500} />
            <span className="cap">Sorting ore before processing — value starts with accurate testing</span>
          </Reveal>
        </div>
      </section>

      {/* PIT TO BUYER CHAIN */}
      <section className="sec inner sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">The trade chain</span>
            <h2>One safe path from pit to buyer</h2>
            <hr className="gold-rule" />
            <p>
              Beyond processing, every deal we broker moves through five connected
              checkpoints — so the advance-fee scam simply cannot happen, and each
              transaction leaves an audit-ready record.
            </p>
          </Reveal>
          <div className="chain">
            {CHAIN.map((node, i) => (
              <Reveal key={node.title} index={i} className="node">
                <div className="circle">{i + 1}</div>
                <h4>{node.title}</h4>
                <p>{node.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section className="sec inner">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">On the ground</span>
            <h2>Where the gold comes from</h2>
            <hr className="gold-rule" />
          </Reveal>
          <div className="gallery">
            {GALLERY.map((g, i) => (
              <Reveal key={g.src} index={i} className={`g${g.span ? " span2" : ""}`}>
                <Image src={g.src} alt={g.alt} fill style={{ objectFit: "cover" }} />
                <span className="cap">{g.cap}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WATCH */}
      <section className="sec inner sec-sand" id="watch">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Watch</span>
            <h2>Inside our operations</h2>
            <hr className="gold-rule" />
            <p>
              Short films from our YouTube channel — see what a Base Aurum leaching
              site and laboratory actually look like.
            </p>
          </Reveal>
          <div className="videos">
            <Reveal>
              <VideoFacade id="yAouzZpWYPU" title="How a leaching site looks" desc="Inside a working gold leaching site." />
            </Reveal>
            <Reveal index={1}>
              <VideoFacade id="OStsnxKRjTg" title="One of our leaching sites" desc="A closer look at a Base Aurum site." />
            </Reveal>
            <Reveal index={2} className="video">
              <a className="frame play-card" href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener">
                <span className="pbtn">
                  <svg viewBox="0 0 24 24" fill="currentColor" width="26" height="26">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </span>
                <span className="pl">Laboratory walk-through — watch on our YouTube channel</span>
              </a>
              <div className="vcap">
                <b>Inside the laboratory</b>
                <span>A walk-through of our assay lab.</span>
              </div>
            </Reveal>
          </div>
          <Reveal className="center" style={{ marginTop: 40 }}>
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener" className="btn btn-outline">
              Visit our YouTube channel
            </a>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="sec-tight cta-band cta-cream">
        <Reveal className="container">
          <span className="eyebrow gold">Bring us your ore — or your order</span>
          <h2>Process with confidence. Buy with proof.</h2>
          <p>Miners, traders and buyers: talk to us about processing, testing and verified supply.</p>
          <Link href="/contact" className="btn btn-clay">
            Get in touch
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
