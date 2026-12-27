import type { Metadata } from "next";
import { answerShare } from "@/actions/member";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { memberPage } from "@/lib/auth";
import { all } from "@/lib/db";
import { KINDS, type Kind } from "@/lib/model";
import { day } from "@/lib/records";

export const metadata: Metadata = { title: "Opportunities" };

export default async function Page() {
  const { user, member: m, viewing } = await memberPage(true);
  // Only the anonymous summary leaves the database here: no title, no owner.
  const rows = all<{ id: number; kind: Kind; summary: string; status: string; at: string; open: number }>(
    `SELECT l.id,l.kind,l.summary,s.status,s.at,l.status='open' open FROM shares s JOIN listings l ON l.id=s.listing_id
     WHERE s.member_id=? ORDER BY s.status='shared' DESC,s.at DESC`, m.id);
  const groups = [
    { title: "To look at", rows: rows.filter((r) => r.status === "shared" && r.open), empty: "Nothing at the moment. We will let you know when something suits you." },
    { title: "Your answers", rows: rows.filter((r) => r.status !== "shared"), empty: "" },
  ];
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title="Opportunities" lead="Chosen for you by our team. Names stay private on both sides until everyone agrees to an introduction." />
      {groups.map((g) =>
        g.rows.length || g.empty ? (
          <Card key={g.title} title={g.title}>
            {!g.rows.length && <Empty>{g.empty}</Empty>}
            {g.rows.map((r) => (
              <article className="offer" key={r.id}>
                <h3>
                  {KINDS[r.kind].label} <span className="muted">· shared {day(r.at)}</span>
                </h3>
                <p>{r.summary}</p>
                {r.status === "shared" ? (
                  <form action={answerShare}>
                    <input type="hidden" name="id" value={r.id} />
                    <input name="note" aria-label="Note to our team" placeholder="Add a note for our team (optional)" maxLength={1000} />
                    <button className="btn" name="answer" value="interested">
                      I&apos;m interested
                    </button>
                    <button className="btn line" name="answer" value="declined">
                      Not for me
                    </button>
                  </form>
                ) : (
                  <p style={{ marginTop: 10 }}>
                    <Badge s={r.status === "interested" ? "interested" : "na"}>{r.status === "interested" ? "You are interested" : "Not for you"}</Badge>
                  </p>
                )}
              </article>
            ))}
          </Card>
        ) : null,
      )}
    </Shell>
  );
}
