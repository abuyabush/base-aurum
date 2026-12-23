import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";
import { DEAL_STATUS } from "@/lib/model";
import { day } from "@/lib/records";
import type { Deal } from "@/lib/types";

export const metadata: Metadata = { title: "Deals" };

export default async function Page() {
  const user = await requireStaff();
  const rows = all<Deal & { owner: string | null; parties: string; done: number; steps: number }>(
    `SELECT d.*,u.name owner,(SELECT group_concat(m.name,', ') FROM deal_members x JOIN members m ON m.id=x.member_id WHERE x.deal_id=d.id) parties,
       (SELECT count(*) FROM milestones s WHERE s.deal_id=d.id AND done_at IS NOT NULL) done,(SELECT count(*) FROM milestones s WHERE s.deal_id=d.id) steps
     FROM deals d LEFT JOIN users u ON u.id=d.owner_id ORDER BY d.status IN('done','stopped'),d.updated_at DESC`);
  return (
    <Shell user={user}>
      <Head title="Deals" lead="A private record for each engagement: who is involved, the steps, updates and documents.">
        <Link className="btn" href="/admin/deals/new">
          Open a deal
        </Link>
      </Head>
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Deal</th>
                  <th>Parties</th>
                  <th>Stage</th>
                  <th>Steps</th>
                  <th>Contact</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <Link href={`/admin/deals/${d.id}`}>{d.title}</Link>
                      <small>{d.ref}</small>
                    </td>
                    <td>{d.parties}</td>
                    <td>
                      <Badge s={d.status}>{DEAL_STATUS[d.status]}</Badge>
                    </td>
                    <td>
                      {d.done} of {d.steps}
                    </td>
                    <td>{d.owner ?? "—"}</td>
                    <td>{day(d.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No deals yet.</Empty>
        )}
      </Card>
    </Shell>
  );
}
