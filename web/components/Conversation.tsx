"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CHAT_EMAIL_ENDPOINT, CONTACT_EMAIL, CONTACT_PHONE, TAWK_EMBED, WEB3FORMS_KEY, WHATSAPP_URL } from "@/lib/site";

/*
 * "Start a conversation": one panel, opened from any start button on the
 * site, that offers email, WhatsApp and live chat.
 *
 * Live chat: if TAWK_EMBED (lib/site.ts) is set, the staffed Tawk.to chat
 * opens. Otherwise a built-in chat panel takes the visitor's question, name
 * and reply address, and emails the conversation to the team (see
 * CHAT_EMAIL_ENDPOINT in lib/site.ts).
 */

type Ctx = { open: () => void };
const ConversationContext = createContext<Ctx>({ open: () => {} });

type Msg = { from: "us" | "you"; text: string };

const TOPICS = [
  "Buying gold",
  "Selling gold or ore",
  "Investing or partnering",
  "A trading quotation",
  "Something else",
];

declare global {
  interface Window {
    Tawk_API?: { maximize?: () => void; onLoad?: () => void };
  }
}

function openTawk() {
  if (window.Tawk_API?.maximize && document.getElementById("tawk-script")) {
    window.Tawk_API.maximize();
    return;
  }
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_API.onLoad = () => window.Tawk_API?.maximize?.();
  const s = document.createElement("script");
  s.id = "tawk-script";
  s.async = true;
  s.src = `https://embed.tawk.to/${TAWK_EMBED}`;
  s.charset = "UTF-8";
  s.setAttribute("crossorigin", "*");
  document.body.appendChild(s);
}

export function ConversationProvider({ children }: { children: ReactNode }) {
  const [isOpen, setOpen] = useState(false);
  const [view, setView] = useState<"menu" | "chat">("menu");
  const open = useCallback(() => {
    setView("menu");
    setOpen(true);
  }, []);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <ConversationContext.Provider value={{ open }}>
      {children}
      {isOpen && (
        <Panel
          view={view}
          onChat={() => {
            if (TAWK_EMBED) {
              setOpen(false);
              openTawk();
            } else setView("chat");
          }}
          onBack={() => setView("menu")}
          onClose={() => setOpen(false)}
        />
      )}
    </ConversationContext.Provider>
  );
}

export function useConversation() {
  return useContext(ConversationContext);
}

/** A button that opens the conversation panel. */
export function StartConversation({
  className = "pill pill-dark",
  children = "Start a conversation ↗",
}: {
  className?: string;
  children?: ReactNode;
}) {
  const { open } = useConversation();
  return (
    <button type="button" className={className} onClick={open} aria-haspopup="dialog">
      {children}
    </button>
  );
}

/* ---------------- the panel ---------------- */

const Icon = {
  mail: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="m3.8 7 8.2 6 8.2-6" />
    </svg>
  ),
  wa: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4.5 19.5 5.6 16A8 8 0 1 1 8.3 18.6Z" />
      <path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c-.1.1-.1.3 0 .5.6 1 1.4 1.8 2.4 2.3.2.1.4.1.5 0l.6-.7c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .9-.7 1.7-1.6 1.8-1 .1-2.5-.3-4.3-2-1.8-1.8-2.3-3.4-2.2-4.3 0-.6.2-1.1.3-1.5Z" />
    </svg>
  ),
  chat: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 5.5h16v10H9l-5 4v-14Z" />
      <path d="M8 10.5h.01M12 10.5h.01M16 10.5h.01" strokeLinecap="round" strokeWidth="2.2" />
    </svg>
  ),
  close: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  ),
  back: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M15 5 8 12l7 7" />
    </svg>
  ),
};

