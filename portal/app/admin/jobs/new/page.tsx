import type { Metadata } from "next";
import { createJob } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Card, Head, Input } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { all } from "@/lib/db";

export const metadata: Metadata = { title: "Open a job" };

export default async function Page() {
  const user = await requireStaff();
  const list = (sql: string) => all<{ id: number; name: string }>(sql).map((m) => [String(m.id), m.name] as [string, string]);
  return (
    <Shell user={user}>
      <Head back={["/admin/jobs", "Operations"]} title="Open a job" lead="The client and the site can both follow progress. They do not see each other's names." />
      <Card>
        <Form action={createJob} submit="Open job">
          <Input name="title" label="Title" hint="Both sides see this, so leave out names." required max={120} />
          <Input name="client" label="Client" options={list("SELECT id,name FROM members WHERE type IN('mine','supplier') ORDER BY name")} required />
          <Input name="site" label="Processing site" options={list("SELECT id,name FROM members WHERE type='site' ORDER BY own DESC,name")} />
          <Input name="note" label="First update" hint="For example, what was received and how it was recorded. The client and site see this." long max={1000} />
        </Form>
      </Card>
    </Shell>
  );
}
