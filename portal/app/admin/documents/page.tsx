import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, DOC_STATUS, Empty, Expiry, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";
import { day } from "@/lib/records";
import type { Doc } from "@/lib/types";

export const metadata: Metadata = { title: "Documents" };

export default async function Page() {
  const user = await requireStaff();
  const rows = all<Doc & { member: string }>(
    `SELECT d.*,m.name member FROM documents d JOIN members m ON m.id=d.member_id
     ORDER BY d.status='received' DESC,d.expires IS NULL,d.expires LIMIT 500`);
  return (
    <Shell user={user}>
      <Head title="Documents" lead="Waiting for review first, then by expiry date." />
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Document</th>
                  <th>Member</th>
                  <th>Expiry</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <a href={`/files/${d.id}`}>{d.kind}</a>
                      <small>
                        {d.name}, {day(d.at)}
                      </small>
                    </td>
                    <td>
                      <Link href={`/admin/members/${d.member_id}#documents`}>{d.member}</Link>
                    </td>
                    <td>
                      <Expiry d={d} />
                    </td>
                    <td>
                      <Badge s={d.status}>{DOC_STATUS[d.status]}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No documents yet.</Empty>
        )}
      </Card>
    </Shell>
  );
}
