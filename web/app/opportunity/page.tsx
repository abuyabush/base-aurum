import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Contours from "@/components/Contours";
import Reveal from "@/components/Reveal";

export const metadata: Metadata = {
  title: "Opportunity",
  alternates: { canonical: "/opportunity" },
  description:
    "The opportunity behind Base Aurum: a structural value gap in African gold, a reopened regulatory window, ready supply and little formal processing in the Nyatike catchment.",
};

const WHY_NOW = [
  { title: "Regulatory reopening", body: "In 2024 Kenya lifted a four-year freeze on new mining licences, the biggest sector shift in years." },
  { title: "Little formal infrastructure", body: "Formal processing and testing are scarce around our Osiri site." },
  { title: "Ready supply", body: "An active artisanal mining community produces gold daily with few places to process it properly." },
  { title: "Land secured", body: "The one-acre Osiri site is promoter-owned, which removes a major early-stage risk." },
];

const MARKET = [
  { tier: "TAM", value: "$180M+", label: "Kenya gold market: all gold mined and traded nationally" },
  { tier: "SAM", value: "$37M", label: "Migori County: the county's artisanal mining sector" },
  { tier: "SOM", value: "~$1.4M", label: "Nyatike catchment: Osiri and its surrounding area" },
];

const REVENUE = [
  { title: "Ore processing", body: "Miners bring ore; we leach, extract the gold and return product, minus a processing fee." },
  { title: "Laboratory and assay", body: "Fire-assay, spectroscopic and density testing for miners, traders and buyers." },
  { title: "Gold purchase and resale", body: "We buy processed gold at transparent, price-linked rates and resell to licensed dealers and exporters." },
];

const PARTNERS = [
  { title: "Mineral producers", type: "supplier", body: "Licensed miners and cooperatives looking for a fair, transparent buyer and processing partner." },
  { title: "Gold buyers", type: "buyer", body: "Refiners, jewellers and traders who want verified, traceable, mercury-free gold." },
  { title: "Processing partners", type: "processing", body: "Operators and ore owners who want to work with us on processing capacity." },
  { title: "Investors", type: "investor", body: "Equity and finance partners. Detailed information is shared under a signed NDA." },
  { title: "Technical service providers", type: "partnership", body: "Equipment, laboratory, engineering and environmental specialists." },
  { title: "Strategic partners", type: "partnership", body: "Companies that share our standards and want to build long-term value in African gold." },
];

export default function OpportunityPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="Opportunity"
        index="04 — The opportunity"
        title={
          <>
            Creating value across the <em>African gold sector.</em>
          </>
        }
        lead="Base Aurum aims to close a structural value gap in African gold, starting in Kenya's Migori belt: ready supply, a reopened regulatory window and little formal processing."
        image="/assets/open-pit.jpg"
        imageAlt="An open-pit gold working in Migori County, Kenya"
        caption={
          <>
            The metal is crowded.
            <br />
            The trade is not.
          </>
        }
      />

      {/* INSIGHT */}
      <section className="s2">
        <div className="wrap split2">
          <Reveal className="prose2">
            <div className="v2-head">
              <span className="label">The insight</span>
              <h2>
                The gold metal is saturated. <em>The gold trade is not.</em>
              </h2>
            </div>
            <p>
              Supply, liquidity and price discovery for gold are world-class and crowded. Trust,
              provenance, processing and reliable testing in African gold barely exist, and that is
              where the value sits.
            </p>
            <p>
              Properly processed, tested gold can command far more than raw ore sold to middlemen.
              Base Aurum aims to capture that margin by owning the processing and verification step
              the corridor is missing.
            </p>
          </Reveal>
          <Reveal index={1} className="facts2" style={{ gridTemplateColumns: "1fr" }}>
            <div>
              <b>560–740%</b>
              <span>
                Value gap between raw ore sold to middlemen and properly processed, tested gold.
              </span>
              <em>Internal estimate · basis shared under NDA</em>
            </div>
          </Reveal>
        </div>
      </section>

      {/* WHY NOW */}
      <section className="s2 s2-dark">
        <Contours />
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Why now</span>
              <h2>
                A narrow <em>first-mover window.</em>
              </h2>
            </div>
            <p>Four conditions rarely line up at once. Right now, in Nyatike, they do.</p>
          </div>
          <div className="cols2 four">
            {WHY_NOW.map((w, i) => (
              <Reveal key={w.title} index={i}>
                <i>0{i + 1}</i>
                <h3>{w.title}</h3>
                <p>{w.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* MARKET */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Market size</span>
              <h2>
                From national trade to <em>one catchment.</em>
              </h2>
            </div>
            <p>Indicative internal estimates, narrowing to the corridor Base Aurum serves first.</p>
          </div>
          <div className="facts2 three">
            {MARKET.map((m) => (
              <div key={m.tier}>
                <b>{m.value}</b>
                <em>{m.tier}</em>
                <span>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* MODEL */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Business model</span>
              <h2>
                Three revenue streams, <em>one supply chain.</em>
              </h2>
            </div>
            <p>Testing services can earn early, before the plant reaches full capacity, helping to cover operating costs.</p>
          </div>
          <ol className="rows2 no-tag">
            {REVENUE.map((r, i) => (
              <li key={r.title}>
                <span className="n">0{i + 1}</span>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* REFINING */}
      <section className="s2">
        <div className="wrap split2">
          <Reveal className="fig2 wide plain">
            <Image src="/assets/africa-refineries.jpg" alt="Map of gold refineries across Africa" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "contain" }} />
          </Reveal>
          <Reveal index={1} className="prose2">
            <div className="v2-head">
              <span className="label">Keeping value at home</span>
              <h2>
                Africa refines too little of <em>its own gold.</em>
              </h2>
            </div>
            <p>
              Most African gold leaves the continent raw, with the refining margin captured abroad.
              As Kenya formalises its sector, tested, traceable, locally processed gold is what
              premium buyers increasingly require.
            </p>
            <p>
              Base Aurum is positioned at that point: turning informal ore into processed, tested gold
              that can move into legitimate, higher-value markets.
            </p>
          </Reveal>
        </div>
      </section>

      {/* PARTNERS */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Work with us</span>
              <h2>
                Who we&apos;re looking to <em>partner with.</em>
              </h2>
            </div>
            <p>We welcome conversations with partners who share our standards. Pick the route that fits you.</p>
          </div>
          <ol className="rows2">
            {PARTNERS.map((p, i) => (
              <li key={p.title}>
                <span className="n">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
                <Link href={`/contact?type=${p.type}`} className="tag">
                  Enquire ↗
                </Link>
              </li>
            ))}
          </ol>
          <p className="fine2">
            Figures on this page are indicative market context, not an offer or solicitation, and
            forward-looking statements are not guarantees. Detailed projections and terms are provided
            to qualified parties under NDA, and any investment carries project, commodity-price,
            operational and regulatory risk.
          </p>
        </div>
      </section>

      <Closing
        long
        label="Investors · Finance · Technical partners"
        title={
          <>
            Request investor <em>information.</em>
          </>
        }
        href="/contact?type=investor"
        cta="Request information ↗"
      />
    </div>
  );
}
