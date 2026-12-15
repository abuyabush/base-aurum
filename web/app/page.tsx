import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import PitToBar, { type Step } from "@/components/PitToBar";
import FootprintMap from "@/components/FootprintMap";
import PourScroll from "@/components/PourScroll";
import VideoLoop from "@/components/VideoLoop";
import EnquiryBar from "@/components/EnquiryBar";
import { CLIPS } from "@/content/media";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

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
    body: "Carbon-in-leach replaces mercury and typically recovers more of the gold, with cyanide detoxified and water recycled.",
  },
  {
    n: "04",
    title: "Carbon & smelt",
    body: "Gold loaded on carbon is stripped, electrowon and smelted into doré, then assayed for purity.",
  },
  {
    n: "05",
    title: "Assayed bar",
    body: "An assayed bar with a provenance record, settled on agreed terms so funds move against verified delivery.",
  },
];

const BUSINESS = [
  {
    n: "01",
    title: "Gold Processing",
    body: "Mineral processing and gold recovery supported by structured processes, technical expertise and responsible operating practice.",
    href: "/process",
    img: "/assets/ore-handling.jpg",
    alt: "Bagged ore being moved from a mine site for processing",
  },
  {
    n: "02",
    title: "Gold Trading",
    body: "Structured gold transactions built on verification, transparent commercial processes and trusted counterparties.",
    href: "/opportunity",
    img: "/assets/gold-trade.jpg",
    alt: "Gold being weighed and traded in the Migori gold belt",
  },
  {
    n: "03",
    title: "Connecting Miners & Markets",
    body: "Building relationships between mineral producers, qualified buyers and strategic commercial partners.",
    href: "/about",
    img: "/assets/miners-belt.jpg",
    alt: "Miners gathered at a site in the Migori gold belt",
  },
];

const PRINCIPLES = [
  {
    title: "Responsible sourcing",
    body: "We buy from licensed and artisanal miners who pass KYC checks, with due diligence guided by OECD standards for high-risk areas.",
  },
  {
    title: "Technical processing",
    body: "Carbon-in-leach processing replaces mercury, recovers more of the gold and detoxifies cyanide before water leaves the site.",
  },
  {
    title: "Verification & documentation",
    body: "Every lot is weighed, assayed and recorded, so its origin and quality can be checked by the people who buy it.",
  },
  {
    title: "Trusted relationships",
    body: "We work with verified counterparties on clear, written terms, and build relationships meant to last.",
  },
];

const STANDARDS = [
  { title: "Verification", body: "Counterparties are identified and checked before any transaction proceeds." },
  { title: "Assaying", body: "Gold is assayed for purity and the result is recorded with the lot." },
  { title: "Documentation", body: "Each lot carries its records: source, weights, assay results and permits." },
  { title: "Traceability", body: "A chain-of-custody record follows the gold from site to buyer." },
  { title: "Compliance", body: "We operate within Kenyan mining and environmental rules, and those of each country we work in." },
  { title: "Due diligence", body: "Terms, payment and delivery are agreed in writing. We never ask for advance fees." },
];

// The four enquiry routes from the brand brief (section 17).
const AUDIENCES = [
  {
    title: "International gold buyers",
    body: "Sourcing information, verification procedures and direct commercial enquiries.",
    type: "buyer",
    id: "buyers",
    img: "/assets/gold-trade.jpg",
    alt: "Gold being weighed at a local trading point",
  },
  {
    title: "Miners & suppliers",
    body: "A dedicated route for gold supply and mineral sourcing enquiries.",
    type: "supplier",
    id: "suppliers",
    img: "/assets/miners-reef.jpg",
    alt: "Miners working a gold-bearing reef",
  },
  {
    title: "Investors & partners",
    body: "Corporate profile, business opportunity information and partnership enquiries.",
    type: "investor",
    id: "investors",
    img: "/assets/open-pit.jpg",
    alt: "An open-pit gold working in western Kenya",
  },
  {
    title: "Mineral trading clients",
    body: "Commodity information, specifications, availability and quotation requests.",
    type: "trading",
    id: "trading",
    img: "/assets/ore-sorting.jpg",
    alt: "Ore being sorted before processing",
  },
];

const HOW = [
  { title: "Tell us what you need", body: "Send an enquiry: what you want to buy, sell, process or invest in, and roughly how much." },
  { title: "Both sides are verified", body: "We check identity, permits, licences and tax status before any deal moves forward." },
  { title: "The gold is tested", body: "Gold or ore is weighed and assayed so everyone works from the same numbers." },
  { title: "Paperwork is checked", body: "Source, chain of custody and export documents are reviewed before terms are set." },
  { title: "Terms go in writing", body: "Price, payment and delivery are agreed in a written contract." },
  { title: "Settle and deliver", body: "Funds are released against verified delivery. We never ask for advance fees." },
];

