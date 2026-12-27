import type { Metadata } from "next";
import Link from "next/link";
import { submitForReview } from "@/actions/member";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { memberPage } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { DEAL_STATUS, HOME, JOB_STAGES, KINDS, LISTING_STATUS, MEMBER_STATUS, TYPES } from "@/lib/model";
import { day, profileDone } from "@/lib/records";
import type { Deal, Job, Listing } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };
const n = (sql: string, ...p: number[]) => one<{ n: number }>(sql, ...p)!.n;

export default async function Page() {
  const { user, member: m, viewing } = await memberPage();
  const kind = KINDS[TYPES[m.type].kind];
  const home = HOME[m.type];
  const ready = profileDone(m);
  const docs = n("SELECT count(*) n FROM documents WHERE member_id=?", m.id);
  const approved = m.status === "approved";
  const listings = all<Listing>("SELECT * FROM listings WHERE member_id=? ORDER BY id DESC LIMIT 5", m.id);
  const deals = approved ? all<Deal>("SELECT d.* FROM deals d JOIN deal_members x ON x.deal_id=d.id WHERE x.member_id=? ORDER BY d.updated_at DESC LIMIT 5", m.id) : [];
  const jobs = approved ? all<Job>("SELECT * FROM jobs WHERE client_id=? OR site_id=? ORDER BY updated_at DESC LIMIT 5", m.id, m.id) : [];

  const tile = {
    submissions: { href: "/submissions", n: n("SELECT count(*) n FROM listings WHERE member_id=? AND status<>'closed'", m.id), label: kind.plural.replace(/^My /, "Active ") },
    opportunities: { href: "/opportunities", n: approved ? n("SELECT count(*) n FROM shares s JOIN listings l ON l.id=s.listing_id WHERE s.member_id=? AND s.status='shared' AND l.status='open'", m.id) : 0, label: "Opportunities to look at" },
    deals: { href: "/deals", n: approved ? n("SELECT count(*) n FROM deals d JOIN deal_members x ON x.deal_id=d.id WHERE x.member_id=? AND d.status NOT IN('done','stopped')", m.id) : 0, label: "Open deals" },
    jobs: { href: "/operations", n: approved ? n("SELECT count(*) n FROM jobs WHERE (client_id=? OR site_id=?) AND stage<>'closed'", m.id, m.id) : 0, label: "Active operations" },
    documents: { href: "/documents", n: docs, label: "Documents" },
  };

  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title={<>Welcome, <em>{(viewing ? m.contact || m.name : user.name).split(" ")[0]}</em></>} lead={home.intro}>
        <Badge s={m.status}>{MEMBER_STATUS[m.status]}</Badge>
      </Head>

      {m.status === "declined" && <p className="alert">We are not able to take your application further at the moment. You can send us a message if you have questions.</p>}
      {m.status === "suspended" && <p className="alert">Your membership is paused. Please send us a message.</p>}
      {(m.status === "new" || m.status === "review") && (
        <Card title="Your application">
          <ol className="steps">
            <li className="ok">
              <b>Application received</b>
              {day(m.created_at)}
            </li>
            <li className={ready ? "ok" : ""}>
              <b>Complete your profile</b>
              {ready ? "Done" : <Link href="/profile">Continue</Link>}
            </li>
            <li className={docs ? "ok" : ""}>
              <b>Add your documents</b>
              {docs ? `${docs} uploaded` : <Link href="/documents">Upload</Link>}
            </li>
            <li className={m.status === "review" ? "ok" : ""}>
              <b>Review by our team</b>
              {m.status === "review" ? `Sent ${day(m.submitted_at)}` : "Not sent yet"}
            </li>
          </ol>
          {m.status === "new" && ready && (
            <form action={submitForReview} style={{ marginTop: 22 }}>
              <button className="btn">Send for review</button>
            </form>
          )}
          <p className="hint" style={{ marginTop: 18 }}>
            The rest of your dashboard opens once your membership is approved.
          </p>
        </Card>
      )}

      {approved && (
        <div className="tiles">
          {home.tiles.map((t) => (
            <Link key={t} className="tile" href={tile[t].href}>
              <b>{tile[t].n}</b>
              <span>{tile[t].label}</span>
            </Link>
          ))}
        </div>
      )}

      <div className={approved ? "two" : ""}>
        <Card title={kind.plural} side={m.status !== "declined" && m.status !== "suspended" && <Link className="btn line" href="/submissions/new">{kind.add}</Link>}>
          {listings.length ? (
            <ul className="line">
              {listings.map((l) => (
                <li key={l.id}>
                  <span>
                    {l.title}
                    <small>{day(l.created_at)}</small>
                  </span>
                  <Badge s={l.status}>{LISTING_STATUS[l.status]}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <Empty>{kind.empty}</Empty>
          )}
        </Card>
        {approved && (
          <Card title="Latest activity">
            {deals.length + jobs.length ? (
              <ul className="line">
                {deals.map((d) => (
                  <li key={d.ref}>
                    <span>
                      <Link href={`/deals/${d.id}`}>{d.title}</Link>
                      <small>{DEAL_STATUS[d.status]}</small>
                    </span>
                  </li>
                ))}
                {jobs.map((j) => (
                  <li key={j.ref}>
                    <span>
                      <Link href={`/operations/${j.id}`}>{j.title}</Link>
                      <small>{JOB_STAGES[j.stage]}</small>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Deals and operations you are part of will appear here.</Empty>
            )}
          </Card>
        )}
      </div>
    </Shell>
  );
}
