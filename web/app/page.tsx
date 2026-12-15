import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import GoldObject from "@/components/GoldObject";
import Contours from "@/components/Contours";
import { JOURNEYS } from "@/content/services";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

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
    a: "Not yet. They are in development. We say clearly which projects are completed and which are still being built.",
  },
  {
    q: "Do you ask for advance fees?",
    a: "No. Funds move against verified delivery on written terms. If anyone asks you for an advance fee in Base Aurum's name, contact us directly.",
  },
  {
    q: "Who do you buy gold and ore from?",
    a: "Licensed and artisanal miners and cooperatives who pass our identity and due-diligence checks.",
  },
  {
    q: "How do I start?",
    a: "Choose a service, or use the contact form and pick the type of enquiry. We reply by email or phone.",
  },
];

export default function HomePage() {
  return (
    <div className="v2">
      {/* 1 · WORDMARK HERO */}
      <section className="h1-hero">
        <div className="wrap">
          <div className="h1-meta">
            <span>Gold processing · Gold trading · Mineral sourcing</span>
            <span>Nairobi, Kenya — East Africa</span>
          </div>
          <div className="h1-stage">
            <h1 className="h1-word">
              <span className="w1">Base</span>
              <span className="w2">Aurum</span>
              <span className="sr-only"> — African Gold. Global Confidence.</span>
            </h1>
            <GoldObject kind="bar" className="h1-bar" />
          </div>
          <div className="h1-foot">
            <p className="h1-lede">
              We are an <em>African gold</em> company connecting mineral producers with trusted
              global markets.
            </p>
            <div className="h1-links">
              <Link href="/services">Services</Link>
              <Link href="/process">How we work</Link>
              <Link href="/about">Our sites</Link>
            </div>
            <Link href="/contact" className="pill pill-dark">
              Start a conversation ↗
            </Link>
          </div>
        </div>
      </section>

      {/* 2 · STATEMENT */}
      <section className="h2-state">
        <div className="wrap">
          <Reveal className="h2-type">
            <span className="h2-l1">African gold.</span>
            <span className="h2-l2">
              <em>global</em>
              <GoldObject kind="ore" className="h2-ore" />
            </span>
            <span className="h2-l3">Confidence.</span>
          </Reveal>
          <div className="h2-side">
            <span>
              Est.
              <br />
              Nairobi / Kenya
            </span>
            <p>
              Gold has moved through East Africa for centuries. We make sure today&apos;s trade is
              tested, documented and fair, from the mine to the buyer.
            </p>
          </div>
        </div>
      </section>

      {/* 3 · FIELD CARD ON CONTOURS */}
      <section className="h3-field">
        <Contours />
        <div className="wrap">
          <Reveal className="h3-card">
            <Image src="/assets/open-pit.jpg" alt="An open-pit gold working in Migori County, Kenya" fill sizes="100vw" style={{ objectFit: "cover" }} />
            <h2>
              A reliable path
              <br />
              from resource
              <br />
              to verified gold
            </h2>
          </Reveal>
          <div className="h3-below">
            <Reveal className="h3-text">
              <p>
                Processing, trading and sourcing across East Africa. Ore and gold are tested,
                documented and traced from site to sale.
              </p>
              <Link href="/services" className="gold-link">
                Explore services ↗
              </Link>
            </Reveal>
            <div className="h3-facts">
              <Reveal index={0}>
                <b>2</b>
                <span>Completed sites in Kenya</span>
              </Reveal>
              <Reveal index={1}>
                <b>3</b>
                <span>Projects in development</span>
              </Reveal>
              <Reveal index={2}>
                <b>5</b>
                <span>Countries in our sourcing network</span>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 4 · SERVICES INDEX */}
      <section className="h4-svc">
        <div className="wrap">
          <div className="v2-head">
            <span className="label">Services</span>
            <h2>
              Four ways to work <em>with us</em>
            </h2>
          </div>
          <ol className="svc-rows">
            {JOURNEYS.map((j) => (
              <li key={j.id}>
                <Link href={`/services#${j.id}`}>
                  <span className="n">{j.n}</span>
                  <span className="t">{j.audience}</span>
                  <span className="d">{j.summary}</span>
                  <span className="thumb">
                    <Image src={j.img} alt="" fill sizes="220px" style={{ objectFit: "cover" }} />
                  </span>
                  <span className="a">↗</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 5 · HOW IT WORKS */}
      <section className="h5-how">
        <div className="wrap h5-grid">
          <div className="v2-head">
            <span className="label">How it works</span>
            <h2>
              Six steps. <em>No surprises.</em>
            </h2>
            <p>Every deal follows the same path, so you always know where it stands.</p>
            <Link href="/process" className="pill pill-line">
              Read the full process
            </Link>
          </div>
          <div className="acc2">
            {HOW.map((h, i) => (
              <details key={h.title} name="how" open={i === 0}>
                <summary>
                  <i>0{i + 1}</i>
                  {h.title}
                </summary>
                <p>{h.body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 6 · FAQ */}
      <section className="h6-faq">
        <div className="wrap h5-grid">
          <div className="v2-head">
            <span className="label">Questions</span>
            <h2>
              Asked <em>often</em>
            </h2>
          </div>
          <div className="acc2">
            {FAQ.map((f) => (
              <details key={f.q} name="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · CLOSING */}
      <section className="h7-cta">
        <Contours lines={30} />
        <div className="wrap">
          <span className="label">Producers · Buyers · Investors · Partners</span>
          <h2>
            Let&apos;s talk <em>gold.</em>
          </h2>
          <div className="h7-actions">
            <Link href="/contact" className="pill pill-gold">
              Start a conversation ↗
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}`} className="gold-link">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
