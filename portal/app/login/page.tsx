import type { Metadata } from "next";
import Link from "next/link";
import { login } from "@/actions/account";
import Door from "@/components/Door";
import Form from "@/components/Form";
import { Input } from "@/components/ui";
import { DEMO } from "@/lib/db";

export const metadata: Metadata = { title: "Sign in" };

export default async function Page({ searchParams }: { searchParams: Promise<{ done?: string }> }) {
  const { done } = await searchParams;
  return (
    <Door title={<>Welcome <em>back.</em></>} lead="Sign in to your private account." side={<Link href="/apply">Apply to join</Link>}>
      {done === "password" && <p className="alert">Your new password is ready. Please sign in.</p>}
      <Form action={login} submit="Sign in" className="form slim">
        <Input name="email" label="Email address" type="email" auto="username" required />
        <Input name="password" label="Password" type="password" auto="current-password" required />
      </Form>
      <p className="after">
        <Link href="/forgot">Forgotten your password?</Link>
      </p>
      {DEMO && (
        <Link href="/demo" className="demo-link">
          <span>
            <b>Just looking?</b>
            This is a demonstration copy. See it as you, a buyer, a supplier and more.
          </span>
          <i aria-hidden="true">→</i>
        </Link>
      )}
    </Door>
  );
}
