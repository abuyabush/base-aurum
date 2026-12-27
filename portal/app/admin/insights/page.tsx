import type { Metadata } from "next";
import Link from "next/link";
import PrintButton from "@/components/PrintButton";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { APPS, before, findings, FOUND, pageName, PRESETS, PROBLEM, readPeriod, report, time, type App } from "@/lib/insights";
import { SITE } from "@/lib/model";
import { day, when } from "@/lib/records";

export const metadata: Metadata = { title: "Insights" };

const noon = (d: string) => d + "T12:00:00Z";
const short = (d: string) => day(noon(d)).replace(/ \d{4}$/, "");

/** One measure, so one colour; the number is always written beside the bar. */
function Bars({ rows, of }: { rows: { label: string; n: number }[]; of?: number }) {
  if (!rows.length) return <Empty>Nothing in this period.</Empty>;
  const top = Math.max(...rows.map((r) => r.n), 1);
  return (
    <ul className="bars">
      {rows.map((r) => (
        <li key={r.label}>
          <span>{r.label}</span>
          <b>
            {r.n}
            {!!of && <small> {Math.round((r.n / of) * 100)}%</small>}
          </b>
          {r.n > 0 && <i style={{ width: `${(r.n / top) * 100}%` }} />}
        </li>
      ))}
    </ul>
  );
}

/** A percentage only when the earlier days had enough visits to mean something. */
function Change({ now, was, days, enough }: { now: number; was: number; days: number; enough: boolean }) {
  if (!enough) return <small>Too few visits before to compare</small>;
  if (!was) return <small>None in the {days} days before</small>;
  const c = Math.round(((now - was) / was) * 100);
  return <small>{c === 0 ? "Same as" : `${Math.abs(c)}% ${c > 0 ? "more" : "less"} than`} the {days} days before</small>;
}

