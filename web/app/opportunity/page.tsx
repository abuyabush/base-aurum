import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "The Opportunity — Base Aurum | Gold processing in the Migori belt",
  description:
    "The investment thesis behind Base Aurum: a structural value gap in African gold, a reopened regulatory window, ready supply and no certified competing infrastructure in the Nyatike catchment.",
};

const WHY_NOW = [
  { title: "Regulatory reopening", body: "In 2024 Kenya lifted a four-year freeze on new mining licences — the most significant sector shift in years.", icon: <path d="M3 12h4l3-8 4 16 3-8h4" /> },
  { title: "Zero competing infrastructure", body: "No certified leaching plant or testing lab operates within 45km of our Osiri site.", icon: <><circle cx="12" cy="12" r="9" /><path d="M8 12h8M12 8v8" /></> },
  { title: "Ready supply", body: "500+ active artisanal miners produce gold daily with nowhere to process it properly.", icon: <><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></> },
  { title: "Land secured", body: "The one-acre Osiri site is promoter-owned — the largest greenfield risk is already removed.", icon: <path d="M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5" /> },
];

const MARKET = [
  { tier: "TAM", value: "USD 180M+", label: "Kenya gold market", body: "all gold mined and traded nationally." },
  { tier: "SAM", value: "USD 37M", label: "Migori County trade", body: "the county's artisanal mining sector." },
  { tier: "SOM", value: "~USD 1.4M", label: "Nyatike catchment", body: "Osiri and a 30km radius, where we are the only credible operator." },
];

