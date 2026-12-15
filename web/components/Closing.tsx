import Link from "next/link";
import type { ReactNode } from "react";
import Contours from "./Contours";
import { StartConversation } from "./Conversation";
import { CONTACT_EMAIL } from "@/lib/site";

/** The dark contour-line band that closes every page. */
export default function Closing({
  label,
  title,
  href,
  cta = "Start a conversation ↗",
  long = false,
}: {
  label: string;
  title: ReactNode;
  /** A specific enquiry page; without it the button opens the conversation panel. */
  href?: string;
  cta?: string;
  /** Smaller type for titles longer than a few words. */
  long?: boolean;
}) {
  return (
    <section className="h7-cta">
      <Contours lines={30} />
      <div className="wrap">
        <span className="label">{label}</span>
        <h2 className={long ? "long" : undefined}>{title}</h2>
        <div className="h7-actions">
          {href ? (
            <Link href={href} className="pill pill-gold">
              {cta}
            </Link>
          ) : (
            <StartConversation className="pill pill-gold">{cta}</StartConversation>
          )}
          <a href={`mailto:${CONTACT_EMAIL}`} className="gold-link">
            {CONTACT_EMAIL}
          </a>
        </div>
      </div>
    </section>
  );
}
