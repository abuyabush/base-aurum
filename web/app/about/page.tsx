import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Contours from "@/components/Contours";
import Reveal from "@/components/Reveal";
import VideoFacade from "@/components/VideoFacade";
import VideoLoop from "@/components/VideoLoop";
import { CLIPS } from "@/content/media";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  description:
    "Base Aurum is a gold company headquartered in Nairobi, Kenya, with completed leaching sites at Nyatike and Rakwaro in Migori County and projects in development in Tanzania and Uganda.",
};

const NETWORK = [
  { flag: "Kenya", rg: "Migori (Nyatike and Rongo) and the Kakamega goldfields.", tg: "Home base · sites" },
  { flag: "Tanzania", rg: "Geita and the Lake Victoria Goldfields: Kahama, Tarime and Chunya.", tg: "Sourcing · site in development" },
  { flag: "Uganda", rg: "Karamoja, Mubende and Busia gold regions.", tg: "Sourcing · site in development" },
  { flag: "DR Congo", rg: "Ituri and South Kivu goldfields.", tg: "Sourcing" },
  { flag: "Sudan", rg: "Nile State and Nubian Desert goldfields.", tg: "Sourcing" },
];

const COMMITMENTS = [
  { title: "Environmental compliance", body: "Working within NEMA requirements for every site we run." },
  { title: "Cyanide detoxification", body: "INCO process, with tailings monitored." },
  { title: "Water recycling", body: "Process water is recycled and treated rather than released." },
  { title: "Water monitoring", body: "We aim to test local water sources regularly and share the results." },
  { title: "Local hiring first", body: "Osiri and Nyatike residents are given hiring priority." },
  { title: "Community investment", body: "We intend to support local projects as our sites grow." },
];

const VALUES = ["Integrity", "Accountability", "Excellence", "Transparency", "Responsible operations", "Long-term partnerships"];

