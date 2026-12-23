import type { Metadata } from "next";
import { resetPassword } from "@/actions/account";
import Door from "@/components/Door";
import Form from "@/components/Form";
import { Input } from "@/components/ui";

export const metadata: Metadata = { title: "Choose a password" };

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <Door title={<>Choose your <em>password</em></>} lead="Use at least 12 characters. A few unrelated words work well.">
      <Form action={resetPassword} submit="Save password" className="form slim">
        <input type="hidden" name="token" value={token} />
        <Input name="password" label="New password" type="password" auto="new-password" required />
        <Input name="again" label="New password again" type="password" auto="new-password" required />
      </Form>
    </Door>
  );
}
