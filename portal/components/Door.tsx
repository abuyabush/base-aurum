import Link from "next/link";
import type { ReactNode } from "react";
import { SITE } from "@/lib/model";

/**
 * The frame around the signed-out pages: the form with the pour beside it, or
 * (wide) a heading with a longer page next to it.
 */
export default function Door({ title, lead, side, children, wide = false }: { title: ReactNode; lead?: ReactNode; side?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "door open" : "door"} data-pulse="open">
      <script async src="/pulse.js" />
      <main className="door-main">
        <header className="door-top">
          <a href={SITE} className="brand">
            <img src="/monogram.svg" alt="" width={38} height={38} />
            <span>
              Base Aurum
              <small>Private network</small>
            </span>
          </a>
          {side ?? <Link href="/login">Sign in</Link>}
        </header>
        <div className="door-in">
          <div className="door-head">
            <h1>{title}</h1>
            {lead && <p className="lead">{lead}</p>}
          </div>
          <div className="door-body">{children}</div>
        </div>
        <footer className="door-foot">
          <a href={SITE}>← Back to the website</a>
          <Link href="/privacy">Privacy</Link>
          <a href={`${SITE}/legal/network-terms`}>Membership terms</a>
        </footer>
      </main>
      {!wide && (
        <aside className="door-art">
          <video src="/door.mp4" poster="/door.jpg" autoPlay muted loop playsInline preload="metadata" aria-hidden="true" tabIndex={-1} />
          <p>
            African gold. <em>Global confidence.</em>
          </p>
        </aside>
      )}
    </div>
  );
}
