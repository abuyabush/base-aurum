import type { Metadata } from "next";
import Link from "next/link";
import Shell from "@/components/Shell";
import { Badge, Card, Empty, Head } from "@/components/ui";
import { requireStaff } from "@/lib/auth";
import { isType, MEMBER_STATUS, TYPE_KEYS, TYPES } from "@/lib/model";
import { day } from "@/lib/records";
import { findMembers, type Query } from "@/lib/search";

export const metadata: Metadata = { title: "Members" };

export default async function Page({ searchParams }: { searchParams: Promise<Query> }) {
  const user = await requireStaff();
  const s = await searchParams;
  const { type = "", status = "", q = "" } = s;
  const rows = findMembers(s);
  const link = (t: string) => "/admin/members?" + new URLSearchParams({ ...(t && { type: t }), ...(status && { status }), ...(q && { q }) });
  return (
    <Shell user={user}>
      <Head title={isType(type) ? TYPES[type].plural : "Members"} lead="Everyone you work with, whether they applied online or you added them yourself.">
        {user.role === "admin" && (
          <a className="btn line" href={"/admin/export?" + new URLSearchParams({ type, status, q })}>
            Download list
          </a>
        )}
        <Link className="btn" href={`/admin/members/new${isType(type) ? `?type=${type}` : ""}`}>
          Add a record
        </Link>
      </Head>
      <div className="tabs">
        {["", ...TYPE_KEYS].map((t) => (
          <Link key={t} href={link(t)} aria-current={type === t ? "page" : undefined}>
            {isType(t) ? TYPES[t].plural : "Everyone"}
          </Link>
        ))}
      </div>
      <form className="filters">
        {type && <input type="hidden" name="type" value={type} />}
        <input type="search" name="q" defaultValue={q} placeholder="Name, contact, email, phone or country" aria-label="Search" />
        <select name="status" defaultValue={status} aria-label="Status">
          <option value="">Any status</option>
          {Object.entries(MEMBER_STATUS).map(([k, v]) => (
            <option key={k} value={k}>
              {v}
            </option>
          ))}
        </select>
        <button className="btn line">Search</button>
      </form>
      <Card>
        {rows.length ? (
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Organisation</th>
                  <th>Category</th>
                  <th>Country</th>
                  <th>Contact</th>
                  <th>Status</th>
                  <th>Added</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((m) => (
                  <tr key={m.id}>
                    <td>
                      <Link href={`/admin/members/${m.id}`}>{m.name}</Link>
                      {!!m.own && <small>Base Aurum&apos;s own</small>}
                    </td>
                    <td>{TYPES[m.type].label}</td>
                    <td>{m.country || "—"}</td>
                    <td>
                      {m.contact || "—"}
                      <small>{m.email || m.phone}</small>
                    </td>
                    <td>
                      <Badge s={m.status}>{MEMBER_STATUS[m.status]}</Badge>
                    </td>
                    <td>{day(m.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty>No records match.</Empty>
        )}
      </Card>
    </Shell>
  );
}
