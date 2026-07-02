import Link from "next/link";
import Reveal from "./Reveal";

// TODO(3D follow-up): This is a static CSS/SVG hero placeholder for the
// current migration pass. The full "Pit to Bar" R3F scroll journey (rotating
// gold doré bar -> crush/mill/leach/smelt particle journey) and the
// interactive 3D East Africa map are explicitly deferred - see README.md
// "Follow-up: 3D experience". This component is the seam where a future
// <PitToBarScene /> (loaded via next/dynamic, ssr:false, wrapped in
// Suspense) would eventually replace/augment the background layer below.
export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-au" aria-hidden="true">
        Au
      </div>
      <div className="container">
        <Reveal>
          <h1>
            Connecting African gold to the world — <span className="ac">safely.</span>
          </h1>
        </Reveal>
        <Reveal index={1}>
          <p className="lead">
            Base Aurum is a diversified gold company headquartered in Nairobi and
            operating across East Africa. We leach and process gold, structure and
            broker gold deals, and connect miners — across Kenya, Tanzania, Uganda, DR
            Congo and Sudan — to the international market through verified, traceable
            trade.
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