const FAQ = [
  {
    q: "Where is Base Aurum based?",
    a: "Our head office is in Nairobi, Kenya. Our two completed leaching sites are in Migori County, Kenya, and three more projects are in development in Tanzania and Uganda.",
  },
  {
    q: "Are the sites in Tanzania and Uganda operating?",
    a: "Not yet. They are in development. We say clearly on this site which projects are completed and which are still being built.",
  },
  {
    q: "Do you ask for advance fees?",
    a: "No. Funds move against verified delivery on written terms. If anyone asks you for an advance fee in Base Aurum's name, please contact us directly.",
  },
  {
    q: "Who do you buy gold and ore from?",
    a: "Licensed and artisanal miners and cooperatives who pass our identity and due-diligence checks.",
  },
  {
    q: "Can I bring my own ore for processing?",
    a: "Yes. Send a processing enquiry with the location and approximate quantity, and we will tell you what is possible.",
  },
  {
    q: "How do I start?",
    a: "Use the contact form and choose the type of enquiry. We reply by email or phone.",
  },
];

const NETWORK = [
  { country: "Kenya", regions: "Migori, Kakamega" },
  { country: "Tanzania", regions: "Geita, Kahama, Tarime, Chunya" },
  { country: "Uganda", regions: "Karamoja, Mubende, Busia" },
  { country: "DR Congo", regions: "Ituri, South Kivu" },
  { country: "Sudan", regions: "Nile State, Nubian Desert" },
];

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

