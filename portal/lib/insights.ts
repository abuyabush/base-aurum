import "server-only";
import { all, one } from "./db";

export type App = "site" | "portal";
export const APPS: Record<App, string> = { site: "Website", portal: "Private network" };

/* ---------------- the period: whole days in Nairobi ---------------- */

const DAY = 86_400_000;
const dayOf = (t: number) => new Date(t + 3 * 3_600_000).toISOString().slice(0, 10);
const at0 = (d: string) => Date.parse(d + "T00:00:00+03:00");
export const addDays = (d: string, n: number) => dayOf(at0(d) + n * DAY);
export type Period = { key: string; from: string; to: string };
export const PRESETS: [string, string][] = [["7", "Last 7 days"], ["week", "Last week"], ["30", "Last 30 days"], ["month", "Last month"], ["90", "Last 90 days"]];

export function readPeriod(p: { period?: string; from?: string; to?: string }): Period {
  const today = dayOf(Date.now());
  const ok = (d?: string) => !!d && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(at0(d)) && dayOf(at0(d)) === d;
  if (ok(p.from) && ok(p.to)) {
    let [from, to] = [p.from!, p.to!].sort();
    if (to > today) to = today;
    if (from > to) from = to;
    if (at0(to) - at0(from) > 395 * DAY) from = addDays(to, -395);
    return { key: "", from, to };
  }
  if (p.period === "week") { // Monday to Sunday
    const monday = addDays(today, -((new Date(today + "T12:00Z").getUTCDay() + 6) % 7) - 7);
    return { key: "week", from: monday, to: addDays(monday, 6) };
  }
  if (p.period === "month") {
    const to = addDays(today.slice(0, 8) + "01", -1);
    return { key: "month", from: to.slice(0, 8) + "01", to };
  }
  const n = p.period === "7" || p.period === "90" ? p.period : "30";
  return { key: n, from: addDays(today, 1 - Number(n)), to: today };
}
const iso = (d: string) => new Date(at0(d)).toISOString();

/* ---------------- names people recognise ---------------- */

const NAMES: Record<string, string> = {
  "/": "Home", "/insights": "Our blogs", "/services/operations": "Gold Operations & Processing", "/services/trade": "International Gold Trade",
  "/services/network": "Mining & Site Network", "/services/investment": "Investment & Partnerships", "/services/supply-chain": "Supply Chain Services",
  "/login": "Sign in", "/mfa": "Second sign-in step", "/forgot": "Forgotten password", "/reset": "Choose a password", "/apply": "Apply to join",
  "/submissions": "Their submissions", "/submissions/new": "New submission", "/submissions/:id": "One submission", "/deals/:id": "One deal", "/operations/:id": "One processing job",
};
export function pageName(p: string) {
  if (NAMES[p]) return NAMES[p];
  const parts = p.split("/").filter(Boolean);
  const word = (s: string) => { s = s.replace(/-/g, " "); return s.charAt(0).toUpperCase() + s.slice(1); };
  return (parts[0] === "apply" ? "Apply: " : parts[0] === "insights" ? "Blog: " : "") + word(parts.at(-1) ?? "Home");
}

/* ---------------- the figures ---------------- */

type Count = { label: string; n: number };
export type PageRow = { path: string; views: number; seconds: number; depth: number | null; exits: number; load: number | null };
export type Problem = { kind: string; path: string; label: string; n: number; visits: number };
export type Rating = { at: string; path: string; score: number; found: string; comment: string; device: string; member: string | null; member_id: number | null };
export type Finding = { tone: "bad" | "wait" | "good"; title: string; text: string };