const REVENUE = [
  { title: "Ore processing", body: "Miners bring ore; we leach, extract the gold and return product, minus a processing fee.", icon: <path d="M4 20h16M6 20V10l6-4 6 4v10" /> },
  { title: "Laboratory / assay", body: "Certified fire-assay, spectroscopic and density testing for miners, traders and buyers.", icon: <path d="M9 3h6v4l4 11a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3L9 7z" /> },
  { title: "Gold purchase & resale", body: "Buy processed gold at transparent, spot-linked rates; resell to licensed dealers and exporters.", icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v10M9.5 9.5c0-1.2 1.1-1.8 2.5-1.8s2.5.7 2.5 1.9c0 2.4-5 1.4-5 3.8 0 1.2 1.1 1.9 2.5 1.9s2.5-.6 2.5-1.8" /></> },
];

const PARTNERS = [
  { title: "Investors", body: "Equity partners to fund the facility build-out and commissioning. Full financial models, legal documentation and site access are shared under a signed NDA." },
  { title: "Design-partner buyers", body: "Refiners and jewellers who want verified, traceable, ethically-processed gold and are willing to pilot certified sourcing with us." },
  { title: "Pilot sellers", body: "Licensed Kenyan exporters and mining cooperatives seeking a fair, transparent processing and buying partner." },
  { title: "Finance partners", body: "DFIs and impact funds interested in backing responsible, mercury-free gold processing and ASM finance." },
];

export default function OpportunityPage() {
  return (
    <div className="inner">
      <PageHero
        crumb="Opportunity"
        eyebrow="The opportunity"
        title="A processing business, not a speculative dig."
        lead="Base Aurum captures a structural value gap in African gold — starting in Kenya's Migori belt, with a model now being replicated across East Africa: ready supply, reopening regulatory windows, and little or no certified competing infrastructure."
      />

      {/* THESIS + VALUE GAP */}
      <section className="sec inner">
        <div className="container split wide-text">
          <Reveal className="prose">
            <span className="eyebrow">The insight</span>
            <h3>The gold metal is saturated. The gold trade is not.</h3>
            <p>
              Supply of metal, liquidity and price discovery are world-class and
              crowded. But trust, provenance, processing and certified testing in
              African gold still barely exist — and that is where the value sits.
            </p>
            <p>
              Properly processed, certified gold consistently commands far more than
              raw ore sold to middlemen. Base Aurum captures that margin directly, by
              owning the processing and verification step that the corridor is
              missing.
            </p>
          </Reveal>
          <Reveal index={1}>
            <div
              className="box good"
              style={{ border: "1px solid var(--line)", borderRadius: "var(--r)", padding: 40, background: "linear-gradient(160deg,#fff,#fbf2dd)", boxShadow: "var(--shadow)" }}
            >
              <div style={{ fontFamily: "var(--serif)", fontSize: "3.4rem", fontWeight: 600, lineHeight: 1, color: "var(--gold-deep)" }}>
                560–740%
              </div>
              <p style={{ marginTop: 10, color: "var(--ink-soft)" }}>
                The value gap between raw ore sold to middlemen and properly
                processed, certified gold — the margin our processing step unlocks.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY NOW */}
      <section className="sec inner sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Why now</span>
            <h2>A narrow first-mover window</h2>
            <hr className="gold-rule" />
            <p>Four conditions rarely line up at once. Right now, in Nyatike, they do.</p>
          </Reveal>
          <div className="cards">
            {WHY_NOW.map((c, i) => (
              <Reveal key={c.title} index={i} className="card">
                <div className="ic">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    {c.icon}
                  </svg>
                </div>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* MARKET SIZE */}
      <section className="sec inner">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Market size</span>
            <h2>From national trade down to one catchment</h2>
            <hr className="gold-rule" />
            <p>Indicative market context, narrowing to the corridor Base Aurum serves first.</p>
          </Reveal>
          <div className="cards">
            {MARKET.map((m, i) => (
              <Reveal key={m.tier} index={i} className="card">
                <span className="pn" style={{ fontFamily: "var(--serif)", color: "var(--gold-deep)", fontSize: "0.9rem", letterSpacing: ".1em" }}>
                  {m.tier}
                </span>
                <h3 style={{ marginTop: 8 }}>{m.value}</h3>
                <p>
                  <strong>{m.label}</strong> — {m.body}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BUSINESS MODEL */}
      <section className="sec inner sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Business model</span>
            <h2>Three revenue streams, one supply chain</h2>
            <hr className="gold-rule" />
            <p>
              The assay laboratory earns from day one — before the plant reaches
              full capacity — giving early cash flow to cover operating costs.
            </p>
          </Reveal>
          <div className="cards">
            {REVENUE.map((r, i) => (
              <Reveal key={r.title} index={i} className="card">
                <div className="ic">
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    {r.icon}
                  </svg>
                </div>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* VALUE CAPTURE / REFINERIES */}
      <section className="sec inner">
        <div className="container split">
          <Reveal className="figure framed" style={{ background: "#fff" }}>
            <Image
              src="/assets/africa-refineries.jpg"
              alt="Map of gold refineries across Africa"
              width={800}
              height={600}
              style={{ objectFit: "contain", background: "#fff" }}
            />
          </Reveal>
          <Reveal index={1} className="prose">
            <span className="eyebrow">Keeping value at home</span>
            <h3>Africa refines too little of its own gold.</h3>
            <p>
              Most African gold leaves the continent raw, with the refining margin
              captured abroad. As Kenya formalises its sector and builds domestic
              refining capacity, certified, traceable, locally-processed gold is
              exactly what premium buyers increasingly require.
            </p>
            <p>
              Base Aurum is positioned at that pivot point — turning informal ore
              into processed, certified gold that can move into legitimate,
              higher-value markets rather than leaking out unprocessed.
            </p>
          </Reveal>
        </div>
      </section>

      {/* PARTNER / THE ASK */}
      <section className="sec inner sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Work with us</span>
            <h2>Who we&apos;re looking to partner with</h2>
            <hr className="gold-rule" />
            <p>
              The land is secured, the market already exists, and the regulatory
              window is open — what&apos;s required now is construction capital and
              the right partners.
            </p>
          </Reveal>
          <div className="cards two">
            {PARTNERS.map((p, i) => (
              <Reveal key={p.title} index={i} className="card">
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </Reveal>
            ))}
          </div>
          <Reveal className="center" style={{ marginTop: 42 }}>
            <Link href="/contact" className="btn btn-clay">
              Request the confidential briefing
            </Link>
          </Reveal>
          <Reveal style={{ maxWidth: 760, margin: "34px auto 0", textAlign: "center", fontSize: "0.86rem", color: "var(--ink-mute)" }}>
            Note: figures on this page are indicative market context, not an offer
            or solicitation, and forward-looking statements are not guarantees.
            Detailed projections and terms are provided to qualified parties under
            NDA, and any investment carries project, commodity-price, operational
            and regulatory risk.
          </Reveal>
        </div>
      </section>
    </div>
  );
}
