import Link from "next/link";
import Reveal from "./Reveal";

export default function PageHero({
  crumb,
  eyebrow,
  title,
  lead,
}: {
  crumb: string;
  eyebrow: string;
  title: string;
  lead: string;
}) {
  return (
    <section className="page-hero">
      <div className="container">
        <Reveal className="crumb">
          <Link href="/">Home</Link> · {crumb}
        </Reveal>
        <Reveal index={1} className="eyebrow">
          {eyebrow}
        </Reveal>
        <Reveal index={2}>
          <h1>{title}</h1>
        </Reveal>
        <Reveal index={3}>
          <p>{lead}</p>
        </Reveal>
      </div>
    </section>
  );
}
