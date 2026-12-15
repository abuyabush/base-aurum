import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Contours from "@/components/Contours";
import Reveal from "@/components/Reveal";
import VideoFacade from "@/components/VideoFacade";
import VideoLoop from "@/components/VideoLoop";
import { CLIPS } from "@/content/media";
import { YOUTUBE_CHANNEL_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Process",
  alternates: { canonical: "/process" },
  description:
    "How Base Aurum turns ore into tested, traceable gold: carbon-in-leach processing in place of mercury, assay testing and a verified pit-to-buyer trade chain.",
};

const FLOW = [
  { title: "Ore acquisition", body: "Gold-bearing ore is bought from local artisanal miners at transparent rates linked to the international gold price.", tag: "Sourcing" },
  { title: "Crushing & milling", body: "Ore is crushed and milled into a fine powder, jaw crusher then ball mill, to expose the gold.", tag: "Preparation" },
  { title: "Leaching (CIL)", body: "Milled ore moves through a carbon-in-leach tank cascade, where the gold dissolves into solution.", tag: "Carbon-in-leach" },
  { title: "Carbon adsorption", body: "Activated carbon adsorbs the dissolved gold directly from the leach solution.", tag: "Recovery" },
  { title: "Electrowinning", body: "Gold is stripped from the loaded carbon and recovered onto cathodes.", tag: "Recovery" },
  { title: "Smelting", body: "Recovered gold is smelted into doré bars, ready for assay, sale or onward refining.", tag: "Doré" },
  { title: "Detox & recycling", body: "Cyanide is detoxified (INCO SO₂/air) and process water recycled rather than released.", tag: "Detox & reuse" },
];

const CHAIN = [
  { title: "Initial enquiry", body: "You tell us what you want to buy, sell or process." },
  { title: "Counterparty verification", body: "KYC/KYB on both sides: identity, permits, licences, tax." },
  { title: "Assessment & assay", body: "The gold or ore is weighed and assayed for purity." },
  { title: "Provenance & documents", body: "Source, chain of custody and export papers are checked." },
  { title: "Commercial agreement", body: "Price, terms, payment and delivery agreed in writing." },
  { title: "Settlement & delivery", body: "Funds release against verified delivery. No advance fees; escrow where agreed." },
];

export default function ProcessPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="Process"
        index="03 — How it works"
        title={
          <>
            From mineral resource to <em>verified value.</em>
          </>
        }
        lead="Carbon-in-leach processing in place of mercury, assay testing at the centre, and a trade chain where every step is checked and written down."
        image="/assets/ore-sorting.jpg"
        imageAlt="Miners sorting gold-bearing ore in the Migori belt"
        caption={
          <>
            Value starts with
            <br />
            accurate testing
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
                Seven steps, <em>fully controlled.</em>
              </h2>
            </div>
            <p>From raw ore to a doré bar, with the chemistry contained and the water reused.</p>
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
              Mercury amalgamation, still used by most artisanal operators in Nyatike, leaves much of
              the gold behind and contaminates people and water.
            </p>
          </div>
          <div className="vs2">
            <Reveal>
              <b>Higher</b>
              <h3>Carbon-in-leach (our method)</h3>
              <p>Typically higher recovery under controlled conditions, with cyanide detoxified and water recycled.</p>
            </Reveal>
            <Reveal index={1}>
              <b>Lower</b>
              <h3>Mercury amalgamation</h3>
              <p>Lower recovery and well-documented contamination risk to people and rivers such as the Kuja.</p>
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
                Testing the market <em>can rely on.</em>
              </h2>
            </div>
            <p>
              Formal testing has long been hard to find in Nyatike Constituency. We test on site and
              give <strong>written results</strong>, so miners can prove what their gold is worth and
              buyers can act with confidence.
            </p>
            <ul className="ticks">
              <li>
                <b>Fire assay</b>: the industry benchmark for gold content
              </li>
              <li>
                <b>AAS and density testing</b>: fast verification
              </li>
              <li>
                <b>Written reports</b>: results recorded with each lot
              </li>
            </ul>
          </Reveal>
          <Reveal index={1} className="fig2">
            <Image src="/assets/ore-handling.jpg" alt="Bagged ore being moved for processing" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
            <span className="cap">Ore on its way to processing</span>
          </Reveal>
        </div>
      </section>

      {/* TRADE CHAIN */}
      <section className="s2">
        <div className="wrap h5-grid">
          <div className="v2-head">
            <span className="label">The trade chain</span>
            <h2>
              How a transaction <em>works.</em>
            </h2>
            <p>
              Every deal moves through six checkpoints, designed to shut out advance-fee scams and
              leave a clear record of each transaction.
            </p>
          </div>
          <div className="acc2">
            {CHAIN.map((c, i) => (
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
          <div className="mosaic2">
            <div className="tall">
              <VideoLoop clip={CLIPS.goldMontage} className="fill" />
            </div>
            <Reveal>
              <Image src="/assets/open-pit.jpg" alt="Open-pit artisanal gold workings" fill sizes="40vw" style={{ objectFit: "cover" }} />
              <span className="cap">Open-pit workings, Nyatike</span>
            </Reveal>
            <Reveal index={1} className="tall">
              <Image src="/assets/miners-reef.jpg" alt="Miners at the reef" fill sizes="30vw" style={{ objectFit: "cover" }} />
              <span className="cap">Working the reef</span>
            </Reveal>
            <Reveal index={2}>
              <Image src="/assets/gold-trade.jpg" alt="The local gold trade" fill sizes="40vw" style={{ objectFit: "cover" }} />
              <span className="cap">The local gold trade</span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* WATCH */}
      <section className="s2">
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
          <div className="films2">
            <VideoFacade id="yAouzZpWYPU" title="How a leaching site looks" desc="Inside a working gold leaching site." />
            <VideoFacade id="OStsnxKRjTg" title="One of our leaching sites" desc="A closer look at a Base Aurum site." />
          </div>
        </div>
      </section>

      <Closing
        long
        label="Bring us your ore, or your order"
        title={
          <>
            Process with confidence. <em>Buy with proof.</em>
          </>
        }
      />
    </div>
  );
}
