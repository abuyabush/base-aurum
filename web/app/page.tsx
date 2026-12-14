import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import Reveal from "@/components/Reveal";
import PitToBar from "@/components/PitToBar";
import VideoLoop from "@/components/VideoLoop";
import { CLIPS } from "@/content/media";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/lib/site";

const Photo = ({ src, alt }: { src: string; alt: string }) => (
  <div className="photo">
    <Image src={src} alt={alt} fill sizes="(max-width: 980px) 100vw, 40vw" style={{ objectFit: "cover" }} />
  </div>
);

const STAGES = [
  {
    n: "01",
    title: "Mine",
    body: "Gold-bearing ore is bought from licensed and artisanal miners at transparent, spot-linked rates, from sellers who have passed KYC.",
    media: <VideoLoop clip={CLIPS.excavator} className="fill" />,
  },
  {
    n: "02",
    title: "Sort & mill",
    body: "Ore is sorted, crushed and milled to a fine powder, exposing the gold for recovery.",
    media: <Photo src="/assets/ore-sorting.jpg" alt="Miners sorting gold-bearing ore before processing" />,
  },
  {
    n: "03",
    title: "Leach & recover",
    body: "Carbon-in-leach recovers 85–92% of the gold, against 40–60% for mercury, with cyanide detoxified and water recycled under NEMA rules.",
    media: <Photo src="/assets/ore-handling.jpg" alt="Ore handling at the Nyatike (Osiri) leaching site" />,
  },
  {
    n: "04",
    title: "Assay & certify",
    body: "Our lab runs fire assay, AAS and density tests and issues stamped certificates buyers accept.",
    media: <Photo src="/assets/miners-reef.jpg" alt="Artisanal miners at a gold reef in the Migori belt" />,
  },
  {
    n: "05",
    title: "Trade & deliver",
    body: "Deals settle through escrow, so funds move only on verified delivery, with a full provenance record from pit to buyer.",
    media: <Photo src="/assets/gold-trade.jpg" alt="Gold being traded and sorted in the Migori belt" />,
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
    body: "Assay, provenance and compliance carried all the way from local producers to refiners and global buyers.",
    href: "/about",
  },
];

const TRUST = [
  { title: "Certified assay", body: "KEBS-certified testing and stamped assay certificates." },
  { title: "Escrow settlement", body: "Funds release only on verified delivery. No advance fees, ever." },
  { title: "Full provenance", body: "A chain-of-custody record from the pit to the refiner." },
  { title: "OECD-aligned", body: "KYC and responsible-sourcing checks on every counterparty." },
];

export default function HomePage() {
  return (
    <div className="home">
      <Hero />

      {/* PIT TO BAR */}
      <section className="sec">
        <div className="container pour-wrap">
          <Reveal className="pour-head">
            <span className="eyebrow">How your gold is made</span>
            <h2 className="display">
              From pit
              <br />
              <span className="molten">to bar.</span>
            </h2>
            <p>
              Five controlled stages, one accountable company. Scroll to follow the
              gold.
            </p>
            <Link href="/process" className="text-link">
              The full process →
            </Link>
          </Reveal>
          <PitToBar stages={STAGES} />
        </div>
      </section>

      {/* STATEMENT */}
      <section className="statement">
        <Image src="/assets/open-pit.jpg" alt="" fill sizes="100vw" style={{ objectFit: "cover" }} />
        <div className="container">
          <Reveal>
            <p className="display statement-text">
              The world has enough gold.
              <br />
              <span className="molten">It lacks gold it can trust.</span>
            </p>
          </Reveal>
          <Reveal index={1}>
            <p className="statement-sub">
              Price discovery and liquidity are world-class. Provenance, certified
              processing and safe settlement in African gold are not. That gap is
              where Base Aurum works.
            </p>
          </Reveal>
        </div>
      </section>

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

      {/* FOOTPRINT */}
      <section className="sec alt">
        <div className="container split">
          <Reveal className="prose">
            <span className="eyebrow">Our footprint</span>
            <h2 className="display">Rooted in Migori. Built for East Africa.</h2>
            <p>
              Base Aurum began in Nyatike, Migori County, one of Kenya&apos;s richest
              informal gold zones. Today we run over five leaching projects: two
              completed in Kenya and three in development in Tanzania and Uganda.
            </p>
            <ul className="sites">
              <li>
                <b>Nyatike (Osiri), Kenya</b>
                <span className="badge done">Completed</span>
              </li>
              <li>
                <b>Rakwaro, Rongo, Kenya</b>
                <span className="badge done">Completed</span>
              </li>
              <li>
                <b>Geita, Tanzania</b>
                <span className="badge dev">In development</span>
              </li>
              <li>
                <b>Karamoja, Uganda</b>
                <span className="badge dev">In development</span>
              </li>
              <li>
                <b>A further regional site</b>
                <span className="badge dev">In development</span>
              </li>
            </ul>
            <Link href="/about" className="text-link">
              Meet the sites →
            </Link>
          </Reveal>
          <Reveal index={1} className="bento">
            <div className="b-a">
              <Image src="/assets/miners-belt.jpg" alt="Miners across the Migori gold belt" fill sizes="(max-width: 980px) 50vw, 25vw" style={{ objectFit: "cover" }} />
            </div>
            <div className="b-b">
              <VideoLoop clip={CLIPS.goldMontage} className="fill" />
            </div>
            <div className="b-c">
              <Image src="/assets/open-pit.jpg" alt="Open-pit artisanal gold workings in Nyatike" fill sizes="(max-width: 980px) 50vw, 25vw" style={{ objectFit: "cover" }} />
            </div>
          </Reveal>
        </div>
      </section>

      {/* TRUST */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Why investors work with us</span>
            <h2 className="display">Proof at every step.</h2>
            <p>
              In a market known for fake gold and advance-fee fraud, compliance is not
              overhead. It is the product.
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
      <section className="cta-big">
        <div className="container">
          <Reveal>
            <span className="eyebrow">Buyers · Investors · Miners</span>
            <h2 className="display">
              Let&apos;s talk
              <br />
              <span className="molten">gold.</span>
            </h2>
          </Reveal>
          <Reveal index={1} className="cta-lines">
            <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </Reveal>
          <Reveal index={2}>
            <Link href="/contact" className="btn btn-gold">
              Send an enquiry
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
