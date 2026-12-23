import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { demoLogin } from "@/actions/account";
import Door from "@/components/Door";
import { all, DEMO } from "@/lib/db";
import { TYPES, type MemberType } from "@/lib/model";

export const metadata: Metadata = { title: "Look around" };

type Person = { id: number; name: string; role: string; type: MemberType | null; org: string | null; status: string | null };

/** Only exists in the local demonstration copy. */
export default function Page() {
  if (!DEMO) notFound();
  const people = all<Person>(
    "SELECT u.id,u.name,u.role,m.type,m.name org,m.status FROM users u LEFT JOIN members m ON m.id=u.member_id WHERE u.disabled=0 ORDER BY u.id LIMIT 12");
  const groups: [string, Person[]][] = [
    ["Base Aurum", people.filter((p) => !p.type)],
    ["Members", people.filter((p) => p.type && p.status === "approved")],
    ["Waiting for approval", people.filter((p) => p.type && p.status !== "approved")],
  ];
  return (
    <Door wide title={<>Look <em>around.</em></>} lead="Choose who you want to be, and see exactly what they would see. Everyone here is made up, and nothing you do here affects real records.">
      <form action={demoLogin} className="demo-in">
        {groups.map(([title, list]) => list.length > 0 && (
          <section key={title}>
            <h2>{title}</h2>
            {list.map((p) => (
              <button key={p.id} name="user" value={p.id}>
                <b>{p.role === "admin" ? "You, the administrator" : p.role === "staff" ? "A staff member" : TYPES[p.type!].label}</b>
                <span>{p.org ?? p.name}</span>
                <i aria-hidden="true">→</i>
              </button>
            ))}
          </section>
        ))}
      </form>
    </Door>
  );
}
