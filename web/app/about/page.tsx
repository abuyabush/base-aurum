import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Contours from "@/components/Contours";
import Reveal from "@/components/Reveal";
import VideoFacade from "@/components/VideoFacade";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  description:
    "Base Aurum is a gold company headquartered in Nairobi, Kenya, with completed leaching sites at Nyatike and Rakwaro in Migori County and projects in development in Tanzania and Uganda.",
};

const READING = [
  { title: "Base Aurum sites", body: "Sites we have completed and are directly involved in. Both are in Migori County, Kenya." },
  { title: "Projects in development", body: "Planned sites that are not yet operating." },
  { title: "Partner network", body: "Independent mines, suppliers and facilities. They belong to their owners, not to us." },
  { title: "Sourcing regions", body: "Areas where commercial relationships exist or are being explored. They are not our facilities." },
];

const REGIONS = [
  { flag: "Kenya", rg: "Migori County and the Kakamega goldfields.", tg: "Head office and sites" },
  { flag: "Tanzania", rg: "Geita and the Lake Victoria Goldfields.", tg: "Project in development" },
  { flag: "Uganda", rg: "Karamoja, Mubende and Busia gold regions.", tg: "Project in development" },
  { flag: "Central Africa and Sudan", rg: "Regions of commercial interest, approached with additional due diligence.", tg: "Region of interest" },
];

const COMMITMENTS = [
  { title: "Environmental rules", body: "We aim to meet the environmental requirements that apply wherever we work." },
  { title: "Careful chemistry", body: "Treating process residues is part of how a responsible leaching site should run." },
  { title: "Water", body: "We aim to reuse process water and to monitor local water sources." },
  { title: "Alternatives to mercury", body: "We support recovery methods that reduce mercury use in artisanal mining." },
  { title: "Local jobs", body: "We intend to give people from host communities priority when hiring." },
  { title: "Community", body: "We intend to support local projects as our operations grow." },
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
        lead="Base Aurum is an African gold operations and trading company headquartered in Nairobi, Kenya. We work across gold processing, mineral sourcing, commercial coordination and strategic partnerships."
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
              in African gold still runs largely on paper, handshakes and blind faith. Fraud
              keeps legitimate buyers away, while honest producers are treated as guilty until proven
              innocent.
            </p>
            <p>
              Base Aurum exists to help close that gap. We began in <strong>Nyatike, Migori County</strong>,
              one of Kenya&apos;s best-known artisanal gold areas, where many families depend on
              mining.
            </p>
            <p>
              From that practical start in ore processing, we are growing into a wider role: a trusted
              connection point between <strong>mine owners, suppliers, processing sites, buyers,
              investors and technical specialists</strong> across the region.
            </p>
          </Reveal>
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
                Hands-on operations, <em>lasting relationships.</em>
              </h2>
            </div>
            <p>
              We know the trade <strong>from the ground up</strong>. Our work began with ore, crushers and
              leaching tanks, so we understand what miners and site owners deal with every day.
            </p>
            <p>
              We combine that experience with careful coordination: the right people introduced to each
              other, suitable checks carried out, and every engagement handled with safety,
              transparency and discretion.
            </p>
          </Reveal>
        </div>
      </section>

      {/* FOOTPRINT */}
      <section className="s2" id="sites">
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

          <div className="cols2 four">
            {READING.map((r, i) => (
              <div key={r.title}>
                <i>0{i + 1}</i>
                <h3>{r.title}</h3>
                <p>{r.body}</p>
              </div>
            ))}
          </div>

          <p className="tier2">Base Aurum sites · Kenya</p>
          <div className="sites2">
            <Reveal className="site2">
              <div className="fig2">
                <Image src="/assets/ore-handling.jpg" alt="Ore handling at the Nyatike (Osiri) site" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
              </div>
              <span className="st">Completed</span>
              <h3>Nyatike (Osiri)</h3>
              <span className="loc">Osiri · Nyatike, Migori County, Kenya</span>
              <p>
                Our first leaching site, in the heart of the Migori Greenstone Belt.
              </p>
              <dl>
                <div>
                  <dt>Capability</dt>
                  <dd>Gold-bearing ore processing and leaching</dd>
                </div>
                <div>
                  <dt>Catchment</dt>
                  <dd>Artisanal miners across the Nyatike area</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Completed</dd>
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
              <p>A leaching site for gold-bearing ore from the surrounding belt.</p>
              <dl>
                <div>
                  <dt>Capability</dt>
                  <dd>Gold-bearing ore processing and leaching</dd>
                </div>
                <div>
                  <dt>Catchment</dt>
                  <dd>Miners and ore suppliers in the Rongo area</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>Completed</dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <p className="tier2 later">Projects in development · Not yet operating</p>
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
              <span className="label">Partners and regions</span>
              <h2>
                Relationships <em>across the region.</em>
              </h2>
            </div>
            <p>
              These are regions where we work or are building commercial relationships. A region listed here
              does not mean we own a mine or facility there.
            </p>
          </div>
          <ol className="rows2">
            {REGIONS.map((n, i) => (
              <li key={n.flag}>
                <span className="n">0{i + 1}</span>
                <h3>{n.flag}</h3>
                <p>{n.rg}</p>
                <span className="tag">{n.tg}</span>
              </li>
            ))}
          </ol>
          <p className="fine2">
            Checks depend on the material, the parties and the countries involved. We use recognised
            responsible-sourcing guidance, including the OECD&apos;s, as a reference in developing our
            procedures.
          </p>
        </div>
      </section>

      {/* FILM */}
      <section className="s2" id="film">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">See for yourself</span>
              <h2>
                Inside a Base Aurum <em>site.</em>
              </h2>
            </div>
          </div>
          <div className="films2 one">
            <VideoFacade id="yAouzZpWYPU" title="How a leaching site looks" desc="A short tour of a working leaching site." />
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
                Responsible work, <em>shared value.</em>
              </h2>
            </div>
            <p>What we are working towards at our sites and in the communities around them.</p>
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
        label="Mine owners · Suppliers · Buyers · Partners"
        title={
          <>
            Work with <em>us.</em>
          </>
        }
      />
    </div>
  );
}
