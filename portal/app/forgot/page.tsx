import type { Metadata } from "next";
import Link from "next/link";
import { forgot } from "@/actions/account";
import Door from "@/components/Door";
import Form from "@/components/Form";
import { Input } from "@/components/ui";

export const metadata: Metadata = { title: "Forgotten password" };

export default function Page() {
  return (
    <Door title={<>Choose a new <em>password</em></>} lead="Enter your email address and we will send you a link.">
      <Form action={forgot} submit="Send the link" className="form slim" done={<p className="alert">If that address has an account, a link is on its way. It works for two hours. If nothing arrives, contact us using the details on our website.</p>}>
        <Input name="email" label="Email address" type="email" auto="email" required />
      </Form>
      <p className="after">
        <Link href="/login">Back to sign in</Link>
      </p>
    </Door>
  );
}
