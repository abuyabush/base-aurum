import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="foot-top">
          <div className="foot-brand">
            <span className="name">
              BASE <b>AURUM</b>
            </span>
            <p>
              A diversified, Kenya-rooted gold company — leaching and processing, gold
              deals, and the verified trade that connects miners to the world.
            </p>
          </div>
          <div className="foot-col">
            <b>Company</b>
            <Link href="/about">About us</Link>
            <Link href="/process">Our process</Link>
            <Link href="/opportunity">The opportunity</Link>
            <Link href="/insights">Insights</Link>
          </div>
          <div className="foot-col">
            <b>Get in touch</b>
            <Link href="/contact">Contact</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
            <span style={{ fontSize: "0.9rem", color: "rgba(244,234,215,0.6)" }}>
              Nairobi, Kenya · East Africa
            </span>
          </div>
        </div>
        <div className="disclaimer">
          Gold trading and processing are heavily regulated and exposed to
          commodity-price, operational and fraud risk. Information on this site is
          general in nature and is not investment, legal or financial advice. Obtain
          qualified Kenyan and international legal and AML counsel before transacting.
          Market figures are drawn from public industry sources and project
          documentation and may vary.
          <div className="copy">
            © 2026 Base Aurum · Minerals &amp; Gold · Nairobi, Kenya · East Africa. All
            rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
