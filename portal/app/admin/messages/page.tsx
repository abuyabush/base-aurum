import type { Metadata } from "next";
import Link from "next/link";
import { messageMany, openAccount, replyToMember } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head, Input } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all, now, run } from "@/lib/db";
import { TYPE_KEYS, TYPES } from "@/lib/model";
import { getMember, memberUsers, when } from "@/lib/records";
import type { Member, Message } from "@/lib/types";

export const metadata: Metadata = { title: "Messages" };

type Talk = Member & { last: number | null; body: string | null; at: string | null; staff: number | null; unread: number };

export default async function Page({ searchParams }: { searchParams: Promise<{ with?: string; q?: string; group?: string }> }) {
  const user = await requireStaff();
  const s = await searchParams;
  const m = getMember(Number(s.with) || 0);
  const q = (s.q ?? "").trim().slice(0, 80);
  // Opening a conversation marks it as read, before the list is counted.
  if (m) run("UPDATE messages SET read_at=? WHERE member_id=? AND staff=0 AND read_at IS NULL", now(), m.id);
  const talks = all<Talk>(
    `SELECT m.*,x.id last,x.body,x.at,x.staff,
       (SELECT count(*) FROM messages y WHERE y.member_id=m.id AND y.staff=0 AND y.read_at IS NULL) unread
     FROM members m LEFT JOIN messages x ON x.id=(SELECT max(id) FROM messages y WHERE y.member_id=m.id)
     WHERE EXISTS(SELECT 1 FROM users u WHERE u.member_id=m.id) AND (m.name LIKE ? ESCAPE '\\' OR m.contact LIKE ? ESCAPE '\\')
     ORDER BY unread>0 DESC,x.id IS NULL,x.id DESC,m.name COLLATE NOCASE LIMIT 300`,
    ...Array(2).fill(`%${q.replace(/[\\%_]/g, "\\$&")}%`));
  const list = m ? all<Message>("SELECT x.*,u.name who FROM messages x LEFT JOIN users u ON u.id=x.by_id WHERE x.member_id=? ORDER BY x.id", m.id) : [];
  const counts = all<{ type: string; n: number }>(
    "SELECT type,count(*) n FROM members m WHERE status='approved' AND EXISTS(SELECT 1 FROM users u WHERE u.member_id=m.id AND u.disabled=0) GROUP BY type");
  const total = counts.reduce((a, c) => a + c.n, 0);
  const group = !m && s.group !== undefined;
  const seen = list.findLast((x) => x.staff)?.read_at;

  return (
    <Shell user={user}>
      <Head title="Messages" lead="Private conversations with your members. Nobody sees anyone else's.">
        <Link className="btn" href="/admin/messages?group">
          Message a group
        </Link>
      </Head>
      <div className={m || group ? "inbox open" : "inbox"}>
        <nav className="inbox-list" aria-label="Conversations">
          <form>
            <input type="search" name="q" defaultValue={q} placeholder="Find a member" aria-label="Find a member" />
          </form>
          {talks.map((t) => (
            <Link key={t.id} href={`/admin/messages?with=${t.id}`} aria-current={t.id === m?.id ? "page" : undefined}>
              <b>
                {t.name}
                {t.unread > 0 && <Badge s="wait">{t.unread} new</Badge>}
              </b>
              <small>{t.body ? `${t.staff ? "You: " : ""}${t.body}` : `${TYPES[t.type].label}, no messages yet`}</small>
              {t.at && <small>{when(t.at)}</small>}
            </Link>
          ))}
          {!talks.length && <Empty>{q ? "Nobody with a login has that name." : "Members with a login will appear here."}</Empty>}
        </nav>

        {m ? (
          <Card
            title={m.name}
            side={
              <form action={openAccount} className="row-act">
                <input type="hidden" name="id" value={m.id} />
                <Link className="link" href="/admin/messages">
                  All conversations
                </Link>
                <Link className="link" href={`/admin/members/${m.id}`}>
                  Their record
                </Link>
                <button className="link">Open account</button>
              </form>
            }
          >
            {list.length ? (
              <div className="chat">
                {list.map((x) => (
                  <p key={x.id} className={x.staff ? "me" : ""}>
                    {x.body}
                    <small>
                      {x.who ?? (x.staff ? "Base Aurum" : m.contact || m.name)} · {when(x.at)}
                    </small>
                  </p>
                ))}
              </div>
            ) : (
              <Empty>No messages yet. Write the first one.</Empty>
            )}
            {list.at(-1)?.staff === 1 && <p className="hint">{seen ? `Read ${when(seen)}` : "Not read yet"}</p>}
            {memberUsers(m.id).length ? (
              <Form action={replyToMember} submit="Send" className="form slim" clear>
                <input type="hidden" name="id" value={m.id} />
                <Input name="body" label={`Message to ${m.contact || m.name}`} long required max={4000} />
              </Form>
            ) : (
              <Empty>They have no active login. You can create one, or send an ordinary email, from their record.</Empty>
            )}
          </Card>
        ) : group ? (
          <Card title="Message a group" side={<Link className="link" href="/admin/messages">All conversations</Link>}>
            <Form action={messageMany} submit="Send to the group" className="form slim" clear>
              <Input
                name="to"
                label="Who should get it?"
                options={[["all", `All approved members (${total})`], ...TYPE_KEYS.map((t): [string, string] => [t, `${TYPES[t].plural} (${counts.find((c) => c.type === t)?.n ?? 0})`])]}
                hint="Only approved members with an active login. Each gets a private copy and cannot see who else received it."
                required
              />
              <Input name="body" label="Message" long required max={4000} />
              <label className="tick">
                <input type="checkbox" name="sure" value="yes" />
                <span>Yes, send this to everyone in the group. It cannot be taken back.</span>
              </label>
            </Form>
          </Card>
        ) : (
          <Card>
            <Empty>Choose a member to read or start a conversation.</Empty>
          </Card>
        )}
      </div>
    </Shell>
  );
}
