import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import PitToBar, { type Step } from "@/components/PitToBar";
import FootprintMap from "@/components/FootprintMap";
import PourScroll from "@/components/PourScroll";
import VideoLoop from "@/components/VideoLoop";
import { CLIPS, MOLTEN_POUR_LOOP_END } from "@/content/media";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/lib/site";

const STEPS: Step[] = [
  {
    n: "01",
    title: "Raw ore",
    body: "Gold-bearing ore is bought from licensed and artisanal miners at transparent, spot-linked rates, only from sellers who have passed KYC.",
  },
  {
    n: "02",
    title: "Crush & mill",
    body: "Ore is crushed and milled to a fine powder, exposing the gold locked inside the rock.",
  },
  {
    n: "03",
    title: "Leach",
    body: "Carbon-in-leach recovers 85–92% of the gold, against 40–60% for mercury, with cyanide detoxified and water recycled under NEMA rules.",
  },
  {
    n: "04",
    title: "Carbon & smelt",
    body: "Gold loaded on carbon is stripped, electrowon and smelted into doré, then fire-assayed in our lab.",
  },
  {
    n: "05",
    title: "Certified bar",
    body: "A stamped, assayed bar with a full provenance record, settled through escrow so funds move only on verified delivery.",
  },
];

const PILLARS = [
  {
    n: "01",
    title: "Leaching & processing",
    body: "Modern carbon-in-leach plants that recover far more gold than mercury, under NEMA-compliant conditions.",
    href: "/process",
  },
  {
    n: "02",
    title: "Gold deals & trading",
    body: "Spot-linked buying and structured deals with verified counterparties, settled through escrow.",
    href: "/opportunity",
  },
  {
    n: "03",
    title: "Miners to markets",
    body: "Assay, provenance and OECD/LBMA-aligned compliance carried from local producers to refiners and global buyers.",
    href: "/about",
  },
];

const NETWORK = [
  { country: "Kenya", regions: "Migori, Kakamega" },
  { country: "Tanzania", regions: "Geita, Kahama, Tarime, Chunya" },
  { country: "Uganda", regions: "Karamoja, Mubende, Busia" },
  { country: "DR Congo", regions: "Ituri, South Kivu" },
  { country: "Sudan", regions: "Nile State, Nubian Desert" },
];

const TRUST = [
  { title: "Certified assay", body: "KEBS-certified testing and stamped assay certificates." },
  { title: "Escrow settlement", body: "Funds release only on verified delivery. No advance fees, ever." },
  { title: "Full provenance", body: "A chain-of-custody record from the pit to the refiner." },
  { title: "OECD-aligned", body: "KYC and responsible-sourcing checks on every counterparty." },
];

const MARQUEE = [
  "Connecting African gold to the world, safely",
  "Pit to bar, fully traceable",
  "85–92% recovery without mercury",
  "Escrow-settled, KYC-verified",
  "Headquartered in Nairobi",
];

