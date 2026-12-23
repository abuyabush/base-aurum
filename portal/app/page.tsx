import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";

export default async function Page() {
  const u = await requireUser();
  redirect(u.role === "member" ? "/dashboard" : "/admin");
}