function Panel({
  view,
  onChat,
  onBack,
  onClose,
}: {
  view: "menu" | "chat";
  onChat: () => void;
  onBack: () => void;
  onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    document.documentElement.classList.add("cv-lock");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "Tab" && box.current) {
        const f = box.current.querySelectorAll<HTMLElement>("a,button,input,textarea");
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.classList.remove("cv-lock");
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  useEffect(() => {
    box.current?.querySelector<HTMLElement>("[data-autofocus]")?.focus();
  }, [view]);

  return (
    <div className="cv" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cv-box" ref={box} role="dialog" aria-modal="true" aria-labelledby="cv-title">
        {view === "menu" ? (
          <>
            <div className="cv-head">
              <span className="label">Start a conversation</span>
              <button className="cv-x" onClick={onClose} aria-label="Close">
                {Icon.close}
              </button>
            </div>
            <h2 id="cv-title" className="cv-title">
              How would you like to <em>reach us?</em>
            </h2>
            <ul className="cv-opts">
              <li>
                <a
                  data-autofocus
                  href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent("Enquiry from the Base Aurum website")}`}
                >
                  <span className="cv-ic">{Icon.mail}</span>
                  <span className="cv-t">
                    <b>Email</b>
                    <small>{CONTACT_EMAIL}</small>
                  </span>
                  <span className="cv-go">↗</span>
                </a>
              </li>
              <li>
                <a
                  href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hello Base Aurum, I would like to talk about ")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="cv-ic">{Icon.wa}</span>
                  <span className="cv-t">
                    <b>WhatsApp</b>
                    <small>{CONTACT_PHONE}</small>
                  </span>
                  <span className="cv-go">↗</span>
                </a>
              </li>
              <li>
                <button type="button" onClick={onChat}>
                  <span className="cv-ic">{Icon.chat}</span>
                  <span className="cv-t">
                    <b>Live chat</b>
                    <small>Ask us a question right here</small>
                  </span>
                  <span className="cv-go">→</span>
                </button>
              </li>
            </ul>
            <p className="cv-foot">
              Prefer a form? <Link href="/contact">Send a detailed enquiry →</Link>
            </p>
          </>
        ) : (
          <Chat onBack={onBack} onClose={onClose} />
        )}
      </div>
    </div>
  );
}

type Step = "topic" | "details" | "name" | "contact" | "sending" | "done" | "failed";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[\d\s()-]{7,}$/;

function Chat({ onBack, onClose }: { onBack: () => void; onClose: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "us", text: "Hello, and welcome to Base Aurum. What can we help you with today?" },
  ]);
  const [step, setStep] = useState<Step>("topic");
  const [draft, setDraft] = useState("");
  const [trap, setTrap] = useState(""); // honeypot: humans never see it
  const data = useRef({ topic: "", details: [] as string[], name: "", contact: "" });
  const list = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: "smooth" });
  }, [msgs, step]);

  const say = (...m: Msg[]) => setMsgs((x) => [...x, ...m]);

  const deliver = async () => {
    const d = data.current;
    setStep("sending");
    if (trap) return; // bot: never send, never confirm
    const isEmail = EMAIL_RE.test(d.contact);
    const transcript = msgs
      .concat({ from: "you", text: d.contact })
      .map((m) => `${m.from === "us" ? "Base Aurum" : d.name || "Visitor"}: ${m.text}`)
      .join("\n");
    try {
      if (!WEB3FORMS_KEY) throw new Error("chat email not set up");
      const res = await fetch(CHAT_EMAIL_ENDPOINT, {
        method: "POST",
        signal: AbortSignal.timeout(20000),
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Website chat: ${d.topic} from ${d.name}`,
          from_name: "Base Aurum website chat",
          ...(isEmail ? { replyto: d.contact } : {}),
          Name: d.name,
          [isEmail ? "Email" : "Phone / WhatsApp"]: d.contact,
          Topic: d.topic,
          Message: d.details.join("\n"),
          Page: window.location.href,
          Conversation: transcript,
        }),
      });
      const out = await res.json().catch(() => ({}));
      if (!res.ok || out.success !== true) throw new Error(out.message || res.statusText);
      setStep("done");
      say({
        from: "us",
        text: `Thank you, ${d.name.split(" ")[0]}. Your message is with our team, and we will reply to ${d.contact} within one working day.`,
      });
    } catch {
      setStep("failed");
      say({ from: "us", text: "Sorry, your message didn't go through. Please send it by email or WhatsApp below; your words are already filled in." });
    }
  };

  const answer = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const d = data.current;
    setDraft("");
    if (step === "topic") {
      d.topic = text;
      say({ from: "you", text }, { from: "us", text: "Thank you. Tell us a little more: what you have or need, roughly how much, and where you are." });
      setStep("details");
    } else if (step === "details") {
      d.details.push(text);
      say({ from: "you", text }, { from: "us", text: "Got it. What is your name?" });
      setStep("name");
    } else if (step === "name") {
      d.name = text;
      say({ from: "you", text }, { from: "us", text: `Thanks, ${text.split(" ")[0]}. What email address or WhatsApp number should we reply to?` });
      setStep("contact");
    } else if (step === "contact") {
      if (!EMAIL_RE.test(text) && !PHONE_RE.test(text)) {
        say({ from: "you", text }, { from: "us", text: "That doesn't look like an email address or phone number. Could you check it?" });
        return;
      }
      d.contact = text;
      say({ from: "you", text });
      void deliver();
    }
    setTimeout(() => input.current?.focus(), 0);
  };

  const d = data.current;
  const summary = `Hello Base Aurum.\nTopic: ${d.topic}\n${d.details.join("\n")}\nName: ${d.name}\nReply to: ${d.contact}`;
  const placeholder: Partial<Record<Step, string>> = {
    topic: "Or type your question…",
    details: "Type your message…",
    name: "Your name",
    contact: "Email or WhatsApp number",
  };
  const typing = step === "topic" || step === "details" || step === "name" || step === "contact";

  return (
    <div className="cv-chat">
      <div className="cv-head">
        <button className="cv-x" onClick={onBack} aria-label="Back">
          {Icon.back}
        </button>
        <div className="cv-who">
          <span className="cv-dot" aria-hidden="true" />
          <span>
            <b id="cv-title">Base Aurum</b>
            <small>Live chat · we reply by email or WhatsApp</small>
          </span>
        </div>
        <button className="cv-x" onClick={onClose} aria-label="Close">
          {Icon.close}
        </button>
      </div>
      <div className="cv-msgs" ref={list} aria-live="polite">
        {msgs.map((m, i) => (
          <p key={i} className={`cv-msg ${m.from}`}>
            {m.text}
          </p>
        ))}
        {step === "topic" && (
          <div className="cv-chips">
            {TOPICS.map((t) => (
              <button key={t} type="button" onClick={() => answer(t)}>
                {t}
              </button>
            ))}
          </div>
        )}
        {step === "sending" && (
          <p className="cv-msg us cv-typing" aria-label="Sending">
            <span />
            <span />
            <span />
          </p>
        )}
        {step === "failed" && (
          <div className="cv-chips">
            <a className="pill pill-dark" href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Website chat: ${d.topic}`)}&body=${encodeURIComponent(summary)}`}>
              Send by email ↗
            </a>
            <a className="pill pill-dark" href={`${WHATSAPP_URL}?text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer">
              Send on WhatsApp ↗
            </a>
          </div>
        )}
        {step === "done" && (
          <a className="cv-alt" href={`${WHATSAPP_URL}?text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer">
            In a hurry? Continue on WhatsApp ↗
          </a>
        )}
      </div>
      {typing ? (
        <form
          className="cv-input"
          onSubmit={(e) => {
            e.preventDefault();
            answer(draft);
          }}
        >
          <input
            ref={input}
            data-autofocus
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={placeholder[step]}
            aria-label="Your message"
            inputMode={step === "contact" ? "email" : undefined}
            autoComplete={step === "name" ? "name" : step === "contact" ? "email" : "off"}
            maxLength={2000}
          />
          <input className="cv-hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={trap} onChange={(e) => setTrap(e.target.value)} name="website" />
          <button type="submit" aria-label="Send" disabled={!draft.trim()}>
            ↑
          </button>
        </form>
      ) : (
        <button type="button" className="cv-done" onClick={onClose}>
          Close chat
        </button>
      )}
    </div>
  );
}
