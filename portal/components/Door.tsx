import type { ReactNode } from "react";

/** The frame around the signed-out pages. */
export default function Door({ title, lead, children, wide = false }: { title: ReactNode; lead?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <div className="door">
      <aside className="door-art">
        <a href={process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3100"} className="brand">
          <img src="/monogram.svg" alt="" width={38} height={38} />
          <span>
            Base Aurum
            <small>← Back to the website</small>
          </span>
        </a>
        <p>
          A private network across <em>Africa&apos;s gold value chain.</em>
        </p>
      </aside>
      <main className={wide ? "door-main wide" : "door-main"}>
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
        {children}
      </main>
    </div>
  );
}
