import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { updateJob } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import Stages from "@/components/Stages";
import { Card, Head, Input } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { one } from "@/lib/db";
import { JOB_STAGES } from "@/lib/model";
import { getMember } from "@/lib/records";
import type { Job } from "@/lib/types";

export const metadata: Metadata = { title: "Job" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireStaff();
  const j = one<Job>("SELECT * FROM jobs WHERE id=?", Number((await params).id) || 0);
  if (!j) notFound();
  const client = getMember(j.client_id)!;
  const site = j.site_id ? getMember(j.site_id) : undefined;
  return (
    <Shell user={user}>
      <Head
        back={["/admin/jobs", "Operations"]}
        title={j.title}
        lead={
          <>
            {j.ref}. Client: <Link href={`/admin/members/${client.id}`}>{client.name}</Link>
            {site && (
              <>
                . Site: <Link href={`/admin/members/${site.id}`}>{site.name}</Link>
              </>
            )}
          </>
        }
      />
      <div className="two">
        <div>
          <Stages job={j.id} stage={j.stage} />
        </div>
        <Card title="Update">
          <Form action={updateJob} submit="Save update" className="form slim">
            <input type="hidden" name="id" value={j.id} />
            <Input name="stage" label="Stage" options={Object.entries(JOB_STAGES)} value={j.stage} required />
            <Input name="note" label="Note" hint="The client and site both see this. Leave out names and prices." long max={1000} />
          </Form>
        </Card>
      </div>
    </Shell>
  );
}
