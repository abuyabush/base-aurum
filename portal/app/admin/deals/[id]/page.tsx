import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addMilestone, addNote, addParty, changeMilestone, updateDeal, uploadStaffDocument } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head, Input, UploadFields } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all, one } from "@/lib/db";
import { DEAL_DOCS, DEAL_STATUS, TYPES, type MemberType } from "@/lib/model";
import { audit, day, when } from "@/lib/records";
import type { Deal, Doc, Note } from "@/lib/types";

export const metadata: Metadata = { title: "Deal" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const d = one<Deal>("SELECT * FROM deals WHERE id=?", Number((await params).id) || 0);
  if (!d) notFound();
  await audit(user, "Viewed a deal", `deal:${d.id}`, d.ref);
  const parties = all<{ id: number; name: string; type: MemberType; label: string; consent: number }>(
    "SELECT m.id,m.name,m.type,x.label,x.consent FROM deal_members x JOIN members m ON m.id=x.member_id WHERE x.deal_id=? ORDER BY x.label", d.id);
  const steps = all<{ id: number; title: string; due: string | null; done_at: string | null; shared: number }>("SELECT * FROM milestones WHERE deal_id=? ORDER BY id", d.id);
  const notes = all<Note>("SELECT n.*,u.name who FROM notes n LEFT JOIN users u ON u.id=n.by_id WHERE n.deal_id=? ORDER BY n.id DESC", d.id);
  const docs = all<Doc>("SELECT * FROM documents WHERE deal_id=? ORDER BY id DESC", d.id);
  const staff = all<{ id: number; name: string }>("SELECT id,name FROM users WHERE role<>'member' AND disabled=0 ORDER BY name");
  const others = all<{ id: number; name: string }>("SELECT id,name FROM members WHERE status='approved' AND id NOT IN(SELECT member_id FROM deal_members WHERE deal_id=?) ORDER BY name", d.id);
  const id = <input type="hidden" name="id" value={d.id} />;
  const deal = <input type="hidden" name="deal" value={d.id} />;
  return (
    <Shell user={user}>
      <Head back={["/admin/deals", "Deals"]} title={d.title} lead={`${d.ref}, opened ${day(d.created_at)}`}>
        <Badge s={d.status}>{DEAL_STATUS[d.status]}</Badge>
      </Head>
      <div className="two">
        <div>
          <Card title="Steps">
            <ul className="line">
              {steps.map((s) => (
                <li key={s.id}>
                  <span className={s.done_at ? "done-step" : ""}>
                    {s.title}
                    <small>
                      {s.done_at ? `Done ${day(s.done_at)}` : s.due ? `Planned for ${day(s.due)}` : "No date set"}
                      {!s.shared && " · staff only"}
                    </small>
                  </span>
                  <form action={changeMilestone} className="row-act">
                    <input type="hidden" name="id" value={s.id} />
                    <button className="link" name="do" value="toggle">
                      {s.done_at ? "Reopen" : "Mark done"}
                    </button>
                    {!s.done_at && (
                      <button className="link" name="do" value="remove">
                        Remove
                      </button>
                    )}
                  </form>
                </li>
              ))}
            </ul>
            <details className="more">
              <summary className="link">Add a step</summary>
              <Form action={addMilestone} submit="Add step" clear>
                {id}
                <Input name="title" label="Step" required max={160} />
                <Input name="due" label="Planned date" type="date" />
                <label className="tick wide">
                  <input type="checkbox" name="private" value="1" /> Staff only
                </label>
              </Form>
            </details>
          </Card>
          <Card title="Updates and notes">
            <Form action={addNote} submit="Add" className="form slim" clear quiet>
              {deal}
              <Input name="body" label="New entry" long required max={4000} />
              <label className="tick">
                <input type="checkbox" name="shared" value="1" /> Share with everyone in this deal. Leave out names they have not agreed to share.
              </label>
            </Form>
            <ul className="line" style={{ marginTop: 14 }}>
              {notes.map((x) => (
                <li key={x.id}>
                  <div>
                    <p>{x.body}</p>
                    <small>
                      {x.who}, {when(x.at)}
                    </small>
                  </div>
                  <Badge s={x.shared ? "good" : "na"}>{x.shared ? "Shared" : "Staff only"}</Badge>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div>
          <Card title="Stage">
            <Form action={updateDeal} submit="Save" className="form slim" quiet>
              {id}
              <Input name="status" label="Stage" options={Object.entries(DEAL_STATUS)} value={d.status} required />
              <Input name="owner" label="Base Aurum contact" options={staff.map((s) => [String(s.id), s.name] as [string, string])} value={String(d.owner_id ?? "")} required />
            </Form>
          </Card>
          <Card title="Who is involved">
            <ul className="line">
              {parties.map((p) => (
                <li key={p.id}>
                  <span>
                    <Link href={`/admin/members/${p.id}`}>{p.name}</Link>
                    <small>
                      {p.label}, {TYPES[p.type].label.toLowerCase()}
                    </small>
                  </span>
                  <Badge s={p.consent ? "good" : "na"}>{p.consent ? "Name shared" : "Name private"}</Badge>
                </li>
              ))}
            </ul>
            <p className="hint">Only the member can agree to share their name.</p>
            {others.length > 0 && (
              <Form action={addParty} submit="Add" className="form slim act" quiet>
                {id}
                <Input name="member" label="Add a party" options={others.map((o) => [String(o.id), o.name] as [string, string])} required />
              </Form>
            )}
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
                    <Badge s={x.shared ? "good" : "na"}>{x.shared ? "Shared" : "Staff only"}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>No documents yet.</Empty>
            )}
            <details className="more">
              <summary className="link">Upload a document</summary>
              <Form action={uploadStaffDocument} submit="Upload" className="form slim" clear>
                {deal}
                <UploadFields kinds={DEAL_DOCS} deal />
              </Form>
            </details>
          </Card>
        </div>
      </div>
      <p>
        <Link className="link" href={`/admin/activity?target=deal:${d.id}`}>
          See everything that happened with this deal
        </Link>
      </p>
    </Shell>
  );
}
