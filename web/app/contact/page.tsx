import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import Reveal from "@/components/Reveal";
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
    <div>
      <PageHero
        crumb="Contact"
        eyebrow="Get in touch"
        title="Start a conversation."
        lead="We welcome enquiries from mineral producers, buyers, investors and strategic partners interested in working with Base Aurum."
      />

      <section className="sec">
        <div className="container">
          <div className="contact-grid">
            <Reveal className="contact-panel">
              <h3>Reach Base Aurum</h3>
              <p>
                We read every message and reply personally. Tell us a little about
                what you&apos;re looking for and we&apos;ll point you to the right
                next step.
              </p>

              <div className="ci-row">
                <div className="ic">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="m3 7 9 6 9-6" />
                  </svg>
                </div>
                <div>
                  <b>Email</b>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </div>
              </div>
              <div className="ci-row">
                <div className="ic">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M5 4h4l2 5-3 2a12 12 0 0 0 5 5l2-3 5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
                  </svg>
                </div>
                <div>
                  <b>Phone</b>
                  <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
                </div>
              </div>
              <div className="ci-row">
                <div className="ic">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M4 20h16M6 20V9l6-4 6 4v11M10 20v-5h4v5" />
                  </svg>
                </div>
                <div>
                  <b>Office</b>
                  <span>Juja Square, Juja-Gatundu Road, Nairobi, Kenya</span>
                </div>
              </div>
              <div className="ci-row">
                <div className="ic">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 21s-7-4.4-7-10a7 7 0 0 1 14 0c0 5.6-7 10-7 10Z" />
                    <circle cx="12" cy="11" r="2.4" />
                  </svg>
                </div>
                <div>
                  <b>Where we operate</b>
                  <span>Completed sites in Migori, Kenya. Projects in development in Tanzania and Uganda.</span>
                </div>
              </div>
              <a className="wa-link" href={`https://wa.me/${CONTACT_PHONE_HREF.replace("+", "")}`} target="_blank" rel="noopener noreferrer">
                Or message us on WhatsApp →
              </a>
            </Reveal>

            <ContactForm />
          </div>
        </div>
      </section>
    </div>
  );
}
