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
    "The opportunity to develop a connected regional gold value chain with Base Aurum: processing, sourcing, equipment, supplier networks and strategic partnerships.",
};

const WHY_NOW = [
  { title: "Regulation is moving", body: "Kenya has reopened mining licences after a long freeze, giving formal operators a path forward." },
  { title: "Processing is scarce", body: "Many mining communities still have little access to formal processing and testing." },
  { title: "Buyers want clarity", body: "International buyers increasingly ask where gold comes from and who has handled it." },
  { title: "We have a base", body: "Our two plants in Migori County are already used by clients, which gives us practical experience to build on." },
];

const AREAS = [
  { title: "Processing facilities", type: "investor", body: "Developing, improving or expanding ore processing and leaching sites." },
  { title: "Operational development", type: "mine", body: "Working with mine owners and operators to bring projects forward." },
  { title: "Equipment and infrastructure", type: "technical", body: "Machinery, power, water and the engineering that keeps a site running." },
  { title: "Supplier and sourcing networks", type: "supplier", body: "Building dependable relationships with legitimate producers and suppliers." },
  { title: "Commercial partnerships", type: "buyer", body: "Longer-term relationships with buyers, traders and strategic companies." },
  { title: "Trade and supply-chain finance", type: "investor", body: "Suitable arrangements, assessed individually and subject to legal and regulatory review." },
];

export default function OpportunityPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="Opportunity"
        index="04 — The opportunity"
        title={
          <>
            Building a connected <em>gold value chain.</em>
          </>
        }
        lead="Producers, processing sites, buyers, investors and specialists often work apart. We see long-term value in bringing them together, starting from our base in Kenya."
        image="/media/field-vein.jpg"
        imageAlt="Native gold in rock, where the value starts"
        caption={
          <>
            The gold is here.
            <br />
            The links are missing.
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
                The gold exists. <em>The connections do not.</em>
              </h2>
            </div>
            <p>
              Africa has the gold, the miners and the demand. What is often missing is what sits between
              them: good processing, reliable testing, clear records and people who trust each other.
            </p>
            <p>
              Base Aurum is working to connect those parts. Processing is where we began. Sourcing,
              partnerships and a carefully chosen network are how we intend to grow.
            </p>
          </Reveal>
          <Reveal index={1} className="fig2">
            <Image src="/assets/open-pit.jpg" alt="An open-pit gold working" fill sizes="(max-width: 980px) 100vw, 50vw" style={{ objectFit: "cover" }} />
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
                Conditions are <em>coming together.</em>
              </h2>
            </div>
            <p>Four reasons we believe this is the right time to build.</p>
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

      {/* AREAS OF COLLABORATION */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Areas of collaboration</span>
              <h2>
                Where we can <em>build together.</em>
              </h2>
            </div>
            <p>
              These are areas we are open to discussing, not ready-made investment products. The right
              structure depends on the project, the parties and the law that applies.
            </p>
          </div>
          <ol className="rows2">
            {AREAS.map((a, i) => (
              <li key={a.title}>
                <span className="n">0{i + 1}</span>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
                <Link href={`/contact?type=${a.type}`} className="tag">
                  Enquire ↗
                </Link>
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
              Much of Africa&apos;s gold leaves the continent before the most valuable work is done. Better
              local processing and clearer records can help more of that value stay closer to where the
              gold is found.
            </p>
            <p>
              That is the longer-term direction we are working towards, together with partners who share it.
            </p>
          </Reveal>
        </div>
      </section>

      <section>
        <div className="wrap">
          <p className="fine2 gap">
            This page is general information, not an offer or solicitation, and forward-looking statements
            are not guarantees. Further information is shared with suitably qualified parties after an
            initial discussion. Any investment carries project, commodity-price, operational and
            regulatory risk.
          </p>
        </div>
      </section>

      <Closing
        long
        label="Investors · Finance · Technical partners"
        title={
          <>
            Let&apos;s discuss <em>what fits.</em>
          </>
        }
        href="/contact?type=investor"
        cta="Start an investor conversation ↗"
      />
    </div>
  );
}
