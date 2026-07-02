"use client";

import { CONTACT_EMAIL } from "@/lib/site";
import Reveal from "./Reveal";

export default function ContactForm() {
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const name = (f.elements.namedItem("name") as HTMLInputElement).value;
    const email = (f.elements.namedItem("email") as HTMLInputElement).value;
    const org = (f.elements.namedItem("org") as HTMLInputElement).value;
    const interest = (f.elements.namedItem("interest") as HTMLSelectElement).value;
    const message = (f.elements.namedItem("message") as HTMLTextAreaElement).value;

    const subject = encodeURIComponent(
      `Base Aurum enquiry — ${interest || "General"} — ${name || ""}`
    );
    const body = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nOrganisation: ${org}\nRegarding: ${interest}\n\n${message}`
    );

    // TODO: This form currently opens the user's email client via a mailto: link
    // (no backend). To collect submissions server-side instead, swap this handler
    // for a POST to a Formspree endpoint or a Resend-backed API route
    // (e.g. app/api/contact/route.ts using the Resend Node SDK), and keep this
    // mailto: version as a graceful no-JS-breaking fallback if desired.
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }

  return (
    <Reveal index={1} className="form-card">
      <h3>Send us a message</h3>
      <p className="sub">Fields marked with * are required.</p>
      <form onSubmit={handleSubmit} noValidate>
        <div className="field two">
          <div>
            <label htmlFor="name">Name *</label>
            <input id="name" name="name" type="text" placeholder="Your full name" required />
          </div>
          <div>
            <label htmlFor="email">Email *</label>
            <input id="email" name="email" type="email" placeholder="you@company.com" required />
          </div>
        </div>
        <div className="field">
          <label htmlFor="org">Organisation</label>
          <input id="org" name="org" type="text" placeholder="Company, cooperative or fund" />
        </div>
        <div className="field">
          <label htmlFor="interest">I&apos;m reaching out about *</label>
          <select id="interest" name="interest" defaultValue="" required>
            <option value="" disabled>
              Select one…
            </option>
            <option>Buying traceable gold</option>
            <option>Selling or processing ore</option>
            <option>Investment &amp; partnership</option>
            <option>Media or other</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="message">Message *</label>
          <textarea id="message" name="message" placeholder="Tell us what you're looking for…" required />
        </div>
        <button type="submit" className="btn btn-clay">
          Send message
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
        <p style={{ marginTop: 16, fontSize: "0.86rem", color: "var(--ink-mute)" }}>
          This opens your email app with the message ready to send to {CONTACT_EMAIL}.
        </p>
      </form>
    </Reveal>
  );
}
