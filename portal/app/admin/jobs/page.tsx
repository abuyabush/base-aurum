import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";
import { JOB_STAGES } from "@/lib/model";
import { day } from "@/lib/records";
import type { Job } from "@/lib/types";

export const metadata: Metadata = { title: "Operations" };

export default async function Page() {
  const user = await requireStaff();
  const rows = all<Job & { client: string; site: string | null }>(
    "SELECT j.*,c.name client,s.name site FROM jobs j JOIN members c ON c.id=j.client_id LEFT JOIN members s ON s.id=j.site_id ORDER BY j.stage='closed',j.updated_at DESC");
  return (
    <Shell user={user}>
      <Head title="Operations" lead="Processing work, from material received to close-out.">
        <Link className="btn" href="/admin/jobs/new">
          Open a job
        </Link>
      </Head>
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Job</th>
                  <th>Client</th>
                  <th>Site</th>
                  <th>Stage</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((j) => (
                  <tr key={j.id}>
                    <td>
                      <Link href={`/admin/jobs/${j.id}`}>{j.title}</Link>
                      <small>{j.ref}</small>
                    </td>
                    <td>{j.client}</td>
                    <td>{j.site ?? "Not chosen"}</td>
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
