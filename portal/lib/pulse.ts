import "server-only";
import { SITE } from "./model";

/** Visits and ratings are deleted after about 13 months: long enough to compare with last year. */
export const KEEP_DAYS = 396;
export const SEEN = new Set(["view", "time", "load", "missing", "click", "contact", "stuck", "error", "form-start", "form-problem", "form-sent", "form-failed", "chat-open", "chat-start", "chat-sent", "chat-failed"]);

/** Removes anything that looks like an email address or a telephone number. */
export const scrub = (s: string) => s.replace(/\S+@\S+/g, "[email]").replace(/\+?\d[\d\s()-]{6,}\d/g, "[number]").replace(/[\x00-\x1f]/g, " ").trim().slice(0, 100);

export const deviceOf = (agent: string, wide: number) =>
  /ipad|tablet/i.test(agent) || (/android/i.test(agent) && !/mobile/i.test(agent)) ? "Tablet" : /mobi|iphone|android/i.test(agent) || (wide > 0 && wide < 600) ? "Phone" : "Computer";

const KNOWN: [RegExp, string][] = [
  [/(^|\.)google\./, "Google"], [/(^|\.)bing\.com$/, "Bing"], [/duckduckgo/, "DuckDuckGo"], [/yahoo/, "Yahoo"],
  [/facebook|fb\.com|^fb$/, "Facebook"], [/instagram|^ig$/, "Instagram"], [/linkedin|lnkd/, "LinkedIn"], [/^t\.co$|twitter|^x\.com$/, "X (Twitter)"],
  [/whatsapp|wa\.me/, "WhatsApp"], [/youtube|youtu\.be/, "YouTube"], [/tiktok/, "TikTok"], [/chatgpt|openai|claude\.ai|perplexity|gemini/, "AI assistants"],
];
const OURS = new Set([SITE, process.env.PORTAL_URL ?? "http://localhost:3101"].map((u) => u.replace(/^https?:\/\/(www\.)?/, "")));
export function sourceOf(raw: string) {
  const s = raw.toLowerCase().replace(/^www\./, "").replace(/[^\w.:-]/g, "").slice(0, 60);
  if (!s) return "Typed in or not known";
  if (OURS.has(s)) return "Our own pages";
  return KNOWN.find(([re]) => re.test(s))?.[1] ?? s;
}

/** The country whose clock the device uses. A good guess, not a location. */
let zones: Map<string, string> | undefined;
export function countryOf(tz: string) {
  if (!zones) {
    zones = new Map();
    const names = new Intl.DisplayNames("en", { type: "region", fallback: "none" });
    const A = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
    for (const r of A.flatMap((a) => A.map((b) => a + b))) {
      const name = names.of(r);
      if (!name) continue;
      const l = new Intl.Locale(`und-${r}`) as Intl.Locale & { getTimeZones?: () => string[]; timeZones?: string[] };
      for (const z of l.getTimeZones?.() ?? l.timeZones ?? []) if (!zones.has(z)) zones.set(z, name);
    }
  }
  // Some zones have an older and a newer name (Calcutta, Kolkata).
  let same = tz;
  try { same = new Intl.DateTimeFormat("en", { timeZone: tz }).resolvedOptions().timeZone; } catch {}
  return zones.get(tz) ?? zones.get(same) ?? "Not known";
}
