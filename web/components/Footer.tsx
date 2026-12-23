import Link from "next/link";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF, PORTAL_URL, SHOW_LEGAL, YOUTUBE_CHANNEL_URL } from "@/lib/site";

export default function Footer() {
  return (
    <footer className="f2">
      <div className="wrap">
        <p className="f2-word" aria-hidden="true">
          Base <em>Aurum</em>
        </p>
        <div className="f2-row">
          <div className="f2-lede">
            <p>
              Connecting <em>Africa&apos;s gold</em> resources with opportunity.
            </p>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
          <div className="f2-col">
            <b>Company</b>
            <Link href="/about">About</Link>
            <Link href="/process">Process</Link>
            <Link href="/process#how-we-work">How we work</Link>
            <Link href="/opportunity">Opportunity</Link>
            <Link href="/about#sites">Our plants</Link>
            <Link href="/insights">Our blogs</Link>
          </div>
          <div className="f2-col">
            <b>Services</b>
            <Link href="/services/operations">Operations &amp; Processing</Link>
            <Link href="/services/trade">International Gold Trade</Link>
            <Link href="/services/network">Mining &amp; Site Network</Link>
            <Link href="/services/investment">Investment &amp; Projects</Link>
            <Link href="/services/supply-chain">Supply Chain Services</Link>
          </div>
          <div className="f2-col">
            <b>Contact</b>
            <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
            <span>Nairobi, Kenya</span>
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
              YouTube
            </a>
            {PORTAL_URL && <a href={`${PORTAL_URL}/login`}>Member sign in</a>}
          </div>
          <a href="#top" className="f2-top">
            Back to top ↑
          </a>
        </div>
        <div className="f2-base">
          <p>
            Gold processing and trading are regulated activities and carry commodity-price,
            operational and counterparty risk. Information on this site is general and is not
            investment, legal or financial advice. Partner plants belong to
            their owners, and availability is confirmed individually.
            {SHOW_LEGAL && (
              <>
                {" "}
                <Link href="/legal">Terms and policies</Link>
              </>
            )}
          </p>
          <span>© 2026 Base Aurum · Nairobi, Kenya</span>
        </div>
      </div>
    </footer>
  );
}
