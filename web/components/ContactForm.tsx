"use client";

import { useEffect, useRef, useState } from "react";
import { pulse } from "@/lib/pulse";
import { sendEmail } from "@/lib/sendEmail";
import { CONTACT_EMAIL, WHATSAPP_URL } from "@/lib/site";
import Reveal from "./Reveal";

export const ENQUIRY_TYPES = [
  { value: "mine", label: "Mine owner or mining company" },
  { value: "supplier", label: "Gold or ore supplier" },
  { value: "site", label: "Processing-site owner" },
  { value: "processing", label: "Renting a plant or processing ore" },
  { value: "buyer", label: "International gold buyer" },
  { value: "investor", label: "Investor or strategic partner" },
  { value: "technical", label: "Technical or service provider" },
  { value: "general", label: "General enquiry" },
];

// What to put in the message for each enquiry type (shown as the placeholder).
// Never ask here for exact locations, quantities, licence numbers or prices.
const HINTS: Record<string, string> = {
  mine: "Briefly describe your organisation, the type of operation and what you are hoping for. Please leave out exact locations for now.",
  supplier: "Briefly describe your organisation, the type of material or operation involved, and the nature of your enquiry. Further details can be discussed privately.",
  site: "Briefly describe your organisation, the type of site you run and the country it is in, and how you would like to work together. Further details can be discussed privately.",
  processing: "Tell us about the ore you want to process, the country and roughly when you would like to start. We will reply about which plants are available.",
  buyer: "Tell us about your organisation and the type of gold supply or commercial relationship you are interested in.",
  investor: "Tell us about your organisation and the investment or strategic partnership area you would like to discuss.",
  technical: "Tell us about your organisation, the services or equipment you provide and where you work.",
  general: "How can we help?",
};

type Errors = Partial<Record<"name" | "email" | "type" | "message", string>>;

/**
 * Enquiry form. A valid submission is emailed to the team (lib/sendEmail.ts).
 * If that fails, the form keeps the visitor's text and offers email and
 * WhatsApp with it filled in. A hidden honeypot field drops most bots.
 */
export default function ContactForm() {
  const typeRef = useRef<HTMLSelectElement>(null);
  // Links such as /contact?type=investor preselect the enquiry type.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("type");
    if (t && typeRef.current && ENQUIRY_TYPES.some((x) => x.value === t)) {
      typeRef.current.value = t;
      setType(t);
    }
  }, []);
  const [type, setType] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [sentTo, setSentTo] = useState("");
  const [backup, setBackup] = useState({ subject: "", body: "" });

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    const v = (k: string) => String(data.get(k) ?? "").trim();

    if (v("website")) return; // honeypot: humans never see this field

    const next: Errors = {};
    if (!v("name")) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v("email"))) next.email = "Please enter a valid email address.";
    if (!v("type")) next.type = "Please choose an enquiry type.";
    if (v("message").length < 10) next.message = "Please tell us a little more (at least 10 characters).";
    setErrors(next);
    if (Object.keys(next).length) {
      for (const text of Object.values(next)) pulse("form-problem", `Contact form: ${text}`);
      return;
    }

    const type = ENQUIRY_TYPES.find((t) => t.value === v("type"))?.label ?? "General enquiry";
    const subject = `Website enquiry: ${type} from ${v("name")}`;
    const fields = Object.fromEntries(
      [
        ["Name", v("name")],
        ["Company", v("company")],
        ["Email", v("email")],
        ["Telephone", v("phone")],
        ["Country", v("country")],
        ["Enquiry type", type],
        ["Message", v("message")],
      ].filter(([, value]) => value)
    );
    setStatus("sending");
    try {
      await sendEmail({ subject, fromName: "Base Aurum website form", replyTo: v("email"), fields });
      setSentTo(v("email"));
      setStatus("sent");
      pulse("form-sent", "Contact form");
    } catch {
      pulse("form-failed", "Contact form");
      setBackup({ subject, body: Object.entries(fields).map(([k, value]) => `${k}: ${value}`).join("\n") });
      setStatus("failed");
    }
  }

  if (status === "sent") {
    return (
      <Reveal index={1} className="form-card form-done" >
        <span className="eyebrow">Thank you</span>
        <h3>Your enquiry has been sent.</h3>
        <p>
          It is with our team now. We will reply to {sentTo}, usually within two working days.
          If you need to add anything, write to us at{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
        </p>
        <button type="button" className="text-link" onClick={() => { setType(""); setStatus("idle"); }}>
          Send another enquiry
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
      <form onSubmit={handleSubmit} noValidate data-form="Contact form">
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
            <label htmlFor="company">Company or organisation</label>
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
        <button type="submit" className="btn btn-clay" aria-disabled={status === "sending"}>
          {status === "sending" ? "Sending…" : "Send enquiry"}
        </button>
        {status === "failed" ? (
          <div className="form-fail" role="alert">
            <p>Sorry, your enquiry didn&apos;t go through. Try again, or send it another way; your words are already filled in.</p>
            <a className="pill pill-dark" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(backup.subject)}&body=${encodeURIComponent(backup.body)}`}>
              Send by email ↗
            </a>
            <a className="pill pill-dark" href={`${WHATSAPP_URL}?text=${encodeURIComponent(`Hello Base Aurum.\n${backup.body}`)}`} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp ↗
            </a>
          </div>
        ) : (
          <p className="form-note">Your enquiry goes straight to our team. Please leave out exact locations, quantities and prices; we can discuss those privately.</p>
        )}
      </form>
    </Reveal>
  );
}
