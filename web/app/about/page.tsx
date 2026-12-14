import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
import StatStrip from "@/components/StatStrip";
import Reveal from "@/components/Reveal";
import VideoFacade from "@/components/VideoFacade";
import VideoLoop from "@/components/VideoLoop";
import { CLIPS } from "@/content/media";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  description:
    "Base Aurum is a diversified gold company headquartered in Nairobi, operating across East Africa — completed leaching sites at Nyatike and Rakwaro in Migori County, Kenya, and new sites in development in Geita (Tanzania) and Karamoja (Uganda).",
};

const NETWORK = [
  { flag: "Kenya", rg: "Migori — Nyatike & Rongo — and the Kakamega goldfields.", tg: "Home base · sites" },
  { flag: "Tanzania", rg: "Geita and the Lake Victoria Goldfields — Kahama, Tarime and Chunya.", tg: "Mines · site" },
  { flag: "Uganda", rg: "Karamoja, Mubende and Busia gold regions.", tg: "Mines · site" },
  { flag: "DR Congo", rg: "Ituri and South Kivu goldfields.", tg: "Sourcing" },
  { flag: "Sudan", rg: "Nile State and Nubian Desert goldfields.", tg: "Sourcing" },
];

const COMMITMENTS = [
  { title: "Full NEMA EIA", body: "Environmental approval before a single tonne is processed." },
  { title: "Cyanide detoxification", body: "INCO process; tailings held to safe, monitored levels." },
  { title: "Zero-discharge policy", body: "No untreated chemical waste released to the environment." },
  { title: "Community water monitoring", body: "Quarterly testing of local water sources, results shared." },
  { title: "70%+ local employment", body: "Osiri and Nyatike residents given hiring priority." },
  { title: "Community development fund", body: "A share of annual net profit allocated to local projects." },
];

const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
    <path d="M9 12l2 2 4-4" />
    <circle cx="12" cy="12" r="9" />
  </svg>
);

