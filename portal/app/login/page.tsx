import type { Metadata } from "next";
import Link from "next/link";
import { demoLogin, login } from "@/actions/account";
import Door from "@/components/Door";
import Form from "@/components/Form";
import { Input } from "@/components/ui";
import { all, DEMO } from "@/lib/db";
import { TYPES, type MemberType } from "@/lib/model";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { done } = await searchParams;
  const people = DEMO
    ? all<{ id: number; name: string; role: string; type: MemberType | null; org: string | null; status: string | null }>(
        "SELECT u.id,u.name,u.role,m.type,m.name org,m.status FROM users u LEFT JOIN members m ON m.id=u.member_id WHERE u.disabled=0 ORDER BY u.id LIMIT 10")
    : [];
  return (
    <Door title={<>Sign in to the <em>private network</em></>} lead="For approved members, applicants and the Base Aurum team.">
      {DEMO && (
        <section className="demo-in">
          <h3>Look around the demonstration</h3>
          <p>Choose a person to see exactly what they would see. Everyone here is made up.</p>
          <form action={demoLogin}>
            {people.map((p) => (
              <button key={p.id} name="user" value={p.id}>
                {p.role === "admin" ? "You, the administrator" : p.role === "staff" ? "A staff member" : TYPES[p.type!].label}
                <small>{p.org ? `${p.org}${p.status === "approved" ? "" : ", not approved yet"}` : p.name}</small>
              </button>
            ))}
          </form>
        </section>
      )}
      {done === "password" && <p className="alert">Your new password is ready. Please sign in.</p>}
      <Form action={login} submit="Sign in" className="form slim">
        <Input name="email" label="Email address" type="email" auto="username" required />
        <Input name="password" label="Password" type="password" auto="current-password" required />
      </Form>
      <p className="after">
        <Link href="/forgot">Forgotten password</Link>
        <br />
        Not a member yet? <Link href="/apply">Apply to join</Link>
      </p>
    </Door>
  );
}
