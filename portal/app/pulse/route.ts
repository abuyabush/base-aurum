import { getSession } from "@/lib/auth";
import { one, now, run, tx } from "@/lib/db";
import { SITE } from "@/lib/model";
import { countryOf, deviceOf, KEEP_DAYS, scrub, SEEN, sourceOf } from "@/lib/pulse";

/*
 * Receives what public/pulse.js counts. Only our own two addresses may send.
 * The visitor's internet address limits floods in memory and is never stored.
 */
const hits = new Map<string, number>();
let since = Date.now();
function busy(key: string) {
  if (Date.now() - since > 600_000) { hits.clear(); since = Date.now(); }
  const n = (hits.get(key) ?? 0) + 1, all = (hits.get("*") ?? 0) + 1;
  hits.set(key, n).set("*", all);
  return n > 300 || all > 20_000;
}
const PATH = /^\/[\w\-./:%]{0,119}$/;

export async function POST(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  const mine = origin.replace(/^https?:\/\//, "") === req.headers.get("host");
  if (!mine && origin !== SITE) return new Response(null, { status: 403 });
  const reply = (status: number) => new Response(null, { status, headers: mine ? {} : { "Access-Control-Allow-Origin": SITE, Vary: "Origin" } });
  const agent = req.headers.get("user-agent") ?? "";
  if (!agent || /bot|crawl|spider|headless|lighthouse|preview/i.test(agent)) return reply(204);
  if (busy(req.headers.get("x-real-ip") ?? "local")) return reply(429);
  const raw = await req.text();
  if (raw.length > 16_000) return reply(413);
  let d: Record<string, any>;
  try { d = JSON.parse(raw); } catch { return reply(400); }
  if (!d || typeof d !== "object") return reply(400);

  // The website never learns who someone is. In the private network, members'
  // visits belong to their account and staff are not counted at all.
  const s = mine ? await getSession() : null;
  if (s && s.user.role !== "member") return reply(204);
  const member = s?.mfa ? s.user.member_id : null;
  const app = mine ? "portal" : "site";
  const device = deviceOf(agent, Number(d.wide) || 0);

  if (d.feedback) {
    const f = d.feedback, score = Number(f.score);
    if (![1, 2, 3, 4, 5].includes(score) || !PATH.test(String(f.path))) return reply(400);
    run("INSERT INTO feedback(at,app,path,score,found,comment,device,member_id) VALUES(?,?,?,?,?,?,?,?)",
      now(), app, f.path, score, ["yes", "partly", "no"].includes(f.found) ? f.found : "", String(f.comment ?? "").trim().slice(0, 1000), device, member);
    return reply(204);
  }

  if (!/^[0-9a-f]{24}$/.test(String(d.visit)) || !Array.isArray(d.events)) return reply(400);
  const events = d.events.slice(0, 30).filter((e: any) => e && SEEN.has(e.kind) && PATH.test(String(e.path)));
  if (!events.length) return reply(204);
  tx(() => {
    const at = now();
    run("INSERT OR IGNORE INTO visits(id,app,at,last_at,source,country,device) VALUES(?,?,?,?,?,?,?)",
      d.visit, app, at, at, sourceOf(String(d.source ?? "")), countryOf(String(d.tz ?? "")), device);
    if (one<{ app: string }>("SELECT app FROM visits WHERE id=?", d.visit)!.app !== app) return;
    run("UPDATE visits SET last_at=?,member_id=coalesce(?,member_id) WHERE id=?", at, member, d.visit);
    for (const e of events)
      run("INSERT INTO events(visit,at,kind,path,label,value) VALUES(?,?,?,?,?,?)",
        d.visit, at, e.kind, e.path, scrub(String(e.label ?? "")), Math.min(Math.max(Math.round(Number(e.value)) || 0, 0), 3_600_000));
  });
  if (Math.random() < 0.01) {
    const old = new Date(Date.now() - KEEP_DAYS * 86_400_000).toISOString();
    run("DELETE FROM visits WHERE at<?", old); // their events go with them
    run("DELETE FROM feedback WHERE at<?", old);
  }
  return reply(204);
}
