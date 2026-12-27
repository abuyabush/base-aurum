import type { Metadata } from "next";
import { markPassedOn, testEmail } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { all } from "@/lib/db";
import { mailReady } from "@/lib/mail";
import { when } from "@/lib/records";

export const metadata: Metadata = { title: "Emails" };

export default async function Page() {
  const user = await requireAdmin();
  const rows = all<{ id: number; recipient: string; subject: string; body: string; at: string; sent_at: string | null; error: string }>(
    "SELECT * FROM outbox ORDER BY sent_at IS NOT NULL,id DESC LIMIT 200");
  return (
    <Shell user={user}>
      <Head title="Emails" lead={mailReady() ? "Emails the portal has sent. Any that could not be sent wait here." : "Automatic email is not connected yet, so messages wait here. Copy the link, send it to the person yourself, then mark it as passed on. Links are private: send them only to the address shown."} />
      <Card title="Company email" side={<Badge s={mailReady() ? "active" : "wait"}>{mailReady() ? "Connected" : "Not connected"}</Badge>}>
        {mailReady() ? (
          <>
            <p className="muted" style={{ marginBottom: 14 }}>
              Sending from {process.env.MAIL_FROM}.
            </p>
            <Form action={testEmail} submit="Send me a test" className="form slim" quiet>
              {null}
            </Form>
          </>
        ) : (
          <p className="muted">On this computer, close the private network, double-click connect-email.cmd in the portal folder, then start it again.</p>
        )}
      </Card>
      <Card>
        {rows.length ? (
          rows.map((r) => (
            <article className="offer" key={r.id}>
              <div className="card-top">
                <div>
                  <h3>{r.subject}</h3>
                  <span className="hint">
                    To {r.recipient}, {when(r.at)}
                  </span>
                </div>
                <Badge s={r.sent_at ? "done" : r.error ? "failed" : "wait"}>{r.sent_at ? r.error || "Sent" : r.error ? "Could not send" : "Waiting"}</Badge>
              </div>
              {r.body && <p className="code">{r.body}</p>}
              {!r.sent_at && (
                <form action={markPassedOn}>
                  <input type="hidden" name="id" value={r.id} />
                  <button className="btn line">I have passed this on</button>
                </form>
              )}
            </article>
          ))
        ) : (
          <Empty>No emails yet.</Empty>
        )}
      </Card>
    </Shell>
  );
}
