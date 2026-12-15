import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Reveal from "@/components/Reveal";
import { JOURNEYS } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  alternates: { canonical: "/services" },
  description:
    "Base Aurum's service catalogue: verified gold supply for international buyers, a supply and sourcing route for miners, information for investors and partners, and quotations for mineral trading clients.",
};

export default function ServicesPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="Services"
        index="02 — Service catalogue"
        title={
          <>
            Four ways to work with <em>Base Aurum.</em>
          </>
        }
        lead="Choose the service that fits you. Each one has its own enquiry route, so your message reaches the right people with the right details."
      />

      {/* INDEX */}
      <section className="h4-svc" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ol className="svc-rows" style={{ marginTop: 0 }}>
            {JOURNEYS.map((j) => (
              <li key={j.id}>
                <a href={`#${j.id}`}>
                  <span className="n">{j.n}</span>
                  <span className="t">{j.audience}</span>
                  <span className="d">{j.summary}</span>
                  <span className="thumb">
                    <Image src={j.img} alt="" fill sizes="220px" style={{ objectFit: "cover" }} />
                  </span>
                  <span className="a">↓</span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ONE SECTION PER SERVICE */}
      {JOURNEYS.map((j) => (
        <section key={j.id} className="s2" style={{ borderTop: "1px solid var(--hair)" }}>
          <div className="wrap">
            <div className="svc2-top">
              <span>
                {j.n} · {j.audience}
              </span>
              <span>Service {j.n} of 04</span>
            </div>
            <div className="svc2" id={j.id}>
              <div className="svc2-left">
                <h2>{j.title}</h2>
                <p>{j.summary}</p>
                <Reveal className="fig2">
                  <Image src={j.img} alt={j.alt} fill sizes="(max-width: 980px) 100vw, 45vw" style={{ objectFit: "cover" }} />
                </Reveal>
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
              </div>
              <div>
                <div className="svc2-block">
                  <span className="label">What you get</span>
                  <ul className="rows2 no-tag">
                    {j.offers.map((o) => (
                      <li key={o.title}>
                        <h3>{o.title}</h3>
                        <p>{o.body}</p>
                      </li>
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
                <div className="svc2-block">
                  <span className="label">What to include in your enquiry</span>
                  <ul className="steps2 plain">
                    {j.send.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      <Closing
        long
        label="Not sure which fits?"
        title={
          <>
            Tell us what <em>you need.</em>
          </>
        }
        href="/contact?type=general"
        cta="Send a general enquiry ↗"
      />
      <div className="wrap">
        <p className="fine2" style={{ margin: "24px 0" }}>
          Availability, specifications and prices are confirmed per enquiry and in writing. We never
          ask for advance fees.
        </p>
      </div>
    </div>
  );
}
