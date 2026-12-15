import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import Reveal from "./Reveal";

/**
 * Inner-page opening: a hairline meta row, a giant serif title with the
 * lead beside it, then (optionally) a full-width rounded photo card with a
 * gold uppercase caption.
 */
export default function PageHead({
  crumb,
  index,
  title,
  lead,
  image,
  imageAlt = "",
  caption,
}: {
  crumb: ReactNode;
  index: string;
  title: ReactNode;
  lead: string;
  image?: string;
  imageAlt?: string;
  caption?: ReactNode;
}) {
  return (
    <section className="ph2">
      <div className="wrap">
        <div className="ph2-meta">
          <span>
            <Link href="/">Home</Link> / {crumb}
          </span>
          <span>{index}</span>
        </div>
        <div className="ph2-grid">
          <Reveal>
            <h1 className="ph2-title">{title}</h1>
          </Reveal>
          <Reveal index={1}>
            <p className="ph2-lead">{lead}</p>
          </Reveal>
        </div>
        {image && (
          <Reveal index={2} className="ph2-card">
            <Image src={image} alt={imageAlt} fill priority sizes="100vw" style={{ objectFit: "cover" }} />
            {caption && <p className="ph2-cap">{caption}</p>}
          </Reveal>
        )}
      </div>
    </section>
  );
}
