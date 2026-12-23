import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Contours from "@/components/Contours";
import Reveal from "@/components/Reveal";
import ServiceRows from "@/components/ServiceRows";
import { MEMBERS, SERVICES, TERMS_SHORT } from "@/content/services";
import { applyUrl, PORTAL_URL } from "@/lib/site";

// The same simple start for every service; only the first step differs.
const START = [
  "Send a short enquiry. No sensitive details are needed.",
  "We have an introductory conversation.",
  "Where it is a good fit, we agree the next steps privately.",
];

const KEPT_PRIVATE = [
  "Supplier and buyer identities",
  "Exact mine and site locations",
  "Quantities, capacity and production records",
  "Prices, terms and documents",
];

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.id }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const s = SERVICES.find((x) => x.id === params.slug);
  if (!s) return {};
  return {
    title: s.name,
    description: s.summary,
    alternates: { canonical: `/services/${s.id}` },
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
  const s = SERVICES.find((x) => x.id === params.slug);
  if (!s) notFound();
  const isNetwork = s.id === "network";
  const next = SERVICES.find((x) => x.id === s.feeds.to)!;

  return (
    <div className="v2">
      <PageHead
        crumb={
          <>
            <Link href="/services">Services</Link> / {s.name}
          </>
        }
        index={`Service ${s.n} of 0${SERVICES.length}`}
        title={accent(s.title)}
        lead={s.summary}
        image={s.img}
        imageAlt={s.alt}
        caption={s.name}
      />

      <section className="s2">
        <div className="wrap">
          <div className="svc2">
            <div className="svc2-left">
              <span className="label">Who this is for</span>
              <ul className="steps2 plain svc2-who">
                {s.forWho.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
              <div className="row">
                <Link href={isNetwork ? "#join" : `/contact?type=${s.type}`} className="pill pill-dark">
                  {s.cta} {isNetwork ? "↓" : "↗"}
                </Link>
                {s.links.map((l) => (
                  <Link key={l.href} href={l.href}>
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <div className="svc2-block">
                <span className="label">Our role</span>
                <ul className="rows2 no-tag">
                  {s.scope.map((o) => (
                    <Reveal as="li" key={o.title}>
                      <h3>{o.title}</h3>
                      <div>
                        <span className="scope">{o.status}</span>
                        <p>{o.body}</p>
                      </div>
                    </Reveal>
                  ))}
                </ul>
              </div>
              <div className="svc2-block">
                <span className="label">What you can talk to us about</span>
                <ul className="steps2 plain">
                  {s.topics.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
              <div className="svc2-block feeds">
                <span className="label">How it connects</span>
                <p>
                  {s.feeds.text}{" "}
                  <Link href={`/services/${next.id}`}>{next.name} →</Link>
                </p>
              </div>
              <div className="svc2-block">
                <span className="label">How to start</span>
                <ol className="steps2">
                  {START.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      {isNetwork && (
        <>
          <section className="s2 mem" id="join">
            <div className="wrap">
              <div className="s2-head">
                <div className="v2-head">
                  <span className="label">Join the network</span>
                  <h2>
                    Six ways <em>to belong.</em>
                  </h2>
                </div>
                <p>
                  Choose the category that fits you and send a short application. Every applicant is
                  assessed individually.
                  {PORTAL_URL && (
                    <>
                      {" "}
                      Already a member? <a className="u" href={`${PORTAL_URL}/login`}>Sign in</a>
                    </>
                  )}
                </p>
              </div>
              <ol className="mem-rows">
                {MEMBERS.map((m, i) => (
                  <li key={m.type}>
                    <Link href={applyUrl(m.type)}>
                      <span className="mem-img">
                        <Image src={m.img} alt={m.alt} fill sizes="120px" style={{ objectFit: "cover" }} />
                      </span>
                      <span className="n">0{i + 1}</span>
                      <span className="t">{m.name}</span>
                      <span className="d">{m.body}</span>
                      <span className="go">Apply ↗</span>
                    </Link>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section className="s2 s2-dark">
            <Contours />
            <div className="wrap split2">
              <div className="v2-head">
                <span className="label">Discretion</span>
                <h2>
                  Your information <em>stays private.</em>
                </h2>
                <p>
                  We do not publish a directory of partners or live supply listings. Information is
                  shared only where it is appropriate, and with the parties concerned.
                </p>
              </div>
              <div className="svc2-block kept">
                <span className="label">Never published on this website</span>
                <ul className="steps2 plain">
                  {KEPT_PRIVATE.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        </>
      )}

      {/* THE OTHER FOUR */}
      <section className="h4-svc svc-other">
        <div className="wrap">
          <span className="label">Other services</span>
          <ServiceRows items={SERVICES.filter((x) => x.id !== s.id)} />
        </div>
      </section>

      <Closing
        long
        label={s.name}
        title={
          <>
            Let&apos;s start <em>the conversation.</em>
          </>
        }
      />
      <div className="wrap">
        <p className="fine2" style={{ margin: "24px 0" }}>
          {TERMS_SHORT}
        </p>
      </div>
    </div>
  );
}