export default function AboutPage() {
  return (
    <div>
      <PageHero
        image="/assets/miners-reef.jpg"
        crumb="About"
        eyebrow="Who we are"
        title="An African company with a global outlook."
        lead="Base Aurum is a gold company headquartered in Nairobi, Kenya. We process gold-bearing ore, trade gold through verified transactions and connect East African mineral producers with international markets."
      />

      {/* STORY */}
      <section className="sec">
        <div className="container split wide-text">
          <Reveal className="prose">
            <span className="eyebrow">Our story</span>
            <h3>On the inside of a market the world finds opaque.</h3>
            <p>
              Gold is one of the oldest and most liquid markets on earth — yet the{" "}
              <strong>trade</strong> in African gold still runs largely on paper,
              handshakes and blind faith. Fake-gold and advance-fee fraud keep
              legitimate buyers away, while honest African producers are treated as
              guilty until proven innocent.
            </p>
            <p>
              Base Aurum exists to close that gap. We began in{" "}
              <strong>Nyatike, Migori County</strong> — one of Kenya&apos;s richest
              informal gold zones, where artisanal mining supports livelihoods for
              nearly 40% of the county&apos;s population and an estimated{" "}
              <strong>258,000 people</strong> mine directly or indirectly — and from
              that base we have grown across East Africa.
            </p>
            <p>
              Most of that gold is still recovered with rudimentary crushing and
              mercury, then sold raw to middlemen far below its real value. We
              professionalise that chain: proper processing, certified testing,
              transparent rates and traceable provenance — so legitimate gold reaches
              premium markets, and the miners who produce it gain fair access to them.
            </p>
          </Reveal>
          <Reveal index={1} className="figure tall framed">
            <Image
              src="/assets/miners-reef.jpg"
              alt="Artisanal miners working a gold reef underground in the Migori belt"
              width={640}
              height={800}
            />
            <span className="cap">Artisanal miners at the reef — Migori Greenstone Belt, Kenya</span>
          </Reveal>
        </div>
      </section>

      <StatStrip
        stats={[
          { n: "~258,000", l: "Artisanal & small-scale miners in Migori County" },
          { n: "~40%", l: "Of Migori livelihoods linked to mining" },
          { n: "500+", l: "Miners selling gold daily near our Osiri site" },
          { n: "85–92%", l: "Gold recovery with carbon-in-leach processing" },
        ]}
      />

      {/* MISSION */}

      {/* VISION, MISSION, VALUES */}
      <section className="approach">
        <div className="container">
          <div className="vm-grid">
            <Reveal>
              <span className="eyebrow">Our vision</span>
              <p className="vm-text">
                To build trusted connections between African mineral resources and international
                markets through responsible operations and enduring commercial relationships.
              </p>
            </Reveal>
            <Reveal index={1}>
              <span className="eyebrow">Our mission</span>
              <p className="vm-text">
                To develop commercially sound mineral operations, strengthen mineral supply
                relationships and promote transparent, professional participation in the African
                gold sector.
              </p>
            </Reveal>
          </div>
          <Reveal index={2} className="values">
            <span className="eyebrow">Our values</span>
            <ul>
              {["Integrity", "Accountability", "Excellence", "Transparency", "Responsible operations", "Long-term partnerships"].map((v) => (
                <li key={v}>{v}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <section className="sec sec-sand">
        <div className="container split">
          <Reveal className="figure wide">
            <Image
              src="/assets/gold-trade.jpg"
              alt="Local gold trading and sorting under a shelter in the Migori belt"
              width={800}
              height={500}
            />
            <span className="cap">The local gold trade — where trust is won or lost</span>
          </Reveal>
          <Reveal index={1} className="prose">
            <span className="eyebrow">What makes us different</span>
            <h3>We turn informal supply into certified, traceable gold.</h3>
            <p>
              Within roughly 45 kilometres of our sites there is{" "}
              <strong>no certified processing or testing infrastructure</strong>.
              Miners have nowhere to prove what their gold is worth — so they sell
              low, and buyers stay wary.
            </p>
            <p>
              Base Aurum changes the economics at both ends: modern carbon-in-leach
              recovery of 85–92% (versus 40–60% for mercury), a certified assay lab
              issuing stamped certificates, and escrow-coordinated deals where money
              only moves on verified delivery. Kenya&apos;s 2024 reopening of mining
              licences opened a narrow first-mover window — and we are building
              inside it.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FOOTPRINT */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Our footprint</span>
            <h2>Two completed sites. Three in development.</h2>
            <p>
              Headquartered in Nairobi, Base Aurum runs leaching and processing sites
              across the region — two completed in Kenya&apos;s Migori County, and
              three more in development in Tanzania and Uganda.
            </p>
          </Reveal>

          <p className="tier-label">Completed · Kenya</p>

          <Reveal className="site-card">
            <div className="ph">
              <Image src="/assets/ore-handling.jpg" alt="Ore handling at the Nyatike (Osiri) site" fill style={{ objectFit: "cover" }} />
            </div>
            <div className="body">
              <span className="loc">Osiri · Nyatike, Migori County, Kenya</span>
              <h3>
                Nyatike (Osiri) Facility <span className="badge done">Completed</span>
              </h3>
              <p>
                Our flagship leaching and ore-testing site, at the heart of the Migori
                Greenstone Belt and surrounded by an active artisanal mining community
                with no certified competitor nearby.
              </p>
              <ul className="facts">
                <li>
                  <span className="k">Capability</span>
                  <span>Carbon-in-leach plant plus a certified assay laboratory.</span>
                </li>
                <li>
                  <span className="k">Catchment</span>
                  <span>500+ active miners selling gold daily; no certified processing within 45km.</span>
                </li>
                <li>
                  <span className="k">Status</span>
                  <span>Completed and operational.</span>
                </li>
              </ul>
            </div>
          </Reveal>

          <Reveal className="site-card flip">
            <div className="ph">
              <Image src="/assets/miners-belt.jpg" alt="Gold belt near the Rakwaro site, Rongo, Migori" fill style={{ objectFit: "cover" }} />
            </div>
            <div className="body">
              <span className="loc">Rakwaro · Rongo Constituency, Migori County, Kenya</span>
              <h3>
                Rakwaro Site <span className="badge done">Completed</span>
              </h3>
              <p>
                A completed leaching operation processing gold-bearing ore from the
                surrounding belt to modern recovery and environmental standards.
              </p>
              <ul className="facts">
                <li>
                  <span className="k">Capability</span>
                  <span>Leaching plant with ore crushing, milling and settling ponds.</span>
                </li>
                <li>
                  <span className="k">Water</span>
                  <span>Borehole and solar-powered system, reducing reliance on surface water.</span>
                </li>
                <li>
                  <span className="k">Status</span>
                  <span>Completed and operational.</span>
                </li>
              </ul>
            </div>
          </Reveal>

          <p className="tier-label later">
            In development · Tanzania &amp; Uganda
          </p>
          <div className="cards">
            <Reveal className="card">
              <div className="ic">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M12 21s-7-4.4-7-10a7 7 0 0 1 14 0c0 5.6-7 10-7 10Z" />
                  <circle cx="12" cy="11" r="2.4" />
                </svg>
              </div>
              <span className="kicker">
                Geita, Tanzania
              </span>
              <h3>
                Geita Site <span className="badge dev">In development</span>
              </h3>
              <p>
                A new processing site in the Geita region — part of Tanzania&apos;s
                Lake Victoria Goldfields, one of Africa&apos;s most productive gold
                belts.
              </p>
            </Reveal>
            <Reveal index={1} className="card">
              <div className="ic">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <path d="M4 20h16M6 20V10l6-4 6 4v10M9.5 20v-4h5v4" />
                </svg>
              </div>
              <span className="kicker">
                Karamoja, Uganda
              </span>
              <h3>
                Karamoja Site <span className="badge dev">In development</span>
              </h3>
              <p>
                A leaching and processing site in Karamoja, north-eastern
                Uganda&apos;s fast-growing artisanal gold region.
              </p>
            </Reveal>
            <Reveal index={2} className="card">
              <div className="ic">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </div>
              <span className="kicker">
                Tanzania &amp; Uganda
              </span>
              <h3>
                A further site <span className="badge dev">In development</span>
              </h3>
              <p>
                A third regional site is in planning as our processing network
                expands deeper into Tanzania and Uganda.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* SOURCING NETWORK */}
      <section className="sec sec-sand">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Our network</span>
            <h2>Connected to mines across five countries</h2>
            <p>
              Through a vetted network across East Africa and beyond, we connect
              verified buyers to responsibly-sourced gold — every counterparty
              subject to KYC and OECD-aligned due diligence.
            </p>
          </Reveal>
          <div className="network">
            {NETWORK.map((n, i) => (
              <Reveal key={n.flag} index={i} className="net">
                <div className="flag">{n.flag}</div>
                <div className="rg">{n.rg}</div>
                <span className="tg">{n.tg}</span>
              </Reveal>
            ))}
          </div>
          <Reveal className="fine-print">
            Every counterparty and consignment in our network is subject to identity
            verification and responsible-sourcing due diligence, in line with OECD
            guidance for mineral supply chains from high-risk and conflict-affected
            areas.
          </Reveal>
        </div>
      </section>

      {/* SITE FILM */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">See for yourself</span>
            <h2>A look inside a Base Aurum site</h2>
          </Reveal>
          <div className="film-pair">
            <Reveal className="video">
              <VideoFacade id="yAouzZpWYPU" title="How a leaching site looks" desc="A short tour" />
            </Reveal>
            <Reveal index={1}>
              <VideoLoop clip={CLIPS.excavator} className="tall" caption="Open-pit operations" />
            </Reveal>
          </div>
        </div>
      </section>

      {/* ENVIRONMENT & SOCIAL */}
      <section className="sec sec-sand">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Environment &amp; community</span>
            <h2>Cleaner chemistry, shared value</h2>
            <p>
              Replacing mercury with managed, compliant processing — and making sure
              the communities that host us benefit.
            </p>
          </Reveal>
          <div className="commit">
            {COMMITMENTS.map((c, i) => (
              <Reveal key={c.title} index={i} className="ci">
                <CheckIcon />
                <div>
                  <b>{c.title}</b>
                  <span>{c.body}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="sec-tight cta-band cta-cream">
        <Reveal className="container">
          <span className="eyebrow gold">Work with us</span>
          <h2>Let&apos;s build the system of record for African gold.</h2>
          <p>Buyers, miners, cooperatives and partners — we&apos;d like to hear from you.</p>
          <Link href="/contact" className="btn btn-clay">
            Get in touch
          </Link>
        </Reveal>
      </section>
    </div>
  );
}
