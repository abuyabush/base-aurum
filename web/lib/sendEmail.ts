import { RELAY_ENDPOINT, WEB3FORMS_KEY } from "@/lib/site";

/**
 * Email a message to the team through the Web3Forms relay (the site is a
 * static export with no server). Throws if the relay does not confirm it.
 */
export async function sendEmail(msg: {
  subject: string;
  fromName: string;
  replyTo?: string;
  fields: Record<string, string>;
}) {
  if (!WEB3FORMS_KEY) throw new Error("WEB3FORMS_KEY is not set");
  const res = await fetch(RELAY_ENDPOINT, {
    method: "POST",
    signal: AbortSignal.timeout(20000),
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...msg.fields,
      access_key: WEB3FORMS_KEY,
      subject: msg.subject,
      from_name: msg.fromName,
      ...(msg.replyTo ? { replyto: msg.replyTo } : {}),
    }),
  });
  const out = await res.json().catch(() => ({}));
  if (!res.ok || out.success !== true) throw new Error(out.message || res.statusText);
}