export default async function Page({ searchParams }: { searchParams: Promise<{ app?: string; period?: string; from?: string; to?: string }> }) {
  const user = await requireAdmin();
  const q = await searchParams;
  const app: App = q.app === "portal" ? "portal" : "site";
  const p = readPeriod(q);
  const r = report(app, p.from, p.to), was = before(r);
  const found = findings(r, was);
  const dates: Record<string, string> = p.key ? { period: p.key } : { from: p.from, to: p.to };
  const link = (x: Record<string, string>) => "/admin/insights?" + new URLSearchParams({ app, ...x });
  const file = "/admin/insights/download?" + new URLSearchParams({ from: p.from, to: p.to });
  const top = Math.max(...r.days.map((d) => d.n), 1);
  const best = r.days.findIndex((d) => d.n === top);
  const each = r.visits ? r.seconds / r.visits : 0, eachWas = was.visits ? was.seconds / was.visits : 0;
  const sent = r.steps[3].n, enough = was.visits >= 20;

  return (
    <Shell user={user}>
      <Head title="Insights" lead="What people do when they come, what goes wrong for them, and how satisfied they are.">
        <PrintButton />
        <a className="btn" href={file} download>
          Download for Excel
        </a>
      </Head>

      <div className="tabs no-print">
        {(Object.keys(APPS) as App[]).map((a) => (
          <Link key={a} href={link({ ...dates, app: a })} aria-current={a === app ? "page" : undefined}>
            {APPS[a]}
          </Link>
        ))}
      </div>
      <div className="period no-print">
        <div className="tabs">
          {PRESETS.map(([k, l]) => (
            <Link key={k} href={link({ period: k })} aria-current={k === p.key ? "page" : undefined}>
              {l}
            </Link>
          ))}
        </div>
        <form className="filters" key={p.from + p.to}>
          <input type="hidden" name="app" value={app} />
          <input type="date" name="from" defaultValue={p.from} aria-label="From" required />
          <span>to</span>
          <input type="date" name="to" defaultValue={p.to} aria-label="To" required />
          <button className="btn line">Show</button>
        </form>
      </div>
      <p className="muted" style={{ marginBottom: 16 }}>
        <b>{APPS[app]}</b>, {day(noon(p.from))} to {day(noon(p.to))}
      </p>

      <div className="tiles">
        <div className="tile">
          <b>{r.visits}</b>
          <span>Visits</span>
          <Change now={r.visits} was={was.visits} days={r.length} enough={enough} />
        </div>
        <div className="tile">
          <b className={each ? "small" : ""}>{each ? time(each) : "—"}</b>
          <span>Average time per visit</span>
          <Change now={each} was={eachWas} days={r.length} enough={enough} />
        </div>
        <div className="tile">
          <b>{sent}</b>
          <span>{app === "site" ? "Enquiries sent" : "Applications sent"}</span>
          <Change now={sent} was={was.steps[3].n} days={r.length} enough={enough} />
        </div>
        <div className="tile">
          <b>{r.score ? r.score.toFixed(1) : "—"}</b>
          <span>Satisfaction out of 5</span>
          <small>{r.ratings.length ? `From ${r.ratings.length} ${r.ratings.length === 1 ? "rating" : "ratings"}` : "No ratings yet"}</small>
        </div>
      </div>

      <Card title="What to look at first">
        {found.length ? (
          <ul className="line">
            {found.map((f) => (
              <li key={f.title}>
                <span>
                  <b>{f.title}</b>
                  <small>{f.text}</small>
                </span>
                <Badge s={f.tone === "bad" ? "failed" : f.tone === "good" ? "done" : "wait"}>{f.tone === "bad" ? "Fix now" : f.tone === "good" ? "Good" : "Improve"}</Badge>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>{r.visits ? "Nothing stands out in this period." : "No visits in this period."}</Empty>
        )}
        {r.visits > 0 && r.visits < 30 && <p className="hint">There were only {r.visits} visits, so treat all of this as an early sign.</p>}
      </Card>

      <Card title={r.step === 7 ? "Visits each week" : "Visits each day"}>
        {r.visits ? (
          <figure className="cols" aria-label={`Visits: ${r.visits} in total, at most ${top} in one ${r.step === 7 ? "week" : "day"}`}>
            <div>
              {r.days.map((d, i) => (
                <span key={d.from} tabIndex={0} className={i === best ? "best" : ""} data-tip={`${r.step === 7 ? `${short(d.from)} to ${short(d.to)}` : short(d.from)}: ${d.n} ${d.n === 1 ? "visit" : "visits"}`}>
                  <i style={{ height: `${(d.n / top) * 100}%` }}>{i === best && <b>{d.n}</b>}</i>
                </span>
              ))}
            </div>
            <figcaption>
              <span>{short(p.from)}</span>
              {r.days.length > 6 && <span>{short(r.days[Math.floor(r.days.length / 2)].from)}</span>}
              <span>{short(p.to)}</span>
            </figcaption>
          </figure>
        ) : (
          <Empty>No visits in this period.</Empty>
        )}
      </Card>

      <div className="two even">
        <Card title={app === "site" ? "How far people get" : "New applications"}>
          <Bars rows={r.steps} of={r.visits} />
          {!!r.contacts.length && <p className="hint">Also pressed: {r.contacts.map((c) => `${c.label} (${c.n})`).join(", ")}.</p>}
        </Card>
        <Card title="Where people go next">
          {r.moves.length ? (
            <ul className="line">
              {r.moves.slice(0, 7).map((m) => (
                <li key={m.a + m.b}>
                  <span>
                    {pageName(m.a)} <span className="muted">→</span> {pageName(m.b)}
                  </span>
                  <b>{m.n}</b>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>Nobody has opened a second page yet.</Empty>
          )}
        </Card>
      </div>

      <Card title="Pages">
        {r.pages.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Page</th>
                  <th>Views</th>
                  <th>Average time</th>
                  <th>How much they see</th>
                  <th>Left from here</th>
                  <th>Opens in</th>
                </tr>
              </thead>
              <tbody>
                {r.pages.slice(0, 25).map((x) => (
                  <tr key={x.path}>
                    <td>
                      {pageName(x.path)}
                      <small>{x.path}</small>
                    </td>
                    <td data-l="Views">{x.views}</td>
                    <td data-l="Average time">{x.seconds ? time(x.seconds) : "—"}</td>
                    <td data-l="How much they see">{x.depth === null ? "—" : `${x.depth}%`}</td>
                    <td data-l="Left from here">{Math.round((x.exits / x.views) * 100)}%</td>
                    <td data-l="Opens in">{x.load ? `${x.load.toFixed(1)} s` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No pages opened in this period.</Empty>
        )}
      </Card>

      <Card title="Problems people met">
        {r.problems.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>What happened</th>
                  <th>Where</th>
                  <th>Visits affected</th>
                </tr>
              </thead>
              <tbody>
                {r.problems.slice(0, 15).map((x) => (
                  <tr key={x.kind + x.path + x.label}>
                    <td>
                      {PROBLEM[x.kind]}
                      {x.label && <small>{x.label}</small>}
                    </td>
                    <td>
                      {x.kind === "missing" ? x.path : pageName(x.path)}
                      {x.kind !== "missing" && <small>{x.path}</small>}
                    </td>
                    <td data-l="Visits affected">{x.visits}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No problems were noticed in this period.</Empty>
        )}
      </Card>

      <div className="two even">
        <Card title="Satisfaction">
          {r.ratings.length ? (
            <>
              <Bars rows={[5, 4, 3, 2, 1].map((s) => ({ label: s === 5 ? "5, excellent" : s === 1 ? "1, poor" : String(s), n: r.ratings.filter((x) => x.score === s).length }))} of={r.ratings.length} />
              <h3 style={{ margin: "22px 0 10px" }}>Did they find what they came for?</h3>
              <Bars rows={Object.entries(FOUND).map(([k, label]) => ({ label, n: r.ratings.filter((x) => x.found === k).length }))} />
            </>
          ) : (
            <Empty>No ratings yet. People can rate from the “Give feedback” button on every page.</Empty>
          )}
        </Card>
        <Card title="What they said">
          {r.ratings.some((x) => x.comment) ? (
            <ul className="line">
              {r.ratings.filter((x) => x.comment).slice(0, 12).map((x, i) => (
                <li key={i}>
                  <span>
                    <p>{x.comment}</p>
                    <small>
                      {x.member ? <Link href={`/admin/members/${x.member_id}`}>{x.member}</Link> : "Anonymous"}, {pageName(x.path)}, {when(x.at)}
                    </small>
                  </span>
                  <Badge s={x.score >= 4 ? "done" : x.score <= 2 ? "failed" : "wait"}>{x.score} of 5</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>No comments in this period.</Empty>
          )}
        </Card>
      </div>

      <div className="two even">
        <Card title={app === "site" ? "How they found us" : "Where they came from"}>
          <Bars rows={r.sources.slice(0, 8)} of={r.visits} />
        </Card>
        <Card title="What people press">
          <Bars rows={r.clicks.slice(0, 8)} />
        </Card>
        <Card title="Countries">
          <Bars rows={r.countries.slice(0, 8)} of={r.visits} />
          <p className="hint">A good guess, from the clock on their device.</p>
        </Card>
        <Card title="Devices">
          <Bars rows={r.devices} of={r.visits} />
        </Card>
      </div>

      {app === "portal" && (
        <Card title="Members">
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Member</th>
                  <th>Visits</th>
                  <th>Pages</th>
                  <th>Time</th>
                  <th>Last visit</th>
                  <th>Latest rating</th>
                </tr>
              </thead>
              <tbody>
                {r.members.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <Link href={`/admin/members/${m.id}`}>{m.name}</Link>
                    </td>
                    <td data-l="Visits">{m.visits}</td>
                    <td data-l="Pages">{m.pages}</td>
                    <td data-l="Time">{m.seconds ? time(m.seconds) : "—"}</td>
                    <td data-l="Last visit">{m.last ? when(m.last) : "Not in this period"}</td>
                    <td data-l="Latest rating">{m.score ? `${m.score} of 5` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      <Card title="Latest visits">
        {r.trails.length ? (
          <ul className="line">
            {r.trails.map((t) => (
              <li key={t.id}>
                <span>
                  {(t.trail ?? "").split(" ").filter(Boolean).map((x) => (x[0] === "!" ? `a missing page (${x.slice(1)})` : pageName(x))).join(" → ") || "Left before a page opened"}
                  <small>
                    {[t.member, t.country, t.device, t.source].filter(Boolean).join(", ")}
                  </small>
                </span>
                <small className="end">
                  {when(t.at)}
                  <br />
                  {time(t.seconds)}
                </small>
              </li>
            ))}
          </ul>
        ) : (
          <Empty>No visits in this period.</Empty>
        )}
      </Card>

      <p className="hint no-print">
        Staff are not counted in the private network. To leave your own visits to the website out,{" "}
        <a href={`${SITE}/?count=off`} target="_blank" rel="noopener">
          open it once with this link
        </a>{" "}
        on each device you use. No cookies or internet addresses are kept, so one person who comes twice counts as two visits. Visits and ratings are deleted after 13 months.
      </p>
    </Shell>
  );
}
