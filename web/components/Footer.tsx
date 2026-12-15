/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  CONTACT_PHONE_HREF,
  SITE_TAGLINE,
  YOUTUBE_CHANNEL_URL,
} from "@/lib/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="foot-top">
          <div className="foot-brand">
            <img className="wordmark" src="/brand/wordmark-gold-accent.svg" alt="Base Aurum" width={260} height={22} />
            <p>
              An African gold company headquartered in Nairobi: gold processing, gold trading
              and verified connections between mineral producers and international markets.
            </p>
            <p className="foot-tag">{SITE_TAGLINE}</p>
          </div>
          <div className="foot-col">
            <b>Company</b>
            <Link href="/about">About</Link>
            <Link href="/services">Services</Link>
            <Link href="/process">Process</Link>
            <Link href="/opportunity">Opportunity</Link>
            <Link href="/insights">Insights</Link>
          </div>
          <div className="foot-col">
            <b>Business</b>
            <Link href="/services">Service catalogue</Link>
            <Link href="/services#buyers">Gold buyers</Link>
            <Link href="/services#suppliers">Miners &amp; suppliers</Link>
            <Link href="/services#investors">Investors &amp; partners</Link>
            <Link href="/services#trading">Trading quotations</Link>
          </div>
          <div className="foot-col">
            <b>Contact</b>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href={`tel:${CONTACT_PHONE_HREF}`}>{CONTACT_PHONE}</a>
            <span className="loc">Nairobi, Kenya</span>
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
              YouTube
            </a>
          </div>
        </div>
        <div className="disclaimer">
          Gold processing and trading are regulated activities and carry commodity-price,
          operational and counterparty risk. Information on this site is general in nature and
          is not investment, legal or financial advice. Projects described as in development
          are not operating facilities.
          <div className="copy">© 2026 Base Aurum · Nairobi, Kenya. All rights reserved.</div>
        </div>
      </div>
    </footer>
  );
}
