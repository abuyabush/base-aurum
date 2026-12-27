import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Shell from "@/components/Shell";
import Stages from "@/components/Stages";
import { Head } from "@/components/ui";
import { memberPage } from "@/lib/auth";
import { memberJob } from "@/lib/records";

export const metadata: Metadata = { title: "Operation" };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { user, member: m, viewing } = await memberPage(true);
  const j = memberJob(Number((await params).id) || 0, m.id);
  if (!j) notFound();
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head back={["/operations", "Operations"]} title={j.title} lead={`${j.ref}. You are the ${j.client_id === m.id ? "client" : "processing site"}. Coordinated by Base Aurum.`} />
      <Stages job={j.id} stage={j.stage} />
    </Shell>
  );
}
