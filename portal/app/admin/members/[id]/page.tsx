import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addListingFor, addNote, editMember, emailMember, inviteMember, manageUser, openAccount, replyToMember, reviewDocument, setCheck, setMemberStatus, uploadStaffDocument } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, DOC_STATUS, Empty, Expiry, Facts, Fields, Head, Input, UploadFields } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all, now, run } from "@/lib/db";
import { CHECK_STATUS, DEAL_STATUS, KINDS, LISTING_STATUS, MEMBER_STATUS, TYPES } from "@/lib/model";
import { audit, checksDone, day, getChecks, getMember, memberUsers, when } from "@/lib/records";
import { mailReady } from "@/lib/mail";
import type { Deal, Doc, Listing, Message, Note, User } from "@/lib/types";

export const metadata: Metadata = { title: "Member" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const m = getMember(Number((await params).id) || 0);
  if (!m) notFound();
  await audit(user, "Viewed a record", `member:${m.id}`, m.name);
  const t = TYPES[m.type];
  const kind = KINDS[t.kind];
  const values = JSON.parse(m.profile);
  const checks = getChecks(m);
  const left = checks.filter((c) => c.status === "open" || c.status === "failed").length;
  const logins = all<User>("SELECT * FROM users WHERE member_id=? ORDER BY id", m.id);
  const canRead = memberUsers(m.id).length > 0;
  const docs = all<Doc>("SELECT * FROM documents WHERE member_id=? ORDER BY id DESC", m.id);
  const listings = all<Listing>("SELECT * FROM listings WHERE member_id=? ORDER BY id DESC", m.id);
  const deals = all<Deal>("SELECT d.* FROM deals d JOIN deal_members x ON x.deal_id=d.id WHERE x.member_id=? ORDER BY d.id DESC", m.id);
  const notes = all<Note>("SELECT n.*,u.name who FROM notes n LEFT JOIN users u ON u.id=n.by_id WHERE n.member_id=? ORDER BY n.id DESC", m.id);
  const messages = all<Message>("SELECT x.*,u.name who FROM messages x LEFT JOIN users u ON u.id=x.by_id WHERE x.member_id=? ORDER BY x.id", m.id);
  run("UPDATE messages SET read_at=? WHERE member_id=? AND staff=0 AND read_at IS NULL", now(), m.id);
  const id = <input type="hidden" name="id" value={m.id} />;
  const member = <input type="hidden" name="member" value={m.id} />;

  // Only the moves that make sense from here.
  const moves: [string, string, boolean][] = [
    ...(m.status === "new" ? [["review", "Start review", false] as [string, string, boolean]] : []),
    ...(m.status !== "approved" ? [["approved", m.status === "suspended" ? "Restore membership" : "Approve", false] as [string, string, boolean]] : []),
    ...(m.status === "approved" ? [["suspended", "Suspend", true] as [string, string, boolean]] : []),
    ...(m.status === "new" || m.status === "review" ? [["declined", "Decline", true] as [string, string, boolean]] : []),
  ];

  return (
    <Shell user={user}>
      <Head back={[`/admin/members?type=${m.type}`, t.plural]} title={m.name} lead={`${t.label}${m.country ? `, ${m.country}` : ""}. ${m.source === "staff" ? "Added by staff" : "Applied"} ${day(m.created_at)}.`}>
        <Badge s={m.status}>{MEMBER_STATUS[m.status]}</Badge>
        <form action={openAccount}>
          {id}
          <button className="btn">Open their account</button>
        </form>
      </Head>
      <div className="two">
        <div>
          <Card title="Details">
            <dl className="facts">
              <div>
                <dt>Contact</dt>
                <dd>{[m.contact, m.email, m.phone].filter(Boolean).join("\n") || <span className="none">Not given</span>}</dd>
              </div>
              <div>
                <dt>About</dt>
                <dd>{m.about || <span className="none">Not given</span>}</dd>
              </div>
            </dl>
            <Facts fields={t.profile} values={values} />
            <details className="more">
              <summary className="link">Edit details</summary>
              <Form action={editMember} submit="Save details">
                {id}
                <Input name="name" label="Organisation or person" value={m.name} required />
                <Input name="contact" label="Contact name" value={m.contact} />
                <Input name="email" label="Email address" type="email" value={m.email} />
                <Input name="phone" label="Telephone or WhatsApp" type="tel" value={m.phone} max={60} />
                <Input name="country" label="Country" value={m.country} max={80} />
                <Input name="about" label="About" value={m.about} long max={2000} />
                <Fields fields={t.profile} values={values} relaxed />
              </Form>
            </details>
          </Card>

          <Card title={kind.label + "s"}>
            {listings.length ? (
              <ul className="line">
                {listings.map((l) => (
                  <li key={l.id}>
                    <span>
                      <Link href={`/admin/listings/${l.id}`}>{l.title}</Link>
                      <small>{day(l.created_at)}</small>
                    </span>
                    <Badge s={l.status}>{LISTING_STATUS[l.status]}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <Empty>None yet.</Empty>
            )}
            <details className="more">
              <summary className="link">Add one for them</summary>
              <Form action={addListingFor} submit="Add">
                {member}
                <Input name="title" label="Short title" required max={120} />
                <Fields fields={kind.fields} />
              </Form>
            </details>
          </Card>

          <Card title="Documents" id="documents">
            {docs.length ? (
              <div className="table">
                <table>
                  <thead>
                    <tr>
                      <th>Document</th>
                      <th>Expiry</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {docs.map((d) => (
                      <tr key={d.id}>
                        <td>
                          <a href={`/files/${d.id}`}>{d.kind}</a>
                          <small>
                            {d.name}, {day(d.at)}
                          </small>
                        </td>
                        <td>
                          <Expiry d={d} />
                        </td>
                        <td>
                          <Badge s={d.status}>{DOC_STATUS[d.status]}</Badge>
                          {d.status === "received" && (
                            <form action={reviewDocument} className="row-act">
                              <input type="hidden" name="id" value={d.id} />
                              <button className="link" name="to" value="accepted">
                                Accept
                              </button>
                              <button className="link" name="to" value="rejected">
                                Ask for another
                              </button>
                            </form>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Empty>No documents yet.</Empty>
            )}
            <details className="more">
              <summary className="link">Upload a document</summary>
              <Form action={uploadStaffDocument} submit="Upload" clear>
                {member}
                <UploadFields kinds={t.documents} />
              </Form>
            </details>
          </Card>

          <Card title="Messages" id="messages">
            {messages.length > 0 && (
              <div className="chat">
                {messages.map((x) => (
                  <p key={x.id} className={x.staff ? "me" : ""}>
                    {x.body}
                    <small>
                      {x.who ?? (x.staff ? "Base Aurum" : m.contact || m.name)} · {when(x.at)}
                    </small>
                  </p>
                ))}
              </div>
            )}
            {canRead ? (
              <Form action={replyToMember} submit="Send" className="form slim" clear>
                {id}
                <Input name="body" label="Message to this member" long required max={4000} />
              </Form>
            ) : (
              <Empty>They have no active login, so they cannot read messages here.</Empty>
            )}
            {m.email && (
              <details className="more">
                <summary className="link">Send an ordinary email instead</summary>
                {mailReady() ? (
                  <Form action={emailMember} submit="Send email" className="form slim" clear quiet>
                    {id}
                    <p className="hint">
                      Goes to {m.email} from your company address. Replies arrive in your company inbox, not here.
                    </p>
                    <Input name="subject" label="Subject" required max={150} />
                    <Input name="body" label="Email" long required max={4000} />
                  </Form>
                ) : (
                  <p className="hint">Email is not connected yet.</p>
                )}
              </details>
            )}
          </Card>
        </div>

        <div>
          <Card title="Decision">
            {left > 0 && m.status !== "approved" && (
              <p className="muted">
                {left} of {checks.length} checks still to complete before approval.
              </p>
            )}
            {checksDone(m) && m.status !== "approved" && <p className="muted">Every check is recorded. Ready to approve.</p>}
            {m.approved_at && <p className="muted">Approved {day(m.approved_at)}.</p>}
            {moves.map(([to, label, reason]) => (
              <Form key={to} action={setMemberStatus} submit={label} className="form slim act" quiet={to !== "approved"}>
                {id}
                <input type="hidden" name="to" value={to} />
                {reason && <Input name="reason" label={`Reason (${label.toLowerCase()})`} required />}
              </Form>
            ))}
          </Card>

          <Card title="Checks">
            {checks.map((c) => (
              <details className="check" key={c.key}>
                <summary>
                  <span>
                    {c.label}
                    <small>{c.who ? `${c.who}, ${day(c.at)}` : c.help}</small>
                  </span>
                  <Badge s={c.status === "open" ? "wait" : c.status}>{CHECK_STATUS[c.status]}</Badge>
                </summary>
                <Form action={setCheck} submit="Record" className="form slim" quiet>
                  {id}
                  <input type="hidden" name="key" value={c.key} />
                  <p className="hint">{c.help}</p>
                  <div className="field">
                    <label htmlFor={`st-${c.key}`}>Result</label>
                    <select id={`st-${c.key}`} name="status" defaultValue={c.status}>
                      {Object.entries(CHECK_STATUS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="field">
                    <label htmlFor={`nt-${c.key}`}>What you checked, and how</label>
                    <textarea id={`nt-${c.key}`} name="note" rows={2} defaultValue={c.note} maxLength={1000} />
                  </div>
                </Form>
              </details>
            ))}
          </Card>

          <Card title="Login">
            {logins.length ? (
              <ul className="line">
                {logins.map((u) => (
                  <li key={u.id}>
                    <span>
                      {u.email}
                      <small>{u.last_login ? `Last signed in ${when(u.last_login)}` : "Has not signed in yet"}</small>
                      {user.role === "admin" && (
                        <form action={manageUser} className="row-act">
                          <input type="hidden" name="id" value={u.id} />
                          <button className="link" name="do" value="toggle">
                            {u.disabled ? "Turn on" : "Turn off"}
                          </button>
                          {!u.disabled && (
                            <button className="link" name="do" value="password">
                              Send a new password link
                            </button>
                          )}
                          {!!u.totp_on && (
                            <button className="link" name="do" value="mfa">
                              Lost phone
                            </button>
                          )}
                        </form>
                      )}
                    </span>
                    <Badge s={u.disabled ? "failed" : "active"}>{u.disabled ? "Off" : "On"}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <>
                <p className="muted" style={{ marginBottom: 14 }}>
                  This is a private record only. Invite them if they should have their own dashboard.
                </p>
                <Form action={inviteMember} submit="Create their login" className="form slim" quiet>
                  {id}
                </Form>
              </>
            )}
          </Card>

          {deals.length > 0 && (
            <Card title="Deals">
              <ul className="line">
                {deals.map((d) => (
                  <li key={d.id}>
                    <span>
                      <Link href={`/admin/deals/${d.id}`}>{d.title}</Link>
                      <small>{DEAL_STATUS[d.status]}</small>
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card title="Private notes">
            <Form action={addNote} submit="Add note" className="form slim" clear quiet>
              {member}
              <Input name="body" label="Only staff can see this" long required max={4000} />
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
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
      <p>
        <Link className="link" href={`/admin/activity?target=member:${m.id}`}>
          See everything that happened with this record
        </Link>
      </p>
    </Shell>
  );
}
