import type { Metadata } from "next";
import { addMember } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Card, Head, Input } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { TYPE_KEYS, TYPES } from "@/lib/model";

export const metadata: Metadata = { title: "Add a record" };

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string }> }) {
  const user = await requireStaff();
  const { type } = await searchParams;
  return (
    <Shell user={user}>
      <Head back={["/admin/members", "Members"]} title="Add a record" lead="For a supplier, buyer, site or partner you already know. They get no login unless you invite them." />
      <Card>
        <Form action={addMember} submit="Add record">
          <Input name="type" label="Category" options={TYPE_KEYS.map((t) => [t, TYPES[t].label] as [string, string])} value={type} required />
          <Input name="name" label="Organisation or person" required />
          <Input name="contact" label="Contact name" />
          <Input name="email" label="Email address" type="email" />
          <Input name="phone" label="Telephone or WhatsApp" type="tel" max={60} />
          <Input name="country" label="Country" max={80} />
          <Input name="about" label="About them" long max={2000} />
          <label className="tick wide">
            <input type="checkbox" name="own" value="1" /> This is one of Base Aurum&apos;s own sites or companies
          </label>
        </Form>
      </Card>
    </Shell>
  );
}
