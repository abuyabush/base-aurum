import type { Metadata } from "next";
import { saveProfile } from "@/actions/member";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Card, Facts, Fields, Head, Input } from "@/components/ui";
import { canEdit, memberPage } from "@/lib/auth";
import { TYPES } from "@/lib/model";

export const metadata: Metadata = { title: "Profile" };

export default async function Page() {
  const { user, member: m, viewing } = await memberPage();
  const t = TYPES[m.type];
  const values = JSON.parse(m.profile);
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title="Profile" lead={`${t.label}. Only Base Aurum staff can see this page.`} />
      <Card>
        {canEdit(m) ? (
          <Form action={saveProfile} submit="Save profile">
            <Input name="name" label="Organisation" value={m.name} required />
            <Input name="contact" label="Contact name" value={m.contact} required />
            <Input name="phone" label="Telephone or WhatsApp" type="tel" value={m.phone} max={60} />
            <Input name="country" label="Country" value={m.country} required max={80} />
            <Input name="about" label="About you" value={m.about} long max={2000} />
            <h3>For our checks</h3>
            <Fields fields={t.profile} values={values} />
          </Form>
        ) : (
          <Facts fields={t.profile} values={values} />
        )}
      </Card>
    </Shell>
  );
}
