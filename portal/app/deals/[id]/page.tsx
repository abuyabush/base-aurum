import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setConsent } from "@/actions/member";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { memberPage } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { DEAL_STATUS, TYPES, type MemberType } from "@/lib/model";
import { day, memberDeal } from "@/lib/records";
import type { Doc } from "@/lib/types";

export const metadata: Metadata = { title: "Deal" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { user, member: m, viewing } = await memberPage(true);
  const d = memberDeal(Number((await params).id) || 0, m.id);
  if (!d) notFound();
  const contact = one<{ name: string }>("SELECT name FROM users WHERE id=?", d.owner_id);
  // The database only gives up a name when that member has agreed.
  const parties = all<{ label: string; type: MemberType; name: string | null; me: number }>(
    `SELECT x.label,p.type,CASE WHEN x.consent=1 OR p.id=? THEN p.name END name,p.id=? me
     FROM deal_members x JOIN members p ON p.id=x.member_id WHERE x.deal_id=? ORDER BY x.label`, m.id, m.id, d.id);
  const steps = all<{ id: number; title: string; due: string | null; done_at: string | null }>(
    "SELECT * FROM milestones WHERE deal_id=? AND shared=1 ORDER BY id", d.id);
  const notes = all<{ id: number; body: string; at: string }>("SELECT id,body,at FROM notes WHERE deal_id=? AND shared=1 ORDER BY id DESC", d.id);
  const docs = all<Doc>("SELECT * FROM documents WHERE deal_id=? AND shared=1 ORDER BY id DESC", d.id);
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head back={["/deals", "Deals"]} title={d.title} lead={`${d.ref}. Your Base Aurum contact: ${contact?.name ?? "our team"}.`}>
        <Badge s={d.status}>{DEAL_STATUS[d.status]}</Badge>
      </Head>
      <div className="two">
        <div>
          <Card title="Steps">
            {steps.length ? (
              <ul className="line">
                {steps.map((s) => (
                  <li key={s.id}>
                    <span>
                      {s.title}
                      {s.due && !s.done_at && <small>Planned for {day(s.due)}</small>}
                    </span>
                    <Badge s={s.done_at ? "done" : "wait"}>{s.done_at ? `Done ${day(s.done_at)}` : "To do"}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Steps will appear here.</Empty>
            )}
          </Card>
          <Card title="Updates">
            {notes.length ? (
              <ul className="line">
                {notes.map((x) => (
                  <li key={x.id}>
                    <div>
                      <p>{x.body}</p>
                      <small>{day(x.at)}</small>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No updates yet.</Empty>
            )}
          </Card>
        </div>
        <div>
          <Card title="Who is involved">
            <ul className="line">
              {parties.map((p) => (
                <li key={p.label}>
                  <span>
                    {p.me ? "You" : (p.name ?? p.label)}
                    <small>{TYPES[p.type].label}</small>
                  </span>
                </li>
              ))}
            </ul>
            <form action={setConsent} style={{ marginTop: 14 }}>
              <input type="hidden" name="id" value={d.id} />
              <input type="hidden" name="consent" value={d.consent ? "0" : "1"} />
              <p className="hint" style={{ marginBottom: 10 }}>
                {d.consent ? "The others in this deal can see your organisation's name." : `The others see you only as “${d.label}”.`}
              </p>
              <button className="btn line">{d.consent ? "Stop sharing my name" : "Share my name with them"}</button>
            </form>
          </Card>
          <Card title="Documents">
            {docs.length ? (
              <ul className="line">
                {docs.map((x) => (
                  <li key={x.id}>
                    <span>
                      <a href={`/files/${x.id}`}>{x.name}</a>
                      <small>
                        {x.kind}, {day(x.at)}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Nothing shared yet.</Empty>
            )}
          </Card>
        </div>
      </div>
    </Shell>
  );
}
