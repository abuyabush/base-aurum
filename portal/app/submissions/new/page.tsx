import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { addListing } from "@/actions/member";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Card, Fields, Head, Input } from "@/components/ui";
import { canEdit, memberPage } from "@/lib/auth";
import { KINDS, TYPES } from "@/lib/model";

export const metadata: Metadata = { title: "New submission" };

export default async function Page() {
  const { user, member: m, viewing } = await memberPage();
  if (!canEdit(m)) redirect("/dashboard");
  const kind = KINDS[TYPES[m.type].kind];
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head back={["/submissions", kind.plural]} title={kind.add} lead="Only Base Aurum staff see these details. This is an expression of interest, not a commitment by either side." />
      <Card>
        <Form action={addListing} submit="Send to our team">
          <Input name="title" label="Short title" required max={120} />
          <Fields fields={kind.fields} />
        </Form>
      </Card>
    </Shell>
  );
}
