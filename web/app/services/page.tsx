import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHero from "@/components/PageHero";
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
    <div>
      <PageHero
        image="/assets/gold-trade.jpg"
        crumb="Services"
        eyebrow="Service catalogue"
        title="Four ways to work with Base Aurum."
        lead="Choose the service that fits you. Each one has its own enquiry route, so your message reaches the right people with the right details."
      />

      {/* CATALOGUE INDEX */}
      <section className="sec svc-index-sec">
        <div className="container">
          <div className="svc-index">
            {JOURNEYS.map((j, i) => (
              <Reveal key={j.id} index={i}>
                <a href={`#${j.id}`} className="svc-tile">
                  <span className="n">{j.n}</span>
                  <h3>{j.audience}</h3>
                  <p>{j.summary}</p>
                  <span className="more">View service</span>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ONE SECTION PER JOURNEY */}
      {JOURNEYS.map((j, idx) => (
        <section key={j.id} id={j.id} className="sec svc-sec">
          <div className={`container svc${idx % 2 ? " flip" : ""}`}>
            <Reveal className="svc-media">
              <div className="ph">
                <Image src={j.img} alt={j.alt} fill sizes="(max-width: 980px) 100vw, 45vw" style={{ objectFit: "cover" }} />
              </div>
              <div className="svc-send">
                <b>What to include in your enquiry</b>
                <ul>
                  {j.send.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal index={1} className="svc-body">
              <span className="eyebrow">
                {j.n} · {j.audience}
              </span>
              <h2 className="display">{j.title}</h2>
              <p className="svc-sum">{j.summary}</p>
              <ul className="svc-offers">
                {j.offers.map((o) => (
                  <li key={o.title}>
                    <h3>{o.title}</h3>
                    <p>{o.body}</p>
                  </li>
                ))}
              </ul>
              <div className="svc-steps">
                <b>How it works</b>
                <ol>
                  {j.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="svc-actions">
                <Link href={`/contact?type=${j.type}`} className="btn btn-gold">
                  {j.cta}
                </Link>
                {j.links.map((l) => (
                  <Link key={l.href} href={l.href} className="text-link">
                    {l.label}
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      ))}

      <section className="sec">
        <div className="container">
          <Reveal className="sec-head center">
            <span className="eyebrow">Not sure which fits?</span>
            <h2 className="display">Tell us what you need.</h2>
            <p>Send a general enquiry and we will point you to the right team.</p>
          </Reveal>
          <Reveal className="actions">
            <Link href="/contact?type=general" className="btn btn-gold">
              Send a general enquiry
            </Link>
          </Reveal>
          <p className="fine-print" style={{ marginTop: 40 }}>
            Availability, specifications and prices are confirmed per enquiry and in writing. We
            never ask for advance fees.
          </p>
        </div>
      </section>
    </div>
  );
}