export default function HomePage() {
  return (
    <div className="home">
      <PitToBar
        steps={STEPS}
        hero={
          <div className="copy">
            <Reveal className="eyebrow">Headquartered in Nairobi · Operating across East Africa</Reveal>
            <Reveal index={1}>
              <h1 className="display">
                Connecting African gold to the world, <span className="gold-text">safely.</span>
              </h1>
            </Reveal>
            <Reveal index={2}>
              <p className="lead">
                We process, trade and certify gold across East Africa, so international buyers
                and investors can source it with proof, not promises.
              </p>
            </Reveal>
            <Reveal index={3} className="hero-cta">
              <Link href="/contact" className="btn btn-gold">
                Talk to our gold desk
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <Link href="/process" className="btn btn-ghost-light">
                See how it works
              </Link>
            </Reveal>
            <Reveal index={4} className="scroll-cue">
              <i aria-hidden="true" />
              Scroll: from pit to bar
            </Reveal>
          </div>
        }
      />

      {/* STATS */}
      <div className="stats-band">
        <div className="container hero-stats">
          <div>
            <b>5+</b>
            <span>Leaching projects in Kenya, Tanzania and Uganda</span>
          </div>
          <div>
            <b>85–92%</b>
            <span>Gold recovery with carbon-in-leach, vs 40–60% with mercury</span>
          </div>
          <div>
            <b>5</b>
            <span>Countries in our verified sourcing network</span>
          </div>
          <div>
            <b>KYC</b>
            <span>OECD-aligned due diligence on every counterparty</span>
          </div>
        </div>
      </div>

      {/* ONE POUR: scroll-scrubbed melt and pour */}
      <PourScroll />

      {/* MARQUEE */}
      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
      </div>

      {/* WHAT WE DO */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">What we do</span>
            <h2 className="display">Three businesses. One trusted chain.</h2>
          </Reveal>
          <div className="rows">
            {PILLARS.map((p, i) => (
              <Reveal key={p.n} index={i}>
                <Link href={p.href} className="row">
                  <span className="row-n">{p.n}</span>
                  <h3>{p.title}</h3>
                  <p>{p.body}</p>
                  <span className="row-go" aria-hidden="true">→</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* AT THE FACE: full-bleed field footage */}
      <section className="field-band">
        <VideoLoop clip={CLIPS.excavator} className="fill" />
        <div className="container">
          <Reveal>
            <span className="hand">at the face</span>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mega">
              <span className="line"><span>Hard rock.</span></span>
              <span className="line"><span><em>Honest gold.</em></span></span>
            </h2>
          </Reveal>
          <Reveal index={2} className="fb-row">
            <p>
              We start where the gold starts: at the face, with licensed and artisanal miners
              who sell to us at transparent, spot-linked rates.
            </p>
            <Link href="/about" className="btn btn-ghost-light">
              Meet the sites
            </Link>
          </Reveal>
        </div>
      </section>

      {/* THESIS */}
      <section className="statement">
        <Image src="/assets/open-pit.jpg" alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
        <div className="container">
          <Reveal>
            <span className="eyebrow">The gold gap</span>
          </Reveal>
          <Reveal index={1}>
            <p className="display statement-text" style={{ marginTop: 24 }}>
              The world has enough gold. <span className="gold-text">It lacks gold it can trust.</span>
            </p>
          </Reveal>
          <Reveal index={2}>
            <p className="statement-sub">
              Price discovery and liquidity are world-class. Provenance, certified processing and
              safe settlement in African gold are not. Base Aurum turns informal ore into
              certified, traceable gold that reaches legitimate markets at a fair price.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FOOTPRINT */}
      <section className="sec sec-sand map-sec">
        <div className="container">
          <FootprintMap />
          <div className="net-strip">
            {NETWORK.map((n, i) => (
              <Reveal key={n.country} index={i} className="net">
                <div className="flag">{n.country}</div>
                <div className="rg">{n.regions}</div>
              </Reveal>
            ))}
          </div>
          <p className="fine-print" style={{ textAlign: "left", margin: "22px 0 0" }}>
            All sourcing is subject to KYC and OECD due diligence for high-risk and
            conflict-affected areas.
          </p>
        </div>
      </section>

      {/* FROM THE FIELD: footage + existing photography */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">From the field</span>
            <h2 className="display">Real sites. Real people. Real gold.</h2>
            <p>Unstaged footage and photographs from the Migori gold belt and our leaching sites.</p>
          </Reveal>
          <div className="field-grid">
            <Reveal className="fg-video">
              <VideoLoop clip={CLIPS.goldMontage} className="fill" />
            </Reveal>
            <Reveal index={1} className="fg-wide">
              <Image src="/assets/miners-belt.jpg" alt="Miners across the Migori gold belt" fill sizes="(max-width: 980px) 100vw, 60vw" style={{ objectFit: "cover" }} />
              <span className="cap">The Migori gold belt</span>
            </Reveal>
            <Reveal index={2}>
              <Image src="/assets/ore-sorting.jpg" alt="Miners sorting gold-bearing ore before processing" fill sizes="(max-width: 980px) 50vw, 30vw" style={{ objectFit: "cover" }} />
              <span className="cap">Sorting ore</span>
            </Reveal>
            <Reveal index={3}>
              <Image src="/assets/gold-trade.jpg" alt="Gold being traded and sorted in the Migori belt" fill sizes="(max-width: 980px) 50vw, 30vw" style={{ objectFit: "cover" }} />
              <span className="cap">Weighing and trade</span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* TRUST */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Why investors work with us</span>
            <h2 className="display">Proof at every step.</h2>
            <p>
              In a market known for fake gold and advance-fee fraud, compliance is not overhead.
              It is the product.
            </p>
          </Reveal>
          <div className="proof">
            {TRUST.map((t, i) => (
              <Reveal key={t.title} index={i} className="proof-item">
                <span className="proof-n">0{i + 1}</span>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-big has-video">
        <VideoLoop clip={CLIPS.moltenPour} className="fill" loopEnd={MOLTEN_POUR_LOOP_END} />
        <div className="container">
          <Reveal>
            <span className="eyebrow">Buyers · Investors · Miners</span>
            <h2 className="mega">
              <span className="line"><span>Let&apos;s talk</span></span>
              <span className="line"><span><em>gold.</em></span></span>
            </h2>
          </Reveal>
          <Reveal index={1} className="cta-lines">
            <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </Reveal>
          <Reveal index={2}>
            <Link href="/contact" className="btn btn-gold">
              Send an enquiry
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
