import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import Connected from "@/components/Connected";
import ServiceRows from "@/components/ServiceRows";
import { SERVICES, TERMS_SHORT } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  alternates: { canonical: "/services" },
  description:
    "An integrated gold operations, sourcing, investment and trade network: gold operations and processing, international gold trade, a mining and site network, investment and project partnerships, and gold supply chain services.",
};

export default function ServicesPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="Services"
        index="02 — Services"
        title={
          <>
            Five areas, <em>one value chain.</em>
          </>
        }
        lead="An integrated gold operations, sourcing, investment and trade network. Each area supports the next. Start with the one closest to you."
      />

      <section className="h4-svc" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ServiceRows items={SERVICES} />
        </div>
      </section>

      <Connected />

      <Closing
        long
        label="Not sure which fits?"
        title={
          <>
            Tell us what <em>you have in mind.</em>
          </>
        }
        href="/contact?type=general"
        cta="Send a general enquiry ↗"
      />
      <div className="wrap">
        <p className="fine2" style={{ margin: "24px 0" }}>
          {TERMS_SHORT}
        </p>
      </div>
    </div>
  );
}
