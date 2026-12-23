import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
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

      {/* INDEX: one page per service */}
      <section className="h4-svc" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ol className="svc-rows" style={{ marginTop: 0 }}>
            {JOURNEYS.map((j) => (
              <li key={j.id}>
                <Link href={`/services/${j.id}`}>
                  <span className="n">{j.n}</span>
                  <span className="t">{j.audience}</span>
                  <span className="d">{j.summary}</span>
                  <span className="a">↗</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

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
          Availability and specifications are confirmed per enquiry. Commercial terms are discussed
          directly with our team.
        </p>
      </div>
    </div>
  );
}
