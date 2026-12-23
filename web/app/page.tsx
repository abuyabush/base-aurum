import type { Metadata } from "next";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import GoldObject from "@/components/GoldObject";
import HeroPour from "@/components/HeroPour";
import VideoLoop from "@/components/VideoLoop";
import { StartConversation } from "@/components/Conversation";
import { CLIPS } from "@/content/media";
import Contours from "@/components/Contours";
import ServiceRows from "@/components/ServiceRows";
import { MEMBERS, SERVICES, TERMS_LONG } from "@/content/services";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const HOW = [
  { title: "Start a conversation", body: "Tell us who you are and what you have in mind. A few lines are enough." },
  { title: "Understand each other", body: "We learn about your organisation and goals, and explain where we can and cannot help." },
  { title: "Carry out suitable checks", body: "Due diligence depends on the parties, the material and the countries involved." },
  { title: "Test where it matters", body: "Where gold or ore is involved, sampling, testing and documents can be arranged as appropriate." },
  { title: "Agree terms individually", body: "Commercial arrangements are discussed privately with the parties involved and put in writing." },
  { title: "Work together", body: "We stay in contact throughout, so everyone knows where things stand." },
];

const FAQ = [
  {
    q: "What does Base Aurum do?",
    a: "We work across gold processing, mineral sourcing, commercial coordination and strategic partnerships. Our head office is in Nairobi, Kenya.",
  },
  {
    q: "Can I rent a leaching plant?",
    a: "Yes. We own two plants in Migori County, Kenya, and rent them to clients in turn. When one client finishes, the plant becomes available to the next. Contact us with your timing and we will confirm when one is free.",
  },
  {
    q: "I need a plant in Tanzania or Uganda. Can you help?",
    a: "Yes. We work with partner plants there and can look for one that suits you. These plants belong to their owners, and each arrangement is agreed individually.",
  },
  {
    q: "I own a plant. Can I add it to your network?",
    a: "Yes. Apply as a processing-site owner. Once we have assessed your application, we can contact you when a client needs a plant like yours. It remains your plant.",
  },
  {
    q: "How can I join your partner network?",
    a: "Mine owners, suppliers, processing-site owners, service providers, buyers and investors can all apply. Choose your category on the network page and send a short application. We assess each one individually.",
  },
  {
    q: "How are payment and delivery handled?",
    a: `${TERMS_LONG} If anyone contacts you in our name and you are unsure, check with us using the details on this website.`,
  },
  {
    q: "What happens to the information I send?",
    a: "It goes to our team only. We never publish the names, locations, quantities or prices of the people we work with, and sensitive details can wait for a private conversation.",
  },
];

export default function HomePage() {
  return (
    <div className="v2">
      {/* 1 · WORDMARK HERO */}
      <section className="h1-hero">
        <div className="wrap">
          <div className="h1-stage">
            <h1 className="h1-word">
              <span className="w1">Base</span>
              <HeroPour />
              <span className="w2">Aurum</span>
              <span className="sr-only"> — African Gold. Global Confidence.</span>
            </h1>
          </div>
          <div className="h1-foot">
            <p className="h1-lede">
              We are an <em>African gold</em> operations and trading company, connecting producers,
              suppliers, processing operations and international markets.
            </p>
            <StartConversation />
          </div>
        </div>
      </section>

      {/* 2 · STATEMENT */}
      <section className="h2-state">
        <div className="wrap">
          <Reveal className="h2-type">
            <span className="h2-l1">African gold.</span>
            <span className="h2-l2">
              <em>global</em>
              <GoldObject kind="ore" className="h2-ore" />
            </span>
            <span className="h2-l3">Confidence.</span>
          </Reveal>
          <div className="h2-side">
            <span>
              Est.
              <br />
              Nairobi / Kenya
            </span>
            <p>
              Gold has moved through East Africa for centuries. We bring operations, sourcing and
              trusted relationships together, so it can create long-term value.
            </p>
          </div>
        </div>
      </section>

      {/* 3 · FIELD CARD ON CONTOURS */}
      <section className="h3-field">
        <Contours />
        <div className="wrap">
          <Reveal className="h3-card">
            <VideoLoop clip={CLIPS.excavator} className="fill" />
            <h2>
              Connecting Africa&apos;s
              <br />
              gold resources
              <br />
              with opportunity
            </h2>
          </Reveal>
          <div className="h3-below">
            <Reveal className="h3-text">
              <p>
                We work across gold processing, sourcing, trading and strategic partnerships,
                connecting mineral producers, processing operations, suppliers and international
                markets.
              </p>
              <Link href="/services" className="gold-link">
                Explore services ↗
              </Link>
            </Reveal>
            <div className="h3-facts">
              <Reveal index={0}>
                <b>2</b>
                <span>Leaching plants of our own in Kenya, for clients to rent</span>
              </Reveal>
              <Reveal index={1}>
                <b>3</b>
                <span>Countries where we can help you find a plant</span>
              </Reveal>
              <Reveal index={2}>
                <b>5</b>
                <span>Connected areas of business</span>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 4 · SERVICES INDEX */}
      <section className="h4-svc">
        <div className="wrap">
          <div className="v2-head">
            <span className="label">Services</span>
            <h2>
              Five areas, <em>one value chain</em>
            </h2>
          </div>
          <ServiceRows items={SERVICES} />
        </div>
      </section>

      {/* 5 · WHO WE WORK WITH */}
      <section className="s2 s2-dark who2">
        <Contours />
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">The network</span>
              <h2>
                The people <em>we bring together.</em>
              </h2>
            </div>
            <div>
              <p>
                We are building a private, carefully chosen network across the regional gold value
                chain. Every partner is assessed individually.
              </p>
              <Link href="/services/network#join" className="gold-link">
                Apply to join ↗
              </Link>
            </div>
          </div>
          <div className="cols2">
            {MEMBERS.map((m, i) => (
              <Reveal key={m.type} index={i % 3}>
                <i>0{i + 1}</i>
                <h3>{m.name}</h3>
                <p>{m.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 6 · HOW WE WORK */}
      <section className="h5-how">
        <div className="wrap h5-grid">
          <div className="v2-head">
            <span className="label">How we work</span>
            <h2>
              A considered approach <em>to every engagement.</em>
            </h2>
            <p>
              Each engagement is assessed individually. We prioritise appropriate due diligence, clear
              communication and documented arrangements, with the relevant procedures agreed by the
              parties involved.
            </p>
            <Link href="/process#how-we-work" className="pill pill-line">
              More on how we work
            </Link>
          </div>
          <div className="acc2">
            {HOW.map((h, i) => (
              <details key={h.title} name="how" open={i === 0}>
                <summary>
                  <i>0{i + 1}</i>
                  {h.title}
                </summary>
                <p>{h.body}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 7 · FAQ */}
      <section className="h6-faq">
        <div className="wrap h5-grid">
          <div className="v2-head">
            <span className="label">Questions</span>
            <h2>
              Asked <em>often</em>
            </h2>
          </div>
          <div className="acc2">
            {FAQ.map((f) => (
              <details key={f.q} name="faq">
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* 8 · CLOSING */}
      <section className="h7-cta">
        <Contours lines={30} />
        <div className="wrap">
          <span className="label">Producers · Processors · Buyers · Investors</span>
          <h2>
            Let&apos;s talk <em>gold.</em>
          </h2>
          <div className="h7-actions">
            <StartConversation className="pill pill-gold" />
            <a href={`mailto:${CONTACT_EMAIL}`} className="gold-link">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
