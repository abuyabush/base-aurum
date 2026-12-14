import Link from "next/link";
import Reveal from "./Reveal";
import VideoLoop from "./VideoLoop";
import { CLIPS } from "@/content/media";

// A future 3D "Pit to Bar" scene could replace the clip here (see README).
export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-glow" aria-hidden="true" />
      <div className="container hero-grid">
        <div className="hero-copy">
          <Reveal className="eyebrow">Headquartered in Nairobi · Operating across East Africa</Reveal>
          <Reveal index={1}>
            <h1 className="display">
              African gold.
              <br />
              To the world.
              <br />
              <span className="molten">Safely.</span>
            </h1>
          </Reveal>
          <Reveal index={2}>
            <p className="lead">
              We process, trade and certify gold across East Africa, so international
              buyers and investors can source it with proof, not promises.
            </p>
          </Reveal>
          <Reveal index={3} className="hero-cta">
            <Link href="/contact" className="btn btn-gold">
              Talk to our gold desk
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <Link href="/process" className="btn btn-ghost-light">
              See how it works
            </Link>
          </Reveal>
        </div>

        <Reveal index={2} className="hero-media">
          <VideoLoop clip={CLIPS.goldMontage} className="tall glow" />
          <div className="hero-badge">
            <b>85–92%</b>
            <span>gold recovery with carbon-in-leach, not mercury</span>
          </div>
        </Reveal>
      </div>

      <div className="container">
        <Reveal index={4} className="hero-stats">
          <div>
            <b>5+</b>
            <span>Leaching projects in Kenya, Tanzania and Uganda</span>
          </div>
          <div>
            <b>2</b>
            <span>Completed sites in Migori County, Kenya</span>
          </div>
          <div>
            <b>5</b>
            <span>Countries in our verified sourcing network</span>
          </div>
          <div>
            <b>KYC</b>
            <span>OECD-aligned due diligence on every counterparty</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
