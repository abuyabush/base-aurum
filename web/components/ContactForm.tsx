"use client";

import { useEffect, useRef, useState } from "react";
import { CONTACT_EMAIL } from "@/lib/site";
import Reveal from "./Reveal";

export const ENQUIRY_TYPES = [
  { value: "buyer", label: "International gold buyer" },
  { value: "supplier", label: "Miner or supplier" },
  { value: "trading", label: "Mineral trading: quotation request" },
  { value: "investor", label: "Investor" },
  { value: "processing", label: "Processing enquiry" },
  { value: "partnership", label: "Strategic partnership" },
  { value: "general", label: "General enquiry" },
];

// What to put in the message for each enquiry type (shown as the placeholder).
const HINTS: Record<string, string> = {
  buyer: "Your company, country, the volume you are looking for, preferred form and delivery location.",
  supplier: "Your location, licence or permit details, type of material (gold, ore or concentrate) and approximate quantity.",
  trading: "Product and specification, quantity, delivery schedule, delivery location and terms.",
  investor: "Your organisation, your role, and the kind of investment or information you are interested in.",
  processing: "Where the ore is, approximate quantity, and anything you already know about its grade.",
  partnership: "Your organisation and the kind of partnership you have in mind.",
  general: "How can we help?",
};

type Errors = Partial<Record<"name" | "email" | "type" | "message", string>>;

/**
 * Enquiry form. The site is a static export with no server, so a valid
 * submission opens the visitor's email app with the message filled in
 * (see README "Contact form"). A hidden honeypot field drops most bots.
 */
export default function ContactForm() {
  const typeRef = useRef<HTMLSelectElement>(null);
  // Links such as /contact?type=partnership preselect the enquiry type.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type");
    if (t && typeRef.current && ENQUIRY_TYPES.some((x) => x.value === t)) {
      typeRef.current.value = t;
      setType(t);
    }
  }, []);
  const [type, setType] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const v = (k: string) => String(data.get(k) ?? "").trim();

    if (v("website")) return; // honeypot: humans never see this field

    const next: Errors = {};
    if (!v("name")) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next.email = "Please enter a valid email address.";
    if (!v("type")) next.type = "Please choose an enquiry type.";
    if (v("message").length < 10) next.message = "Please tell us a little more (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length) return;

    const type = ENQUIRY_TYPES.find((t) => t.value === v("type"))?.label ?? "General enquiry";
    const subject = encodeURIComponent(`Base Aurum enquiry: ${type} from ${v("name")}`);
    const body = encodeURIComponent(
      [
        `Name: ${v("name")}`,
        `Company: ${v("company")}`,
        `Email: ${v("email")}`,
        `Telephone: ${v("phone")}`,
        `Country: ${v("country")}`,
        `Enquiry type: ${type}`,
        "",
        v("message"),
      ].join("\n")
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setSent(true);
  }

  if (sent) {
    return (
      <Reveal index={1} className="form-card form-done" >
        <span className="eyebrow">Thank you</span>
        <h3>Your message is ready to send.</h3>
        <p>
          Your email app has opened with the enquiry filled in. Press send there and we will
          reply, usually within two working days. If nothing opened, write to us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <button type="button" className="text-link" onClick={() => setSent(false)}>
          Edit the enquiry
        </button>
      </Reveal>
    );
  }

  const err = (k: keyof Errors) =>
    errors[k] ? (
      <span className="field-err" id={`${k}-err`} role="alert">
        {errors[k]}
      </span>
    ) : null;

  return (
    <Reveal index={1} className="form-card">
      <h3>Send an enquiry</h3>
      <p className="sub">Fields marked * are required.</p>
      <form onSubmit={handleSubmit} noValidate>
        <div className="hp" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
        </div>
        <div className="field two">
          <div>
            <label htmlFor="name">Full name *</label>
            <input id="name" name="name" type="text" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-err" : undefined} />
            {err("name")}
          </div>
          <div>
            <label htmlFor="company">Company</label>
            <input id="company" name="company" type="text" autoComplete="organization" />
          </div>
        </div>
        <div className="field two">
          <div>
            <label htmlFor="email">Email address *</label>
            <input id="email" name="email" type="email" autoComplete="email" aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-err" : undefined} />
            {err("email")}
          </div>
          <div>
            <label htmlFor="phone">Telephone</label>
            <input id="phone" name="phone" type="tel" autoComplete="tel" />
          </div>
        </div>
        <div className="field two">
          <div>
            <label htmlFor="country">Country</label>
            <input id="country" name="country" type="text" autoComplete="country-name" />
          </div>
          <div>
            <label htmlFor="type">Enquiry type *</label>
            <select ref={typeRef} id="type" name="type" defaultValue="" onChange={(e) => setType(e.target.value)} aria-invalid={!!errors.type} aria-describedby={errors.type ? "type-err" : undefined}>
              <option value="" disabled>
                Select one…
              </option>
              {ENQUIRY_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
            {err("type")}
          </div>
        </div>
        <div className="field">
          <label htmlFor="message">Message *</label>
          <textarea id="message" name="message" placeholder={HINTS[type] ?? "Choose an enquiry type, then tell us what you need."} aria-invalid={!!errors.message} aria-describedby={errors.message ? "message-err" : undefined} />
          {err("message")}
        </div>
        <button type="submit" className="btn btn-clay">
          Send enquiry
        </button>
        <p className="form-note">Submitting opens your email app with the enquiry ready to send to {CONTACT_EMAIL}.</p>
      </form>
    </Reveal>
  );
}
