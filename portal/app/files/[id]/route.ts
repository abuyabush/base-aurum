import { getSession } from "@/lib/auth";
import { one } from "@/lib/db";
import { readDocument } from "@/lib/files";
import { audit, getMember, memberDoc } from "@/lib/records";
import type { Doc } from "@/lib/types";

/** Every download is checked against the person asking, and recorded. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const s = await getSession();
  const id = Number((await params).id) || 0;
  const no = new Response("Not found", { status: 404 });
  if (!s?.mfa) return no;
  const u = s.user;
  let d: Doc | undefined;
  if (u.role !== "member") d = one<Doc>("SELECT * FROM documents WHERE id=?", id);
  else {
    d = memberDoc(id, u.member_id!);
    if (d?.deal_id && getMember(u.member_id!)?.status !== "approved") return no;
  }
  if (!d) return no;
  const data = await readDocument(d.file).catch(() => null);
  if (!data) return no;
  await audit(u, "Opened a document", d.member_id ? `member:${d.member_id}` : `deal:${d.deal_id}`, d.name);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": d.mime,
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(d.name)}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
