import type { Metadata } from "next";
import Image from "next/image";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Contours from "@/components/Contours";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import VideoFacade from "@/components/VideoFacade";
import { applyUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about" },
  description:
    "Base Aurum is a gold company headquartered in Nairobi, Kenya, with two leaching plants for rent in Migori County and partner plants in Tanzania and Uganda.",
};

const READING = [
  { title: "Tell us what you need", body: "The ore you have, the country, and roughly when you want to start." },
  { title: "We confirm a plant", body: "One of ours in Migori if it is free, or a partner plant that suits you." },
  { title: "You use it", body: "The arrangement is agreed in writing before work starts, and covers your period of use." },
  { title: "The next client follows", body: "When you finish, the plant is handed back and becomes available again." },
];

const REGIONS = [
  { flag: "Kenya", rg: "Migori County and the Kakamega goldfields.", tg: "Head office and our plants" },
  { flag: "Tanzania", rg: "Geita and the Lake Victoria Goldfields.", tg: "Partner plants" },
  { flag: "Uganda", rg: "Karamoja, Mubende and Busia gold regions.", tg: "Partner plants" },
  { flag: "South Sudan", rg: "A region of commercial interest, approached with additional due diligence.", tg: "Region of interest" },
  { flag: "DR Congo", rg: "A region of commercial interest, approached with additional due diligence.", tg: "Region of interest" },
];

const COMMITMENTS = [
  { title: "Environmental rules", body: "We aim to meet the environmental requirements that apply wherever we work." },
  { title: "Careful chemistry", body: "Treating process residues is part of how a responsible leaching plant should run." },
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
                Two plants of our own. <em>More through partners.</em>
              </h2>
            </div>
            <p>
              We own two leaching plants in Kenya&apos;s Migori County and rent them to clients in turn.
              If you need a plant in Tanzania or Uganda, we can help you find one through our network.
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

          <p className="tier2">Our plants · Kenya</p>
          <div className="sites2">
            <Reveal className="site2">
              <div className="fig2">
                <Image src="/assets/ore-handling.jpg" alt="Miners bagging ore in the Migori gold belt" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
                <span className="cap">The surrounding gold belt</span>
              </div>
              <span className="st">For rent</span>
              <h3>Nyatike (Osiri)</h3>
              <span className="loc">Osiri · Nyatike, Migori County, Kenya</span>
              <p>
                Our first leaching plant, in the heart of the Migori Greenstone Belt.
              </p>
              <dl>
                <div>
                  <dt>Used for</dt>
                  <dd>Processing and leaching gold-bearing ore</dd>
                </div>
                <div>
                  <dt>How it works</dt>
                  <dd>Rented to clients in turn</dd>
                </div>
                <div>
                  <dt>Availability</dt>
                  <dd>
                    <Link className="u" href="/contact?type=processing">
                      Ask when it is next free
                    </Link>
                  </dd>
                </div>
              </dl>
            </Reveal>
            <Reveal index={1} className="site2">
              <div className="fig2">
                <Image src="/assets/miners-belt.jpg" alt="Miners at work in the Migori gold belt" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
                <span className="cap">The surrounding gold belt</span>
              </div>
              <span className="st">For rent</span>
              <h3>Rakwaro</h3>
              <span className="loc">Rakwaro · Rongo Constituency, Migori County, Kenya</span>
              <p>Our second leaching plant, for gold-bearing ore from the surrounding belt.</p>
              <dl>
                <div>
                  <dt>Used for</dt>
                  <dd>Processing and leaching gold-bearing ore</dd>
                </div>
                <div>
                  <dt>How it works</dt>
                  <dd>Rented to clients in turn</dd>
                </div>
                <div>
                  <dt>Availability</dt>
                  <dd>
                    <Link className="u" href="/contact?type=processing">
                      Ask when it is next free
                    </Link>
                  </dd>
                </div>
              </dl>
            </Reveal>
          </div>

          <p className="tier2 later">Through our network · Plants owned by our partners</p>
          <ol className="rows2">
            <li>
              <span className="n">01</span>
              <h3>Tanzania</h3>
              <p>Need a leaching plant in Tanzania? We can look for a suitable one among our partners.</p>
              <Link href="/contact?type=processing" className="tag">
                Find a plant ↗
              </Link>
            </li>
            <li>
              <span className="n">02</span>
              <h3>Uganda</h3>
              <p>The same in Uganda: tell us what you need, and we will confirm what is available.</p>
              <Link href="/contact?type=processing" className="tag">
                Find a plant ↗
              </Link>
            </li>
            <li>
              <span className="n">03</span>
              <h3>Your plant</h3>
              <p>Own a plant? Add it to our network, so that together we can serve more clients. It remains yours.</p>
              <Link href={applyUrl("site")} className="tag">
                Add your plant ↗
              </Link>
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
                Inside a leaching <em>plant.</em>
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
            <p>What we are working towards at our plants and in the communities around them.</p>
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