export default function AboutPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="About"
        index="01 — Who we are"
        title={
          <>
            An African company with a <em>global outlook.</em>
          </>
        }
        lead="Base Aurum is a gold company headquartered in Nairobi, Kenya. We process gold-bearing ore, trade gold through verified transactions and connect East African mineral producers with international markets."
        image="/assets/miners-reef.jpg"
        imageAlt="Artisanal miners working a gold reef in the Migori belt"
        caption={
          <>
            Migori Greenstone Belt
            <br />
            Kenya
          </>
        }
      />

      {/* STORY */}
      <section className="s2">
        <div className="wrap split2 top">
          <div className="v2-head">
            <span className="label">Our story</span>
            <h2>
              Inside a market the world finds <em>opaque.</em>
            </h2>
          </div>
          <Reveal className="prose2">
            <p>
              Gold is one of the oldest and most liquid markets on earth, yet the <strong>trade</strong>{" "}
              in African gold still runs largely on paper, handshakes and blind faith. Fake-gold and
              advance-fee fraud keep legitimate buyers away, while honest producers are treated as
              guilty until proven innocent.
            </p>
            <p>
              Base Aurum exists to close that gap. We began in <strong>Nyatike, Migori County</strong>,
              one of Kenya&apos;s richest informal gold zones, where artisanal mining supports
              livelihoods for nearly 40% of the county&apos;s population and an estimated{" "}
              <strong>258,000 people</strong> mine directly or indirectly.
            </p>
            <p>
              Most of that gold is still recovered with rudimentary crushing and mercury, then sold
              raw to middlemen far below its value. We professionalise that chain: proper processing,
              reliable testing, transparent rates and traceable provenance.
            </p>
          </Reveal>
        </div>
        <div className="wrap" style={{ marginTop: 100 }}>
          <div className="facts2">
            <div>
              <b>~258k</b>
              <span>Artisanal and small-scale miners in Migori County</span>
            </div>
            <div>
              <b>~40%</b>
              <span>Of Migori livelihoods linked to mining</span>
            </div>
            <div>
              <b>2</b>
              <span>Completed sites in Migori County</span>
            </div>
            <div>
              <b>3</b>
              <span>Projects in development</span>
            </div>
          </div>
        </div>
      </section>

      {/* VISION · MISSION · VALUES */}
      <section className="s2 s2-dark">
        <Contours />
        <div className="wrap">
          <div className="pairs2">
            <Reveal>
              <span className="label">Our vision</span>
              <p className="big-quote">
                To build trusted connections between African mineral resources and international
                markets through responsible operations and enduring commercial relationships.
              </p>
            </Reveal>
            <Reveal index={1}>
              <span className="label">Our mission</span>
              <p className="big-quote">
                To develop commercially sound mineral operations, strengthen supply relationships and
                promote transparent, professional participation in the African gold sector.
              </p>
            </Reveal>
          </div>
          <div className="values2">
            <span className="label">Our values</span>
            {VALUES.map((v) => (
              <span key={v}>{v}</span>
            ))}
          </div>
        </div>
      </section>

      {/* DIFFERENCE */}
      <section className="s2">
        <div className="wrap split2">
          <Reveal className="fig2 wide">
            <Image src="/assets/gold-trade.jpg" alt="Gold being traded under a shelter in the Migori belt" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
            <span className="cap">The local gold trade</span>
          </Reveal>
          <Reveal index={1} className="prose2">
            <div className="v2-head">
              <span className="label">What makes us different</span>
              <h2>
                Informal supply, made <em>tested and traceable.</em>
              </h2>
            </div>
            <p>
              Around our sites there is <strong>little formal processing or testing</strong>. Miners
              have few ways to prove what their gold is worth, so they sell low and buyers stay wary.
            </p>
            <p>
              We change the economics at both ends: carbon-in-leach processing in place of mercury,
              assay testing on site, and deals structured so money moves against verified delivery.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FOOTPRINT */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Our footprint</span>
              <h2>
                Two completed sites. <em>Three in development.</em>
              </h2>
            </div>
            <p>
              Headquartered in Nairobi. Two leaching sites are completed in Kenya&apos;s Migori County;
              three more are in development in Tanzania and Uganda and are not yet operating.
            </p>
          </div>

          <p className="tier2">Completed · Kenya</p>
          <div className="sites2">
            <Reveal className="site2">
              <div className="fig2">
                <Image src="/assets/ore-handling.jpg" alt="Ore handling at the Nyatike (Osiri) site" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
              </div>
              <span className="st">Completed</span>
              <h3>Nyatike (Osiri)</h3>
              <span className="loc">Osiri · Nyatike, Migori County, Kenya</span>
              <p>
                Our flagship leaching and ore-testing site, at the heart of the Migori Greenstone Belt.
              </p>
              <dl>
                <div>
                  <dt>Capability</dt>
                  <dd>Carbon-in-leach plant with on-site ore testing</dd>
                </div>
                <div>
                  <dt>Catchment</dt>
                  <dd>Artisanal miners across the Nyatike area</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Completed and operational</dd>
                </div>
              </dl>
            </Reveal>
            <Reveal index={1} className="site2">
              <div className="fig2">
                <Image src="/assets/miners-belt.jpg" alt="The gold belt near the Rakwaro site, Rongo" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
              </div>
              <span className="st">Completed</span>
              <h3>Rakwaro</h3>
              <span className="loc">Rakwaro · Rongo Constituency, Migori County, Kenya</span>
              <p>A leaching operation processing gold-bearing ore from the surrounding belt.</p>
              <dl>
                <div>
                  <dt>Capability</dt>
                  <dd>Leaching plant with crushing, milling and settling ponds</dd>
                </div>
                <div>
                  <dt>Water</dt>
                  <dd>Borehole and solar-powered system</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Completed and operational</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <p className="tier2 later">In development · Not yet operating</p>
          <ol className="rows2">
            <li>
              <span className="n">03</span>
              <h3>Geita site</h3>
              <p>A processing site in Tanzania&apos;s Geita region, part of the Lake Victoria Goldfields.</p>
              <span className="tag">Geita, Tanzania</span>
            </li>
            <li>
              <span className="n">04</span>
              <h3>Karamoja site</h3>
              <p>A leaching and processing site in north-eastern Uganda&apos;s artisanal gold region.</p>
              <span className="tag">Karamoja, Uganda</span>
            </li>
            <li>
              <span className="n">05</span>
              <h3>A further site</h3>
              <p>A third regional site in planning as the processing network grows.</p>
              <span className="tag">Tanzania &amp; Uganda</span>
            </li>
          </ol>
        </div>
      </section>

      {/* NETWORK */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Our network</span>
              <h2>
                Sourcing across <em>five countries.</em>
              </h2>
            </div>
            <p>
              We connect verified buyers to responsibly sourced gold. Sourcing regions are where we buy
              from vetted suppliers; they are not Base Aurum facilities.
            </p>
          </div>
          <ol className="rows2">
            {NETWORK.map((n, i) => (
              <li key={n.flag}>
                <span className="n">0{i + 1}</span>
                <h3>{n.flag}</h3>
                <p>{n.rg}</p>
                <span className="tag">{n.tg}</span>
              </li>
            ))}
          </ol>
          <p className="fine2">
            Every counterparty and consignment is subject to identity verification and
            responsible-sourcing due diligence, in line with OECD guidance for mineral supply chains
            from high-risk and conflict-affected areas.
          </p>
        </div>
      </section>

      {/* FILM */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">See for yourself</span>
              <h2>
                Inside a Base Aurum <em>site.</em>
              </h2>
            </div>
          </div>
          <div className="films2 with-clip">
            <VideoFacade id="yAouzZpWYPU" title="How a leaching site looks" desc="A short tour" />
            <VideoLoop clip={CLIPS.excavator} className="tall" caption="Open-pit operations" />
          </div>
        </div>
      </section>

      {/* ENVIRONMENT */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Environment &amp; community</span>
              <h2>
                Cleaner chemistry, <em>shared value.</em>
              </h2>
            </div>
            <p>Replacing mercury with managed processing, and making sure host communities benefit.</p>
          </div>
          <div className="cols2">
            {COMMITMENTS.map((c, i) => (
              <Reveal key={c.title} index={i % 3}>
                <i>0{i + 1}</i>
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <Closing
        label="Buyers · Miners · Cooperatives · Partners"
        title={
          <>
            Work with <em>us.</em>
          </>
        }
      />
    </div>
  );
}
