import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Contours from "@/components/Contours";
import Reveal from "@/components/Reveal";
import VideoFacade from "@/components/VideoFacade";
import { TERMS_LONG } from "@/content/services";
import { YOUTUBE_CHANNEL_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Process",
  alternates: { canonical: "/process" },
  description:
    "How gold-bearing ore is processed through carbon-in-leach recovery, and how Base Aurum approaches testing, due diligence and commercial arrangements.",
};

const FLOW = [
  { title: "Ore intake", body: "Gold-bearing ore arrives from mine owners and suppliers, and is recorded and sampled.", tag: "Intake" },
  { title: "Crushing & milling", body: "Ore is crushed and milled into a fine powder, jaw crusher then ball mill, to expose the gold.", tag: "Preparation" },
  { title: "Leaching (CIL)", body: "Milled ore moves through a carbon-in-leach tank cascade, where the gold dissolves into solution.", tag: "Carbon-in-leach" },
  { title: "Carbon adsorption", body: "Activated carbon adsorbs the dissolved gold directly from the leach solution.", tag: "Recovery" },
  { title: "Electrowinning", body: "Gold is stripped from the loaded carbon and recovered onto cathodes.", tag: "Recovery" },
  { title: "Smelting", body: "Recovered gold is smelted into doré bars, ready for testing and onward refining.", tag: "Doré" },
  { title: "Detox & recycling", body: "Residues are treated to break down cyanide, and process water is reused where possible.", tag: "Detox & reuse" },
];

const CHECKS = [
  { title: "Identity and ownership", body: "Who the parties are, how a company is registered and who ultimately owns it." },
  { title: "Licences and permits", body: "Mining, processing and trading licences relevant to the activity and the country." },
  { title: "Origin and custody", body: "Where the material comes from, and the records that follow it." },
  { title: "Testing", body: "Sampling, weighing and assay suited to the material, on site or through a laboratory." },
  { title: "Export and import", body: "The permissions and papers required by the countries involved." },
  { title: "Financial-crime screening", body: "Anti-money-laundering and sanctions checks where they apply." },
  { title: "People and environment", body: "Social and environmental considerations, with extra care in higher-risk areas." },
];

export default function ProcessPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="Process"
        index="03 — How it works"
        title={
          <>
            How gold is processed, and <em>how we work.</em>
          </>
        }
        lead="Two different things, explained separately: the technical steps that recover gold from ore, and the care we take with the people and companies we work with."
        image="/assets/ore-sorting.jpg"
        imageAlt="Miners sorting gold-bearing ore in the Migori belt"
        caption={
          <>
            Value starts
            <br />
            with the ore
          </>
        }
      />

      {/* LEACHING FLOW */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">The leaching process</span>
              <h2>
                Seven steps, <em>from ore to bar.</em>
              </h2>
            </div>
            <p>The usual path from raw ore to a doré bar. Exact steps depend on the facility and the ore.</p>
          </div>
          <ol className="rows2">
            {FLOW.map((s, i) => (
              <li key={s.title}>
                <span className="n">0{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
                <span className="tag">{s.tag}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* CIL VS MERCURY */}
      <section className="s2 s2-dark">
        <Contours />
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Why carbon-in-leach</span>
              <h2>
                More gold, <em>far less harm.</em>
              </h2>
            </div>
            <p>
              Mercury amalgamation is still common in artisanal mining. It leaves gold behind and can
              harm people and water.
            </p>
          </div>
          <div className="vs2">
            <Reveal>
              <b>Higher</b>
              <h3>Carbon-in-leach</h3>
              <p>Typically higher recovery under controlled conditions, with residues treated and water reused.</p>
            </Reveal>
            <Reveal index={1}>
              <b>Lower</b>
              <h3>Mercury amalgamation</h3>
              <p>Lower recovery, with well-documented health and contamination risks.</p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* TESTING */}
      <section className="s2">
        <div className="wrap split2">
          <Reveal className="prose2">
            <div className="v2-head">
              <span className="label">Testing</span>
              <h2>
                Knowing what <em>you have.</em>
              </h2>
            </div>
            <p>
              Appropriate documentation, testing and due diligence help establish a clearer
              understanding of the material, its origin and the parties involved. Depending on the
              material, testing may be done on site or through a <strong>suitable laboratory</strong>.
            </p>
            <ul className="ticks">
              <li>
                <b>Fire assay</b>: the industry benchmark for measuring gold content
              </li>
              <li>
                <b>AAS and density testing</b>: quicker methods for screening and control
              </li>
              <li>
                <b>Written results</b>: a record the parties can refer back to
              </li>
            </ul>
          </Reveal>
          <Reveal index={1} className="fig2">
            <Image src="/media/field-pan.jpg" alt="Gold concentrate in a pan, ready for testing" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
            <span className="cap">Concentrate, ready for testing</span>
          </Reveal>
        </div>
      </section>

      {/* CHECKS AND TERMS */}
      <section className="s2" id="how-we-work">
        <div className="wrap h5-grid">
          <div className="v2-head">
            <span className="label">Working with us</span>
            <h2>
              Checks that fit <em>the engagement.</em>
            </h2>
            <p>
              No two engagements are the same. Depending on the material, its origin, the parties and
              the countries involved, our checks may include the following.
            </p>
          </div>
          <div className="acc2">
            {CHECKS.map((c, i) => (
              <details key={c.title} name="chain" open={i === 0}>
                <summary>
                  <i>0{i + 1}</i>
                  {c.title}
                </summary>
                <p>{c.body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="s2 s2-dark">
        <Contours />
        <div className="wrap split2">
          <div className="v2-head">
            <span className="label">Commercial arrangements</span>
            <h2>
              Agreed individually, <em>and in writing.</em>
            </h2>
          </div>
          <p className="terms2">{TERMS_LONG}</p>
        </div>
      </section>

      {/* ON THE GROUND */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">On the ground</span>
              <h2>
                Where the gold <em>comes from.</em>
              </h2>
            </div>
          </div>
          <div className="mosaic2 three">
            <Reveal>
              <Image src="/media/field-sluice.jpg" alt="Gold caught in the riffles of a washing table" fill sizes="40vw" style={{ objectFit: "cover" }} />
              <span className="cap">Gold on the washing table</span>
            </Reveal>
            <Reveal index={1} className="tall">
              <Image src="/media/field-shaft.jpg" alt="Miners working a shaft, with a ladder and water pump" fill sizes="30vw" style={{ objectFit: "cover" }} />
              <span className="cap">Working the shaft</span>
            </Reveal>
            <Reveal index={2} className="mosaic2-note">
              <p>
                Behind every bar are people, rock and <em>patience.</em>
              </p>
              <span className="cap">Base Aurum</span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* WATCH */}
      <section className="s2" id="film">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Watch</span>
              <h2>
                Inside our <em>operations.</em>
              </h2>
            </div>
            <p>
              Short films from our YouTube channel.{" "}
              <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                Visit the channel ↗
              </a>
            </p>
          </div>
          <div className="films2 one">
            <VideoFacade id="OStsnxKRjTg" title="One of our leaching sites" desc="A closer look at a Base Aurum site." />
          </div>
        </div>
      </section>

      <Closing
        long
        label="Mine owners · Suppliers · Operators"
        title={
          <>
            Bring us your ore, <em>or your idea.</em>
          </>
        }
      />
    </div>
  );
}
