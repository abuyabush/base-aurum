import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";
import { KINDS, LISTING_STATUS, type Kind } from "@/lib/model";
import { day } from "@/lib/records";
import type { Listing } from "@/lib/types";

export const metadata: Metadata = { title: "Submissions" };

export default async function Page({ searchParams }: { searchParams: Promise<{ kind?: string }> }) {
  const user = await requireStaff();
  const { kind = "" } = await searchParams;
  const known = Object.hasOwn(KINDS, kind);
  const rows = all<Listing & { member: string; interested: number; shared: number }>(
    `SELECT l.*,m.name member,(SELECT count(*) FROM shares s WHERE s.listing_id=l.id) shared,
       (SELECT count(*) FROM shares s WHERE s.listing_id=l.id AND s.status='interested') interested
     FROM listings l JOIN members m ON m.id=l.member_id ${known ? "WHERE l.kind=?" : ""}
     ORDER BY l.status='submitted' DESC,l.status='open' DESC,l.id DESC`, ...(known ? [kind] : []));
  return (
    <Shell user={user}>
      <Head title="Submissions" lead="What members have offered or asked for. Review each one, write an anonymous summary, then share it with members it suits." />
      <div className="tabs">
        <Link href="/admin/listings" aria-current={!known ? "page" : undefined}>
          All
        </Link>
        {(Object.keys(KINDS) as Kind[]).map((k) => (
          <Link key={k} href={`/admin/listings?kind=${k}`} aria-current={kind === k ? "page" : undefined}>
            {KINDS[k].label}
          </Link>
        ))}
      </div>
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Submission</th>
                  <th>Kind</th>
                  <th>From</th>
                  <th>Status</th>
                  <th>Shared with</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <Link href={`/admin/listings/${l.id}`}>{l.title}</Link>
                    </td>
                    <td>{KINDS[l.kind].label}</td>
                    <td>{l.member}</td>
                    <td>
                      <Badge s={l.status}>{LISTING_STATUS[l.status]}</Badge>
                    </td>
                    <td>
                      {l.shared || "—"}
                      {l.interested > 0 && <small>{l.interested} interested</small>}
                    </td>
                    <td>{day(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>Nothing here yet.</Empty>
        )}
      </Card>
    </Shell>
  );
}