export function report(app: App, from: string, to: string) {
  const p = [app, iso(from), iso(addDays(to, 1))];
  const V = "FROM visits v WHERE v.app=? AND v.at>=? AND v.at<?";
  const E = "FROM events e JOIN visits v ON v.id=e.visit WHERE v.app=? AND v.at>=? AND v.at<?";
  const n = (sql: string) => one<{ n: number | null }>(sql, ...p)!.n ?? 0;
  const visits = n(`SELECT count(*) n ${V}`);
  const views = n(`SELECT count(*) n ${E} AND e.kind='view'`);
  const seconds = n(`SELECT sum(e.value) n ${E} AND e.kind='time'`);
  const by = (col: string) => all<Count>(`SELECT v.${col} label,count(*) n ${V} GROUP BY 1 ORDER BY 2 DESC,1 LIMIT 12`, ...p);

  // Days, or weeks when there are too many to read.
  const counts = new Map(all<{ d: string; n: number }>(`SELECT date(v.at,'+3 hours') d,count(*) n ${V} GROUP BY 1`, ...p).map((r) => [r.d, r.n]));
  const length = Math.round((at0(to) - at0(from)) / DAY) + 1;
  const step = length > 62 ? 7 : 1;
  const days: { from: string; to: string; n: number }[] = [];
  for (let i = 0; i < length; i += step) {
    const a = addDays(from, i), z = addDays(from, Math.min(i + step, length) - 1);
    let sum = 0;
    for (let k = i; k < Math.min(i + step, length); k++) sum += counts.get(addDays(from, k)) ?? 0;
    days.push({ from: a, to: z, n: sum });
  }

  const pages = new Map<string, PageRow>();
  for (const r of all<{ path: string; views: number }>(`SELECT e.path,count(*) views ${E} AND e.kind='view' GROUP BY 1 ORDER BY 2 DESC LIMIT 200`, ...p))
    pages.set(r.path, { ...r, seconds: 0, depth: null, exits: 0, load: null });
  for (const r of all<{ path: string; s: number; d: number }>(
    `SELECT path,sum(s) s,avg(d) d FROM (SELECT e.path,e.visit,sum(e.value) s,max(CAST(e.label AS INTEGER)) d ${E} AND e.kind='time' GROUP BY 1,2) GROUP BY 1`, ...p)) {
    const x = pages.get(r.path);
    if (x) { x.seconds = r.s / x.views; x.depth = Math.round(r.d); }
  }
  for (const r of all<{ path: string; n: number }>(`SELECT path,count(*) n FROM events WHERE id IN(SELECT max(e.id) ${E} AND e.kind='view' GROUP BY e.visit) GROUP BY 1`, ...p)) {
    const x = pages.get(r.path);
    if (x) x.exits = r.n;
  }
  const loads = new Map<string, number[]>();
  for (const r of all<{ path: string; value: number }>(`SELECT e.path,e.value ${E} AND e.kind='load' ORDER BY e.value`, ...p)) loads.set(r.path, [...(loads.get(r.path) ?? []), r.value]);
  for (const [path, l] of loads) { // three in four visitors waited no longer than this
    const x = pages.get(path);
    if (x && l.length >= 5) x.load = l[Math.ceil(l.length * 0.75) - 1] / 1000;
  }

  const moves = all<{ a: string; b: string; n: number }>(
    `SELECT a,b,count(*) n FROM (SELECT e.path a,lead(e.path) OVER(PARTITION BY e.visit ORDER BY e.id) b ${E} AND e.kind='view') WHERE b IS NOT NULL AND a<>b GROUP BY 1,2 ORDER BY 3 DESC,1 LIMIT 12`, ...p);
  const clicks = all<Count>(`SELECT e.label,count(*) n ${E} AND e.kind='click' AND e.label<>'' GROUP BY 1 ORDER BY 2 DESC,1 LIMIT 15`, ...p);
  const contacts = all<Count>(`SELECT e.label,count(DISTINCT e.visit) n ${E} AND e.kind='contact' GROUP BY 1 ORDER BY 2 DESC`, ...p);

  // How far each visit got. Reaching a later step counts for the earlier ones.
  const reach = app === "site"
    ? "CASE WHEN e.kind IN('form-sent','chat-sent') THEN 4 WHEN e.kind IN('form-start','chat-start') THEN 3 WHEN e.kind='chat-open' OR e.path='/contact' THEN 2 ELSE 1 END"
    : "CASE WHEN e.kind='form-sent' AND e.path LIKE '/apply/%' THEN 4 WHEN e.kind='form-start' AND e.path LIKE '/apply/%' THEN 3 WHEN e.path LIKE '/apply%' THEN 2 ELSE 1 END";
  const got = all<{ l: number; n: number }>(`SELECT l,count(*) n FROM (SELECT e.visit,max(${reach}) l ${E} GROUP BY 1) GROUP BY 1`, ...p);
  const labels = app === "site" ? ["Visited the website", "Opened the contact page or chat", "Started writing", "Sent an enquiry"] : ["Visited", "Opened an application page", "Started the application", "Sent the application"];
  const steps = labels.map((label, i) => ({ label, n: i ? got.filter((g) => g.l > i).reduce((a, g) => a + g.n, 0) : visits }));

  const problems = all<Problem>(
    `SELECT e.kind,e.path,e.label,count(*) n,count(DISTINCT e.visit) visits ${E} AND e.kind IN('error','missing','stuck','form-problem','form-failed','chat-failed') GROUP BY 1,2,3 ORDER BY 5 DESC,4 DESC LIMIT 40`, ...p);
  const trails = all<{ id: string; at: string; source: string; country: string; device: string; member: string | null; seconds: number; trail: string }>(
    `SELECT v.id,v.at,v.source,v.country,v.device,(SELECT name FROM members m WHERE m.id=v.member_id) member,
       (SELECT coalesce(sum(value),0) FROM events e WHERE e.visit=v.id AND e.kind='time') seconds,
       (SELECT group_concat(path,' ') FROM (SELECT iif(kind='missing','!','')||path path FROM events e WHERE e.visit=v.id AND e.kind IN('view','missing') ORDER BY id LIMIT 12)) trail
     ${V} ORDER BY v.at DESC LIMIT 15`, ...p);

  const ratings = all<Rating>(
    "SELECT v.at,v.path,v.score,v.found,v.comment,v.device,v.member_id,m.name member FROM feedback v LEFT JOIN members m ON m.id=v.member_id WHERE v.app=? AND v.at>=? AND v.at<? ORDER BY v.id DESC", ...p);
  const members = app === "portal"
    ? all<{ id: number; name: string; visits: number; pages: number; seconds: number; last: string | null; score: number | null }>(
      `SELECT m.id,m.name,count(v.id) visits,
         coalesce(sum((SELECT count(*) FROM events e WHERE e.visit=v.id AND e.kind='view')),0) pages,
         coalesce(sum((SELECT sum(value) FROM events e WHERE e.visit=v.id AND e.kind='time')),0) seconds,max(v.last_at) last,
         (SELECT score FROM feedback f WHERE f.member_id=m.id ORDER BY f.id DESC LIMIT 1) score
       FROM members m LEFT JOIN visits v ON v.member_id=m.id AND v.app=? AND v.at>=? AND v.at<?
       WHERE EXISTS(SELECT 1 FROM users u WHERE u.member_id=m.id AND u.disabled=0) GROUP BY m.id ORDER BY visits DESC,m.name COLLATE NOCASE`, ...p)
    : [];
  return {
    app, from, to, length, visits, views, seconds, steps, days, step, problems, moves, clicks, contacts, trails, ratings, members,
    pages: [...pages.values()], sources: by("source"), countries: by("country"), devices: by("device"),
    score: ratings.length ? ratings.reduce((a, r) => a + r.score, 0) / ratings.length : null,
  };
}
export type Report = ReturnType<typeof report>;

