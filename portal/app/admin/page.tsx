import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Expiry, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { DEAL_STATUS, KINDS, MEMBER_STATUS, TYPE_KEYS, TYPES } from "@/lib/model";
import { day } from "@/lib/records";
import type { Deal, Doc, Listing, Member } from "@/lib/types";

export const metadata: Metadata = { title: "Overview" };
const n = (sql: string) => one<{ n: number }>(sql)!.n;

export default async function Page() {
  const user = await requireStaff();
  const queue = all<Member>("SELECT * FROM members WHERE status IN('new','review') AND own=0 ORDER BY status='review' DESC,id DESC LIMIT 8");
  const listings = all<Listing & { member: string }>("SELECT l.*,m.name member FROM listings l JOIN members m ON m.id=l.member_id WHERE l.status='submitted' ORDER BY l.id DESC LIMIT 6");
  const interest = all<{ id: number; title: string; member: string; note: string }>(
    `SELECT l.id,l.title,m.name member,s.note FROM shares s JOIN listings l ON l.id=s.listing_id JOIN members m ON m.id=s.member_id
     WHERE s.status='interested' AND l.status='open' ORDER BY s.answered_at DESC LIMIT 6`);
  const talks = all<{ id: number; name: string; n: number; body: string }>(
    `SELECT m.id,m.name,count(*) n,max(x.id) last,x.body FROM messages x JOIN members m ON m.id=x.member_id
     WHERE x.staff=0 AND x.read_at IS NULL GROUP BY m.id ORDER BY last DESC LIMIT 5`);
  const deals = all<Deal>("SELECT * FROM deals WHERE status NOT IN('done','stopped') ORDER BY updated_at DESC LIMIT 6");
  const expiring = all<Doc & { member: string }>(
    "SELECT d.*,m.name member FROM documents d JOIN members m ON m.id=d.member_id WHERE d.expires IS NOT NULL AND d.expires<date('now','+45 days') AND d.status<>'rejected' ORDER BY d.expires LIMIT 6");
  const counts = all<{ type: string; n: number }>("SELECT type,count(*) n FROM members GROUP BY type");
  const tiles: [string, number, string][] = [
    ["/admin/members?status=review", n("SELECT count(*) n FROM members WHERE status='review'"), "Waiting for review"],
    ["/admin/members?status=approved", n("SELECT count(*) n FROM members WHERE status='approved'"), "Approved members"],
    ["/admin/listings", n("SELECT count(*) n FROM listings WHERE status='submitted'"), "New submissions"],
    ["/admin/deals", n("SELECT count(*) n FROM deals WHERE status NOT IN('done','stopped')"), "Open deals"],
  ];
  return (
    <Shell user={user}>
      <Head title={<>Good to see you, <em>{user.name.split(" ")[0]}</em></>} lead="What needs attention today.">
        <Link className="btn" href="/admin/members/new">
          Add a record
        </Link>
      </Head>
      <div className="tiles">
        {tiles.map(([href, count, label]) => (
          <Link className="tile" href={href} key={label}>
            <b>{count}</b>
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <Card title="Your lists">
        <div className="tabs" style={{ margin: 0 }}>
          {TYPE_KEYS.map((t) => (
            <Link key={t} href={`/admin/members?type=${t}`}>
              {TYPES[t].plural} · {counts.find((c) => c.type === t)?.n ?? 0}
            </Link>
          ))}
        </div>
      </Card>
      <div className="two">
        <div>
          <Card title="Applications">
            {queue.length ? (
              <ul className="line">
                {queue.map((m) => (
                  <li key={m.id}>
                    <span>
                      <Link href={`/admin/members/${m.id}`}>{m.name}</Link>
                      <small>
                        {TYPES[m.type].label}, {m.country || "country not given"}
                      </small>
                    </span>
                    <Badge s={m.status}>{MEMBER_STATUS[m.status]}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No applications waiting.</Empty>
            )}
          </Card>
          <Card title="Submissions to review">
            {listings.length ? (
              <ul className="line">
                {listings.map((l) => (
                  <li key={l.id}>
                    <span>
                      <Link href={`/admin/listings/${l.id}`}>{l.title}</Link>
                      <small>
                        {KINDS[l.kind].label} from {l.member}
                      </small>
                    </span>
                    <small>{day(l.created_at)}</small>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Nothing to review.</Empty>
            )}
          </Card>
        </div>
        <div>
          <Card title="New messages" side={<Link className="link" href="/admin/messages">All messages</Link>}>
            {talks.length ? (
              <ul className="line">
                {talks.map((t) => (
                  <li key={t.id}>
                    <span>
                      <Link href={`/admin/messages?with=${t.id}`}>{t.name}</Link>
                      <small>{t.body.length > 90 ? t.body.slice(0, 90) + "…" : t.body}</small>
                    </span>
                    <Badge s="wait">{t.n} new</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No new messages.</Empty>
            )}
          </Card>
          <Card title="Members who are interested">
            {interest.length ? (
              <ul className="line">
                {interest.map((i) => (
                  <li key={`${i.id}-${i.member}`}>
                    <span>
                      <Link href={`/admin/listings/${i.id}`}>{i.member}</Link>
                      <small>in “{i.title}”</small>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No new interest.</Empty>
            )}
          </Card>
          <Card title="Open deals">
            {deals.length ? (
              <ul className="line">
                {deals.map((d) => (
                  <li key={d.id}>
                    <span>
                      <Link href={`/admin/deals/${d.id}`}>{d.title}</Link>
                      <small>
                        {d.ref}, {DEAL_STATUS[d.status].toLowerCase()}
                      </small>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No open deals.</Empty>
            )}
          </Card>
          {expiring.length > 0 && (
            <Card title="Documents expiring">
              <ul className="line">
                {expiring.map((d) => (
                  <li key={d.id}>
                    <span>
                      <Link href={`/admin/members/${d.member_id}#documents`}>{d.member}</Link>
                      <small>{d.kind}</small>
                    </span>
                    <Expiry d={d} />
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </Shell>
  );
}
