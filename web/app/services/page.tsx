import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import ServiceRows from "@/components/ServiceRows";
import { SERVICES, TERMS_SHORT } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  alternates: { canonical: "/services" },
  description:
    "Five connected areas of business: gold processing and operations, sourcing and trade, a mine and processing-site network, investor partnerships, and technical and supply-chain partnerships.",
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
        lead="From the ore in the ground to the people who finance, equip and buy, each area of our work supports the next. Start with the one closest to you."
      />

      <section className="h4-svc" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <ServiceRows items={SERVICES} />
        </div>
      </section>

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
