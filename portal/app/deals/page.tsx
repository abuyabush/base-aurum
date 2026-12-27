import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { memberPage } from "@/lib/auth";
import { all } from "@/lib/db";
import { DEAL_STATUS } from "@/lib/model";
import { day } from "@/lib/records";
import type { Deal } from "@/lib/types";

export const metadata: Metadata = { title: "Deals" };

export default async function Page() {
  const { user, member: m, viewing } = await memberPage(true);
  const rows = all<Deal>("SELECT d.* FROM deals d JOIN deal_members x ON x.deal_id=d.id WHERE x.member_id=? ORDER BY d.updated_at DESC", m.id);
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title="Deals" lead="Private records of the engagements you are part of. Commercial terms are agreed in person and in writing, not on this page." />
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Deal</th>
                  <th>Stage</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <Link href={`/deals/${d.id}`}>{d.title}</Link>
                      <small>{d.ref}</small>
                    </td>
                    <td>
                      <Badge s={d.status}>{DEAL_STATUS[d.status]}</Badge>
                    </td>
                    <td>{day(d.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>You are not part of any deals yet.</Empty>
        )}
      </Card>
    </Shell>
  );
}
