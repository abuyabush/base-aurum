import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { memberPage } from "@/lib/auth";
import { all } from "@/lib/db";
import { JOB_STAGES } from "@/lib/model";
import { day } from "@/lib/records";
import type { Job } from "@/lib/types";

export const metadata: Metadata = { title: "Operations" };

export default async function Page() {
  const { user, member: m, viewing } = await memberPage(true);
  const rows = all<Job>("SELECT * FROM jobs WHERE client_id=? OR site_id=? ORDER BY updated_at DESC", m.id, m.id);
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title="Operations" lead="Follow processing work from the day material is received to the final report." />
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Your part</th>
                  <th>Stage</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((j) => (
                  <tr key={j.id}>
                    <td>
                      <Link href={`/operations/${j.id}`}>{j.title}</Link>
                      <small>{j.ref}</small>
                    </td>
                    <td>{j.client_id === m.id ? "Client" : "Processing site"}</td>
                    <td>
                      <Badge s={j.stage === "closed" ? "done" : "wait"}>{JOB_STAGES[j.stage]}</Badge>
                    </td>
                    <td>{day(j.updated_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No processing work yet.</Empty>
        )}
      </Card>
    </Shell>
  );
}
