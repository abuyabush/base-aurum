import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Opportunity",
  alternates: { canonical: "/opportunity" },
  description:
    "The investment thesis behind Base Aurum: a structural value gap in African gold, a reopened regulatory window, ready supply and little formal processing in the Nyatike catchment.",
};

const WHY_NOW = [
  { title: "Regulatory reopening", body: "In 2024 Kenya lifted a four-year freeze on new mining licences — the most significant sector shift in years.", icon: <path d="M3 12h4l3-8 4 16 3-8h4" /> },
  { title: "Little formal infrastructure", body: "Formal processing and testing are scarce around our Osiri site.", icon: <><circle cx="12" cy="12" r="9" /><path d="M8 12h8M12 8v8" /></> },
  { title: "Ready supply", body: "An active artisanal mining community produces gold daily with few places to process it properly.", icon: <><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></> },
  { title: "Land secured", body: "The one-acre Osiri site is promoter-owned — the largest greenfield risk is already removed.", icon: <path d="M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5" /> },
];

const MARKET = [
  { tier: "TAM", value: "USD 180M+", label: "Kenya gold market", body: "all gold mined and traded nationally." },
  { tier: "SAM", value: "USD 37M", label: "Migori County trade", body: "the county's artisanal mining sector." },
  { tier: "SOM", value: "~USD 1.4M", label: "Nyatike catchment", body: "Osiri and its surrounding area." },
];

const REVENUE = [
  { title: "Ore processing", body: "Miners bring ore; we leach, extract the gold and return product, minus a processing fee.", icon: <path d="M4 20h16M6 20V10l6-4 6 4v10" /> },
  { title: "Laboratory / assay", body: "Fire-assay, spectroscopic and density testing for miners, traders and buyers.", icon: <path d="M9 3h6v4l4 11a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3L9 7z" /> },
  { title: "Gold purchase & resale", body: "Buy processed gold at transparent, spot-linked rates; resell to licensed dealers and exporters.", icon: <><circle cx="12" cy="12" r="9" /><path d="M12 7v10M9.5 9.5c0-1.2 1.1-1.8 2.5-1.8s2.5.7 2.5 1.9c0 2.4-5 1.4-5 3.8 0 1.2 1.1 1.9 2.5 1.9s2.5-.6 2.5-1.8" /></> },
];

// Partner types named in the brand brief. Each links to the matching enquiry type.
const PARTNERS = [
  { title: "Mineral producers", type: "supplier", body: "Licensed miners and cooperatives looking for a fair, transparent buyer and processing partner." },
  { title: "Gold buyers", type: "buyer", body: "Refiners, jewellers and traders who want verified, traceable, mercury-free gold." },
  { title: "Processing partners", type: "processing", body: "Operators and ore owners who want to work with us on processing capacity." },
  { title: "Investors", type: "investor", body: "Equity and finance partners. Detailed information is shared under a signed NDA." },
  { title: "Technical service providers", type: "partnership", body: "Equipment, laboratory, engineering and environmental specialists." },
  { title: "Strategic commercial partners", type: "partnership", body: "Companies that share our standards and want to build long-term value in African gold." },
];

export default function OpportunityPage() {
  return (
    <div>
      <PageHero
        image="/assets/gold-trade.jpg"
        crumb="Opportunity"
        eyebrow="The opportunity"
        title="Creating value across the African gold sector."
        lead="Base Aurum aims to close a structural value gap in African gold — starting in Kenya's Migori belt, with a model now being replicated across East Africa: ready supply, reopening regulatory windows, and little formal processing infrastructure."
      />

      {/* THESIS + VALUE GAP */}
      <section className="sec">
        <div className="container split wide-text">
          <Reveal className="prose">
            <span className="eyebrow">The insight</span>
            <h3>The gold metal is saturated. The gold trade is not.</h3>
            <p>
              Supply of metal, liquidity and price discovery are world-class and
              crowded. But trust, provenance, processing and reliable testing in
              African gold still barely exist — and that is where the value sits.
            </p>
            <p>
              Properly processed, tested gold can command far more than
              raw ore sold to middlemen. Base Aurum aims to capture that margin directly, by
              owning the processing and verification step that the corridor is
              missing.
            </p>
          </Reveal>
          <Reveal index={1}>
            <div className="stat-callout">
              <div className="big">560–740%</div>
              <p>
                The value gap between raw ore sold to middlemen and properly
                processed, tested gold. Internal estimate; the basis is shared under NDA.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY NOW */}
      <section className="sec sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Why now</span>
            <h2>A narrow first-mover window</h2>
            <p>Four conditions rarely line up at once. Right now, in Nyatike, they do.</p>
          </Reveal>
          <div className="cards two">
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
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Market size</span>
            <h2>From national trade down to one catchment</h2>
            <p>Indicative internal estimates, narrowing to the corridor Base Aurum serves first.</p>
          </Reveal>
          <div className="cards">
            {MARKET.map((m, i) => (
              <Reveal key={m.tier} index={i} className="card">
                <span className="kicker">{m.tier}</span>
                <h3>{m.value}</h3>
                <p>
                  <strong>{m.label}</strong> — {m.body}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* BUSINESS MODEL */}
      <section className="sec sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Business model</span>
            <h2>Three revenue streams, one supply chain</h2>
            <p>
              Testing services can earn early — before the plant reaches
              full capacity — helping to cover operating costs.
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
      <section className="sec">
        <div className="container split">
          <Reveal className="figure framed plain">
            <Image
              src="/assets/africa-refineries.jpg"
              alt="Map of gold refineries across Africa"
              width={800}
              height={600}
            />
          </Reveal>
          <Reveal index={1} className="prose">
            <span className="eyebrow">Keeping value at home</span>
            <h3>Africa refines too little of its own gold.</h3>
            <p>
              Most African gold leaves the continent raw, with the refining margin
              captured abroad. As Kenya formalises its sector and builds domestic
              refining capacity, tested, traceable, locally-processed gold is
              exactly what premium buyers increasingly require.
            </p>
            <p>
              Base Aurum is positioned at that pivot point — turning informal ore
              into processed, tested gold that can move into legitimate,
              higher-value markets rather than leaking out unprocessed.
            </p>
          </Reveal>
        </div>
      </section>

      {/* PARTNER / THE ASK */}
      <section className="sec sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Work with us</span>
            <h2>Who we&apos;re looking to partner with</h2>
            <p>
              We welcome conversations with partners who share our standards. Pick the
              route that fits you.
            </p>
          </Reveal>
          <div className="cards three">
            {PARTNERS.map((p, i) => (
              <Reveal key={p.title} index={i % 3} className="card">
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <Link href={`/contact?type=${p.type}`} className="text-link">
                  Enquire
                </Link>
              </Reveal>
            ))}
          </div>
          <Reveal className="actions">
            <Link href="/contact" className="btn btn-clay">
              Request investor information
            </Link>
          </Reveal>
          <Reveal className="fine-print">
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
