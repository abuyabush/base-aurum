import type { Metadata } from "next";
import { createDeal } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Card, Empty, Head, Input } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";
import { TYPES, type MemberType } from "@/lib/model";

export const metadata: Metadata = { title: "Open a deal" };

export default async function Page({ searchParams }: { searchParams: Promise<{ party?: string | string[] }> }) {
  const user = await requireStaff();
  const chosen = [(await searchParams).party ?? []].flat().map(Number);
  const members = all<{ id: number; name: string; type: MemberType }>("SELECT id,name,type FROM members WHERE status='approved' ORDER BY type,name");
  return (
    <Shell user={user}>
      <Head back={["/admin/deals", "Deals"]} title="Open a deal" lead="Each party sees the others as Party A, Party B and so on, until they agree to share their own name." />
      <Card>
        {members.length ? (
          <Form action={createDeal} submit="Open deal" className="form slim">
            <Input name="title" label="Title" hint="Members see this, so keep it neutral. For example: Doré supply, first shipment." required max={120} />
            <fieldset className="picks">
              <legend>Who is involved</legend>
              {members.map((m) => (
                <label className="tick" key={m.id}>
                  <input type="checkbox" name="party" value={m.id} defaultChecked={chosen.includes(m.id)} />
                  <span>
                    {m.name} <small>{TYPES[m.type].label}</small>
                  </span>
                </label>
              ))}
            </fieldset>
          </Form>
        ) : (
          <Empty>Approve at least one member first.</Empty>
        )}
      </Card>
    </Shell>
  );
}
