import { getSession } from "@/lib/auth";
import { MEMBER_STATUS, TYPES } from "@/lib/model";
import { audit } from "@/lib/records";
import { findMembers } from "@/lib/search";

/** The list as a spreadsheet file. Administrators only, and recorded. */
export async function GET(req: Request) {
  const s = await getSession();
  if (!s?.mfa || s.user.role !== "admin") return new Response("Not found", { status: 404 });
  const p = Object.fromEntries(new URL(req.url).searchParams);
  const rows = findMembers(p);
  // A leading quote stops a spreadsheet from running a cell as a formula.
  const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"`;
  const lines = [
    ["Organisation", "Category", "Country", "Contact", "Email", "Telephone", "Status", "Added", "Approved"],
    ...rows.map((m) => [m.name, TYPES[m.type].label, m.country, m.contact, m.email, m.phone, MEMBER_STATUS[m.status], m.created_at.slice(0, 10), (m.approved_at ?? "").slice(0, 10)]),
  ];
  await audit(s.user, "Downloaded a member list", "", `${rows.length} records`);
  return new Response("\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="base-aurum-members.csv"', "Cache-Control": "private, no-store" },
  });
}