/** The same number of days just before, to compare with. */
export const before = (r: Report) => report(r.app, addDays(r.from, -r.length), addDays(r.from, -1));

export const PROBLEM: Record<string, string> = {
  error: "Something on the page broke", missing: "Page does not exist", stuck: "Pressed again and again, nothing seemed to happen",
  "form-problem": "Form not accepted", "form-failed": "Form could not be sent", "chat-failed": "Chat could not be sent",
};
export const FOUND: Record<string, string> = { yes: "Yes", partly: "Partly", no: "No" };
export const time = (s: number) => (s < 60 ? `${Math.round(s)} s` : `${Math.floor(s / 60)} min ${String(Math.round(s % 60) % 60).padStart(2, "0")} s`);
const pct = (a: number, b: number) => Math.round((a / b) * 100);

/**
 * What to look at first, in plain words. Simple rules over the figures on the
 * same page, each with a minimum so one unlucky visit is not called a problem.
 */
export function findings(r: Report, was: Report): Finding[] {
  const out: Finding[] = [];
  const add = (tone: Finding["tone"], title: string, text: string) => out.push({ tone, title, text });
  const people = (n: number) => `${n} ${n === 1 ? "visit" : "visits"}`;
  const [, , started, sent] = r.steps.map((s) => s.n);
  const goal = r.app === "site" ? "enquiry" : "application";

  const failed = r.problems.filter((x) => x.kind === "form-failed" || x.kind === "chat-failed");
  if (failed.length) add("bad", "Some messages could not be sent", `It happened in ${people(failed.reduce((a, x) => a + x.visits, 0))}. Send yourself a test from the website now, because clients may be getting lost.`);
  if (started >= 5 && sent / started < 0.5) add("bad", `Most people who start an ${goal} do not finish`, `${started} started and ${sent} sent it (${pct(sent, started)}%). Try asking fewer questions, and look at the form messages under Problems.`);
  for (const x of r.problems.filter((x) => x.kind === "error" && x.visits >= 3).slice(0, 2)) add("bad", `Something breaks on ${pageName(x.path)}`, `“${x.label}” in ${people(x.visits)}. Send this line to whoever looks after the app.`);
  for (const x of r.problems.filter((x) => x.kind === "form-problem" && x.visits >= 3).slice(0, 2)) if (x.path === "/login") add("wait", "Some people have trouble signing in", `“${x.label}” in ${people(x.visits)}. Offer them a new password link from their record.`); else add("wait", "A form keeps sending people back", `“${x.label}” was shown in ${people(x.visits)}. Make that question clearer, or make it optional.`);
  for (const x of r.problems.filter((x) => x.kind === "missing" && x.visits >= 2).slice(0, 2)) add("wait", "People are opening a page that does not exist", `${x.path}, in ${people(x.visits)}. Correct the link that leads there.`);
  for (const x of r.problems.filter((x) => x.kind === "stuck" && x.visits >= 3).slice(0, 2)) add("wait", `People get stuck on ${pageName(x.path)}`, `They press “${x.label}” several times in a row (${people(x.visits)}). It may be slow, or look like a button when it is not.`);
  const slow = r.pages.filter((x) => (x.load ?? 0) > 4).sort((a, b) => b.load! - a.load!)[0];
  if (slow) add("wait", `${pageName(slow.path)} opens slowly`, `One visitor in four waits longer than ${slow.load!.toFixed(1)} seconds. Smaller pictures and films would help.`);
  // Members come to do something and leave, so this only means something on the website.
  const dead = r.app === "site" && r.pages.filter((x) => x.views >= 20 && x.exits / x.views >= 0.6 && x.path !== "/contact").sort((a, b) => b.exits / b.views - a.exits / a.views)[0];
  if (dead) add("wait", `Many people leave from ${pageName(dead.path)}`, `${pct(dead.exits, dead.views)}% of its views were the end of the visit. Give it a clearer next step.`);
  const skim = r.pages.filter((x) => x.views >= 20 && x.depth !== null && x.depth < 45).sort((a, b) => a.depth! - b.depth!)[0];
  if (skim) add("wait", `Few people read to the end of ${pageName(skim.path)}`, `On average they see ${skim.depth}% of it. Put the most important part at the top.`);
  if (r.ratings.length >= 5) {
    if (r.score! < 3.5) add("bad", "People are not satisfied enough", `The average is ${r.score!.toFixed(1)} out of 5 from ${r.ratings.length} ratings. Read their comments below.`);
    else if (r.score! >= 4.2) add("good", "People are satisfied", `The average is ${r.score!.toFixed(1)} out of 5 from ${r.ratings.length} ratings.`);
    const asked = r.ratings.filter((x) => x.found), no = asked.filter((x) => x.found === "no").length;
    if (asked.length >= 5 && no / asked.length >= 0.3) add("wait", "People do not find what they came for", `${no} of ${asked.length} said no. Their comments show what was missing.`);
  }
  const away = r.members.filter((m) => !m.visits).length;
  if (away && r.members.length) add("wait", `${away} of ${r.members.length} members did not visit`, "A short message may bring them back. They are at the end of the members list below.");
  if (was.visits >= 20) {
    const change = pct(r.visits - was.visits, was.visits);
    if (change <= -30) add("wait", `Visits fell by ${-change}%`, `${r.visits}, down from ${was.visits} in the ${r.length} days before.`);
    if (change >= 30) add("good", `Visits grew by ${change}%`, `${r.visits}, up from ${was.visits} in the ${r.length} days before.`);
  }
  return out;
}
