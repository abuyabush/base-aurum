import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Card, Empty, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";
import { when } from "@/lib/records";

export const metadata: Metadata = { title: "Activity" };
const PAGES: Record<string, string> = { member: "members", listing: "listings", deal: "deals", job: "jobs" };

export default async function Page({ searchParams }: { searchParams: Promise<{ target?: string; before?: string }> }) {
  const user = await requireStaff();
  const { target = "", before } = await searchParams;
  const from = Number(before) || Number.MAX_SAFE_INTEGER;
  const rows = all<{ id: number; at: string; actor: string; action: string; target: string; detail: string; ip: string }>(
    `SELECT * FROM audit WHERE id<? ${target ? "AND target=?" : ""} ORDER BY id DESC LIMIT 100`, from, ...(target ? [target] : []));
  return (
    <Shell user={user}>
      <Head title="Activity" lead="Who opened or changed what, and when. Entries cannot be edited or removed from here.">
        {target && (
          <Link className="btn line" href="/admin/activity">
            Show everything
          </Link>
        )}
      </Head>
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>When</th>
                  <th>Who</th>
                  <th>What</th>
                  <th>Details</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const [kind, id] = r.target.split(":");
                  return (
                    <tr key={r.id}>
                      <td>{when(r.at)}</td>
                      <td>
                        {r.actor}
                        <small>{r.ip !== "local" && r.ip}</small>
                      </td>
                      <td>{PAGES[kind] ? <Link href={`/admin/${PAGES[kind]}/${id}`}>{r.action}</Link> : r.action}</td>
                      <td>{r.detail}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Nothing recorded.</Empty>
        )}
        {rows.length === 100 && (
          <p style={{ marginTop: 16 }}>
            <Link className="link" href={"/admin/activity?" + new URLSearchParams({ ...(target && { target }), before: String(rows[99].id) })}>
              Older
            </Link>
          </p>
        )}
      </Card>
    </Shell>
  );
}
