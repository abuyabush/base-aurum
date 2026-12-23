import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Reveal from "@/components/Reveal";
import { JOURNEYS } from "@/content/services";

export function generateStaticParams() {
  return JOURNEYS.map((j) => ({ slug: j.id }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const j = JOURNEYS.find((x) => x.id === params.slug);
  if (!j) return {};
  return {
    title: j.audience,
    description: `${j.title} ${j.summary}`,
    alternates: { canonical: `/services/${j.id}` },
  };
}

/** Puts the last two words of a title in the gold italic. */
function accent(title: string) {
  const words = title.split(" ");
  const tail = words.splice(Math.max(1, words.length - 2)).join(" ");
  return (
    <>
      {words.join(" ")} <em>{tail}</em>
    </>
  );
}

export default function ServicePage({ params }: { params: { slug: string } }) {
  const j = JOURNEYS.find((x) => x.id === params.slug);
  if (!j) notFound();
  const others = JOURNEYS.filter((x) => x.id !== j.id);

  return (
    <div className="v2">
      <PageHead
        crumb={
          <>
            <Link href="/services">Services</Link> / {j.audience}
          </>
        }
        index={`Service ${j.n} of 04`}
        title={accent(j.title)}
        lead={j.summary}
        image={j.img}
        imageAlt={j.alt}
        caption={j.audience}
      />

      <section className="s2">
        <div className="wrap">
          <div className="svc2">
            <div className="svc2-left">
              <span className="label">{j.audience}</span>
              <h2>
                What we <em>offer you.</em>
              </h2>
              <p>Every enquiry is read by our team and answered personally, in writing.</p>
              <div className="row">
                <Link href={`/contact?type=${j.type}`} className="pill pill-dark">
                  {j.cta} ↗
                </Link>
                {j.links.map((l) => (
                  <Link key={l.href} href={l.href}>
                    {l.label}
                  </Link>
                ))}
              </div>
              <div className="svc2-block svc2-send">
                <span className="label">What to include in your enquiry</span>
                <ul className="steps2 plain">
                  {j.send.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <div className="svc2-block">
                <span className="label">What you get</span>
                <ul className="rows2 no-tag">
                  {j.offers.map((o) => (
                    <Reveal as="li" key={o.title}>
                      <h3>{o.title}</h3>
                      <p>{o.body}</p>
                    </Reveal>
                  ))}
                </ul>
              </div>
              <div className="svc2-block">
                <span className="label">How it works</span>
                <ol className="steps2">
                  {j.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* THE OTHER THREE */}
      <section className="h4-svc" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <span className="label" style={{ marginBottom: 18 }}>
            Other services
          </span>
          <ol className="svc-rows" style={{ marginTop: 0 }}>
            {others.map((o) => (
              <li key={o.id}>
                <Link href={`/services/${o.id}`}>
                  <span className="n">{o.n}</span>
                  <span className="t">{o.audience}</span>
                  <span className="d">{o.summary}</span>
                  <span className="a">↗</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Closing
        long
        label={j.audience}
        title={
          <>
            Let&apos;s start <em>the conversation.</em>
          </>
        }
      />
      <div className="wrap">
        <p className="fine2" style={{ margin: "24px 0" }}>
          Availability and specifications are confirmed per enquiry. Commercial terms are discussed
          directly with our team.
        </p>
      </div>
    </div>
  );
}
