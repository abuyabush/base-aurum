import type { Metadata } from "next";
import Link from "next/link";
import { closeListing } from "@/actions/member";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Facts, Head } from "@/components/ui";
import { canEdit, memberPage } from "@/lib/auth";
import { all } from "@/lib/db";
import { KINDS, LISTING_STATUS, TYPES } from "@/lib/model";
import { day } from "@/lib/records";
import type { Listing } from "@/lib/types";

export const metadata: Metadata = { title: "Submissions" };

export default async function Page({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { user, member: m, viewing } = await memberPage();
  const { sent } = await searchParams;
  const kind = KINDS[TYPES[m.type].kind];
  const rows = all<Listing>("SELECT * FROM listings WHERE member_id=? ORDER BY status='closed',id DESC", m.id);
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title={kind.plural} lead="Our team reviews each one. If we show it to a suitable member, it is as a summary that does not identify you.">
        {canEdit(m) && (
          <Link className="btn" href="/submissions/new">
            {kind.add}
          </Link>
        )}
      </Head>
      {sent && <p className="alert">Thank you. Our team will review it.</p>}
      {rows.length ? (
        rows.map((l) => (
          <Card key={l.id} title={l.title} side={<Badge s={l.status}>{LISTING_STATUS[l.status]}</Badge>}>
            <Facts fields={kind.fields} values={JSON.parse(l.data)} />
            {l.summary && (
              <div className="facts">
                <div>
                  <dt className="muted">What other members may see</dt>
                  <dd>{l.summary}</dd>
                </div>
              </div>
            )}
            <div className="row-act" style={{ marginTop: 14 }}>
              <span className="hint">Submitted {day(l.created_at)}</span>
              {l.status !== "closed" && canEdit(m) && (
                <form action={closeListing}>
                  <input type="hidden" name="id" value={l.id} />
                  <button className="link">Close this</button>
                </form>
              )}
            </div>
          </Card>
        ))
      ) : (
        <Card>
          <Empty>{kind.empty}</Empty>
        </Card>
      )}
    </Shell>
  );
}
