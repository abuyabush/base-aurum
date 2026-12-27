import type { Metadata } from "next";
import { sendMessage } from "@/actions/member";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Card, Empty, Head, Input } from "@/components/ui";
import { memberPage } from "@/lib/auth";
import { all, now, run } from "@/lib/db";
import { when } from "@/lib/records";
import type { Message } from "@/lib/types";

export const metadata: Metadata = { title: "Messages" };

export default async function Page() {
  const { user, member: m, viewing } = await memberPage();
  const list = all<Message>("SELECT x.*,u.name who FROM messages x LEFT JOIN users u ON u.id=x.by_id WHERE x.member_id=? ORDER BY x.id", m.id);
  if (!viewing) run("UPDATE messages SET read_at=? WHERE member_id=? AND staff=1 AND read_at IS NULL", now(), m.id);
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title="Messages" lead="A private conversation with the Base Aurum team." />
      <Card>
        {list.length ? (
          <div className="chat">
            {list.map((x) => (
              <p key={x.id} className={x.staff ? "" : "me"}>
                {x.body}
                <small>
                  {x.staff ? `${x.who}, Base Aurum` : "You"} · {when(x.at)}
                </small>
              </p>
            ))}
          </div>
        ) : (
          <Empty>No messages yet.</Empty>
        )}
        <Form action={sendMessage} submit="Send" className="form slim" clear>
          <Input name="body" label="Your message" long required max={4000} />
        </Form>
      </Card>
    </Shell>
  );
}
