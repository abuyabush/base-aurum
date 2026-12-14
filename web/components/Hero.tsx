import Link from "next/link";
import Reveal from "./Reveal";

// Static hero. A future 3D "Pit to Bar" scene would mount here (see README).
export default function Hero() {
  return (
    <section className="hero">
      <div className="container">
        <Reveal>
          <h1>
            Connecting African gold to the world — <span className="ac">safely.</span>
          </h1>
        </Reveal>
        <Reveal index={1}>
          <p className="lead">
            A Nairobi-based gold company processing, trading and certifying gold
            across East Africa — so international buyers can source it with
            confidence.
          </p>
        </Reveal>
        <Reveal index={2} className="hero-cta">
          <Link href="/about" className="btn btn-gold">
            Explore our work
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
          <Link href="/contact" className="btn btn-ghost-light">
            Get in touch
          </Link>
        </Reveal>
        <Reveal index={3} className="hero-foot">
          <div className="hf">
            <b>5+ leaching projects</b>
            <span>Across Kenya, Tanzania and Uganda — two completed, three in development.</span>
          </div>
          <div className="hf">
            <b>85–92% recovery</b>
            <span>Modern carbon-in-leach processing — not mercury.</span>
          </div>
          <div className="hf">
            <b>Five-country network</b>
            <span>Verified gold from Kenya, Tanzania, Uganda, DR Congo and Sudan.</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