export default function HomePage() {
  return (
    <div className="home">
      <PitToBar
        steps={STEPS}
        hero={
          <div className="copy">
            <Reveal className="eyebrow">Nairobi, Kenya · East Africa</Reveal>
            <Reveal index={1}>
              <h1 className="display">
                African Gold. <span className="gold-text">Global Confidence.</span>
              </h1>
            </Reveal>
            <Reveal index={2}>
              <p className="lead">
                We connect African mineral resources to trusted global markets through
                responsible processing, transparent trade and strategic partnerships.
              </p>
            </Reveal>
            <Reveal index={3} className="hero-cta">
              <EnquiryBar />
              <a href="#business" className="text-link hero-link">
                Explore our business
              </a>
            </Reveal>
            <Reveal index={4} className="scroll-cue">
              <i aria-hidden="true" />
              Scroll: from ore to bar
            </Reveal>
          </div>
        }
      />

      {/* INTRODUCTION */}
      <section className="sec">
        <div className="container intro-grid">
          <Reveal>
            <span className="eyebrow">Who we are</span>
            <h2 className="display">
              Built on African resources. <span className="gold-text">Driven by global standards.</span>
            </h2>
            <p>
              Base Aurum is an African gold company focused on mineral processing, gold trading
              and connecting mineral producers with trusted international markets.
            </p>
            <p>
              Through operational expertise and strategic relationships, we create transparent,
              commercially sound pathways between African mineral resources and global demand.
            </p>
            <Link href="/about" className="text-link">
              About Base Aurum
            </Link>
            <div className="facts">
              <div>
                <b>2</b>
                <span>Completed leaching projects in Kenya</span>
              </div>
              <div>
                <b>3</b>
                <span>Projects in development across the region</span>
              </div>
              <div>
                <b>5</b>
                <span>Countries in our sourcing network</span>
              </div>
            </div>
          </Reveal>
          <Reveal index={1} className="intro-figure">
            <Image src="/assets/open-pit.jpg" alt="An open-pit gold working in western Kenya" fill sizes="(max-width: 980px) 100vw, 46vw" style={{ objectFit: "cover" }} />
            <span className="cap">Migori County, Kenya</span>
          </Reveal>
        </div>
      </section>

      {/* OUR BUSINESS */}
      <section className="sec sec-sand" id="business">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Our business</span>
            <h2 className="display">Three businesses. One trusted chain.</h2>
          </Reveal>
          <div className="biz">
            {BUSINESS.map((b, i) => (
              <Reveal key={b.n} index={i}>
                <Link href={b.href} className="biz-card">
                  <div className="ph">
                    <Image src={b.img} alt={b.alt} fill sizes="(max-width: 980px) 100vw, 33vw" style={{ objectFit: "cover" }} />
                  </div>
                  <div className="bd">
                    <span className="n">{b.n}</span>
                    <h3>{b.title}</h3>
                    <p>{b.body}</p>
                    <span className="more">Learn more</span>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* WHO WE WORK WITH: a route in for each audience */}
      <section className="sec aud-sec">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Who we work with</span>
            <h2 className="display">One company. Four ways in.</h2>
            <p>Four services, each with its own enquiry route.</p>
            <Link href="/services" className="text-link">
              See the full service catalogue
            </Link>
          </Reveal>
          <div className="aud">
            {AUDIENCES.map((a, i) => (
              <Reveal key={a.type} index={i}>
                <Link href={`/services#${a.id}`} className="aud-card">
                  <div className="ph">
                    <Image src={a.img} alt={a.alt} fill sizes="(max-width: 980px) 100vw, 25vw" style={{ objectFit: "cover" }} />
                  </div>
                  <h3>{a.title}</h3>
                  <p>{a.body}</p>
                  <span className="more">View service</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* THE POUR: scroll-scrubbed melt and pour */}
      <PourScroll />

      {/* APPROACH */}
      <section className="approach">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Our approach</span>
            <h2 className="display">A more transparent approach to gold.</h2>
          </Reveal>
          <ol className="principles">
            {PRINCIPLES.map((p, i) => (
              <Reveal as="li" key={p.title} index={i}>
                <span className="n">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* HOW TO WORK WITH US */}
      <section className="sec how-sec">
        <div className="container how">
          <Reveal className="how-head">
            <span className="eyebrow">How it works</span>
            <h2 className="display">How to work with Base Aurum</h2>
            <p>Every deal follows the same six steps, so you always know where it stands.</p>
            <Link href="/contact" className="btn btn-gold">
              Start a conversation
            </Link>
          </Reveal>
          <Reveal index={1} className="acc">
            {HOW.map((h, i) => (
              <details key={h.title} name="how" open={i === 0}>
                <summary>
                  <span className="n">0{i + 1}</span>
                  {h.title}
                </summary>
                <p>{h.body}</p>
              </details>
            ))}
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
            Sourcing regions are where we buy from vetted suppliers; they are not Base Aurum
            facilities. All sourcing is subject to KYC and OECD due diligence.
          </p>
        </div>
      </section>

      {/* AT THE FACE: full-bleed field footage */}
      <section className="field-band">
        <VideoLoop clip={CLIPS.excavator} className="fill" />
        <div className="container">
          <Reveal>
            <span className="hand">At the source</span>
          </Reveal>
          <Reveal index={1}>
            <h2 className="mega">
              <span className="line"><span>Hard rock.</span></span>
              <span className="line"><span><em>Honest gold.</em></span></span>
            </h2>
          </Reveal>
          <Reveal index={2} className="fb-row">
            <p>
              We start where the gold starts: with licensed and artisanal miners who sell at
              transparent, spot-linked rates.
            </p>
            <Link href="/about" className="btn btn-ghost-light">
              Our story
            </Link>
          </Reveal>
        </div>
      </section>

      {/* TRUST & STANDARDS */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Trust &amp; standards</span>
            <h2 className="display">Trust is built into every stage.</h2>
            <p>
              In a market where fake gold and advance-fee fraud are common, the checks are not
              overhead. They are what we sell.
            </p>
          </Reveal>
          <ul className="standards">
            {STANDARDS.map((t, i) => (
              <Reveal as="li" key={t.title} index={i % 3}>
                <h3>
                  <i>0{i + 1}</i>
                  {t.title}
                </h3>
                <p>{t.body}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* FROM THE FIELD */}
      <section className="sec sec-sand">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">From the field</span>
            <h2 className="display">The East African gold belt.</h2>
            <p>Footage and photographs from the artisanal and small-scale mines we source from.</p>
          </Reveal>
          <div className="field-grid">
            <Reveal className="fg-video">
              <VideoLoop clip={CLIPS.goldMontage} className="fill" />
            </Reveal>
            <Reveal index={1} className="fg-wide">
              <Image src="/assets/miners-reef.jpg" alt="Miners working a gold-bearing reef" fill sizes="(max-width: 980px) 100vw, 60vw" style={{ objectFit: "cover" }} />
              <span className="cap">Working the reef</span>
            </Reveal>
            <Reveal index={2} className="fg-wide">
              <Image src="/assets/ore-sorting.jpg" alt="Miners sorting gold-bearing ore before processing" fill sizes="(max-width: 980px) 100vw, 60vw" style={{ objectFit: "cover" }} />
              <span className="cap">Sorting ore</span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="sec faq-sec">
        <div className="container faq">
          <Reveal className="sec-head center">
            <span className="eyebrow">Questions</span>
            <h2 className="display">Frequently asked questions</h2>
          </Reveal>
          <Reveal className="acc">
            {FAQ.map((f) => (
              <details key={f.q} name="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-big has-video">
        <VideoLoop clip={CLIPS.moltenPour} className="fill" />
        <div className="container">
          <Reveal>
            <span className="eyebrow">Producers · Buyers · Investors · Partners</span>
            <h2 className="mega">
              <span className="line"><span>Let&apos;s build trusted</span></span>
              <span className="line"><span><em>mineral partnerships.</em></span></span>
            </h2>
            <p className="lead-sm">
              Whether you are a mineral producer, buyer, investor or strategic partner, we
              welcome conversations that create long-term commercial value.
            </p>
          </Reveal>
          <Reveal index={1} className="cta-actions">
            <Link href="/contact?type=partnership" className="btn btn-gold">
              Discuss a partnership
              <Arrow />
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="btn btn-ghost-light">
              Contact Base Aurum
            </a>
          </Reveal>
          <Reveal index={2} className="cta-lines">
            <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
