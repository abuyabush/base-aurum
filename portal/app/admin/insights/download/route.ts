import { getSession } from "@/lib/auth";
import { APPS, before, findings, FOUND, pageName, PROBLEM, readPeriod, report, time, type App } from "@/lib/insights";
import { audit, when } from "@/lib/records";

/** Everything on the Insights page for one period, as a spreadsheet file. */
export async function GET(req: Request) {
  const s = await getSession();
  if (!s?.mfa || s.user.role !== "admin") return new Response("Not found", { status: 404 });
  const p = readPeriod(Object.fromEntries(new URL(req.url).searchParams));
  const rows: (string | number)[][] = [["Base Aurum visitor report"], ["From", p.from, "to", p.to]];
  const part = (title: string, head: string[], list: (string | number)[][]) => rows.push([], [title], head, ...(list.length ? list : [["Nothing in this period"]]));
  for (const app of Object.keys(APPS) as App[]) {
    const r = report(app, p.from, p.to), was = before(r), A = APPS[app];
    rows.push([], [A.toUpperCase()]);
    part(`${A}: summary`, ["", "This period", `The ${r.length} days before`], [
      ["Visits", r.visits, was.visits], ["Pages opened", r.views, was.views],
      ["Average time per visit", r.visits ? time(r.seconds / r.visits) : "", was.visits ? time(was.seconds / was.visits) : ""],
      [app === "site" ? "Enquiries sent" : "Applications sent", r.steps[3].n, was.steps[3].n],
      ["Satisfaction out of 5", r.score?.toFixed(1) ?? "", was.score?.toFixed(1) ?? ""], ["Ratings", r.ratings.length, was.ratings.length],
    ]);
    part(`${A}: what to look at first`, ["Finding", "Details"], findings(r, was).map((f) => [f.title, f.text]));
    part(`${A}: visits by ${r.step === 7 ? "week" : "day"}`, ["From", "To", "Visits"], r.days.map((d) => [d.from, d.to, d.n]));
    part(`${A}: pages`, ["Page", "Address", "Views", "Average seconds", "Seen of the page %", "Left from here", "Seconds to open"],
      r.pages.map((x) => [pageName(x.path), x.path, x.views, Math.round(x.seconds), x.depth ?? "", x.exits, x.load?.toFixed(1) ?? ""]));
    part(`${A}: where people go next`, ["From", "To", "Times"], r.moves.map((x) => [pageName(x.a), pageName(x.b), x.n]));
    part(`${A}: how far people get`, ["Step", "Visits"], r.steps.map((x) => [x.label, x.n]));
    part(`${A}: what people press`, ["Button or link", "Times"], [...r.clicks, ...r.contacts.map((c) => ({ label: `Contact by ${c.label}`, n: c.n }))].map((x) => [x.label, x.n]));
    part(`${A}: how they found us`, ["Source", "Visits"], r.sources.map((x) => [x.label, x.n]));
    part(`${A}: countries (from the device clock)`, ["Country", "Visits"], r.countries.map((x) => [x.label, x.n]));
    part(`${A}: devices`, ["Device", "Visits"], r.devices.map((x) => [x.label, x.n]));
    part(`${A}: problems`, ["Problem", "Page", "Details", "Times", "Visits affected"], r.problems.map((x) => [PROBLEM[x.kind], x.path, x.label, x.n, x.visits]));
    part(`${A}: ratings and comments`, ["When", "Rating", "Found it?", "Comment", "Page", "Device", "Member"], r.ratings.map((x) => [when(x.at), x.score, FOUND[x.found] ?? "", x.comment, x.path, x.device, x.member ?? ""]));
    if (app === "portal") part(`${A}: members`, ["Member", "Visits", "Pages", "Minutes", "Last visit", "Latest rating"], r.members.map((m) => [m.name, m.visits, m.pages, Math.round(m.seconds / 60), m.last ? when(m.last) : "", m.score ?? ""]));
  }
  // A leading quote stops a spreadsheet from running a cell as a formula.
  const cell = (v: string | number) => (typeof v === "number" ? String(v) : `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`);
  await audit(s.user, "Downloaded a visitor report", "", `${p.from} to ${p.to}`);
  return new Response("\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="base-aurum-visitors-${p.from}-to-${p.to}.csv"`, "Cache-Control": "private, no-store" },
  });
}
