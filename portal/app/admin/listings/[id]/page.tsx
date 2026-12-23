import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { reviewListing, shareListing } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Facts, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { KINDS, LISTING_STATUS, TYPE_KEYS, TYPES, type MemberType } from "@/lib/model";
import { audit, day, findMatches, getMember } from "@/lib/records";
import type { Listing } from "@/lib/types";

export const metadata: Metadata = { title: "Submission" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const l = one<Listing>("SELECT * FROM listings WHERE id=?", Number((await params).id) || 0);
  if (!l) notFound();
  await audit(user, "Viewed a submission", `listing:${l.id}`, l.title);
  const m = getMember(l.member_id)!;
  const k = KINDS[l.kind];
  const matches = findMatches(l);
  const shares = all<{ member_id: number; name: string; status: string; note: string; at: string }>(
    "SELECT s.*,m.name FROM shares s JOIN members m ON m.id=s.member_id WHERE listing_id=? ORDER BY s.status='interested' DESC,s.at DESC", l.id);
  // Everyone approved whose category suits this kind, for sharing by hand.
  const suits = TYPE_KEYS.filter((t) => k.matches.includes(TYPES[t].kind));
  const others = all<{ id: number; name: string; type: MemberType }>(
    `SELECT id,name,type FROM members WHERE status='approved' AND id<>? AND type IN(${suits.map(() => "?").join(",")})
     AND id NOT IN(SELECT member_id FROM shares WHERE listing_id=?) ORDER BY name`, m.id, ...suits, l.id);
  const id = <input type="hidden" name="id" value={l.id} />;
  return (
    <Shell user={user}>
      <Head back={["/admin/listings", "Submissions"]} title={l.title} lead={<>{k.label} from <Link href={`/admin/members/${m.id}`}>{m.name}</Link>, {day(l.created_at)}</>}>
        <Badge s={l.status}>{LISTING_STATUS[l.status]}</Badge>
      </Head>
      <div className="two">
        <div>
          <Card title="What they told us">
            <Facts fields={k.fields} values={JSON.parse(l.data)} />
          </Card>
          <Card title="Suggested matches">
            <p className="hint" style={{ marginBottom: 10 }}>
              Active submissions from approved members that fit this one. Suggestions only: you decide what to share.
            </p>
            {matches.length ? (
              <ul className="line">
                {matches.map((x) => (
                  <li key={x.id}>
                    <span>
                      <Link href={`/admin/listings/${x.id}`}>{x.title}</Link>
                      <small>
                        {x.member}
                        {x.why.length > 0 && ` · ${x.why.join(", ").toLowerCase()}`}
                      </small>
                    </span>
                    {x.shared ? (
                      <Badge s={x.shared}>{x.shared === "interested" ? "Interested" : x.shared === "declined" ? "Declined" : "Shared"}</Badge>
                    ) : (
                      l.status === "open" && (
                        <Form action={shareListing} submit="Share summary" className="inline" quiet>
                          {id}
                          <input type="hidden" name="member" value={x.member_id} />
                        </Form>
                      )
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No matches yet.</Empty>
            )}
          </Card>
        </div>
        <div>
          <Card title="Review">
            <Form action={reviewListing} submit="Save" className="form slim">
              {id}
              <div className="field">
                <label htmlFor="summary">Anonymous summary</label>
                <textarea id="summary" name="summary" rows={5} defaultValue={l.summary} maxLength={2000} />
                <p className="hint">This is all other members see. Leave out names, exact places, quantities and prices.</p>
              </div>
              <div className="field">
                <label htmlFor="status">Status</label>
                <select id="status" name="status" defaultValue={l.status}>
                  {Object.entries(LISTING_STATUS).map(([a, b]) => (
                    <option key={a} value={a}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>
            </Form>
          </Card>
          <Card title="Shared with">
            {shares.length ? (
              <ul className="line">
                {shares.map((s) => (
                  <li key={s.member_id}>
                    <div>
                      <Link href={`/admin/members/${s.member_id}`}>{s.name}</Link>
                      <small>{day(s.at)}</small>
                      {s.note && <p>“{s.note}”</p>}
                      {s.status === "interested" && (
                        <Link className="link" href={`/admin/deals/new?party=${l.member_id}&party=${s.member_id}`}>
                          Open a deal
                        </Link>
                      )}
                    </div>
                    <Badge s={s.status}>{s.status === "interested" ? "Interested" : s.status === "declined" ? "Declined" : "Waiting"}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>Not shared with anyone.</Empty>
            )}
            {l.status === "open" && others.length > 0 && (
              <Form action={shareListing} submit="Share" className="form slim act" quiet>
                {id}
                <div className="field">
                  <label htmlFor="member">Share with another member</label>
                  <select id="member" name="member" required defaultValue="">
                    <option value="">Choose…</option>
                    {others.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} ({TYPES[o.type].label})
                      </option>
                    ))}
                  </select>
                </div>
              </Form>
            )}
          </Card>
        </div>
      </div>
    </Shell>
  );
}
