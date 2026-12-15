import type { Metadata } from "next";
import PageHead from "@/components/PageHead";
import ContactForm from "@/components/ContactForm";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Start a conversation with Base Aurum in Nairobi, Kenya: gold buyers, mineral suppliers, investors, processing clients and strategic partners.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="v2">
      <PageHead
        crumb="Contact"
        index="06 — Get in touch"
        title={
          <>
            Start a <em>conversation.</em>
          </>
        }
        lead="We welcome enquiries from mineral producers, buyers, investors and strategic partners. Tell us what you need and we will point you to the right next step."
      />

      <section className="s2" style={{ paddingTop: 20 }}>
        <div className="wrap c2">
          <div className="c2-info">
            <p>We read every message and reply personally, usually within two working days.</p>
            <dl>
              <div>
                <dt>Email</dt>
                <dd>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>
                  <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
                </dd>
              </div>
              <div>
                <dt>Office</dt>
                <dd className="sm">Juja Square, Juja-Gatundu Road, Nairobi, Kenya</dd>
              </div>
              <div>
                <dt>Where we operate</dt>
                <dd className="sm">
                  Completed sites in Migori, Kenya. Projects in development in Tanzania and Uganda.
                </dd>
              </div>
            </dl>
            <a
              className="pill pill-line wa"
              href={`https://wa.me/${CONTACT_PHONE_HREF.replace("+", "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Message us on WhatsApp ↗
            </a>
          </div>
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
