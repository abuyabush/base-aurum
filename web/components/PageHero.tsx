import Image from "next/image";
import Link from "next/link";
import Reveal from "./Reveal";

export default function PageHero({
  crumb,
  eyebrow,
  title,
  lead,
  image,
}: {
  crumb: string;
  eyebrow: string;
  title: string;
  lead: string;
  image?: string;
}) {
  return (
    <section className={`page-hero${image ? " has-image" : ""}`}>
      {image && (
        <div className="page-hero-bg" aria-hidden="true">
          <Image src={image} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
        </div>
      )}
      <div className="container">
        <Reveal className="crumb">
          <Link href="/">Home</Link> / {crumb}
        </Reveal>
        <Reveal index={1} className="eyebrow">
          {eyebrow}
        </Reveal>
        <Reveal index={2}>
          <h1 className="display">{title}</h1>
        </Reveal>
        <Reveal index={3}>
          <p>{lead}</p>
        </Reveal>
      </div>
    </section>
  );
}
