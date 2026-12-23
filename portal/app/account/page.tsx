import type { Metadata } from "next";
import Link from "next/link";
import { changePassword } from "@/actions/account";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, Head, Input } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { getMember } from "@/lib/records";

export const metadata: Metadata = { title: "My account" };

export default async function Page() {
  const user = await requireUser();
  return (
    <Shell user={user} member={user.member_id ? getMember(user.member_id) : undefined}>
      <Head title="My account" lead={user.email} />
      <div className="two">
        <Card title="Change password">
          <Form action={changePassword} submit="Change password" className="form slim" clear>
            <Input name="current" label="Current password" type="password" auto="current-password" required />
            <Input name="password" label="New password" type="password" auto="new-password" hint="At least 12 characters." required />
            <Input name="again" label="New password again" type="password" auto="new-password" required />
          </Form>
        </Card>
        <Card title="Two-step sign-in" side={<Badge s={user.totp_on ? "passed" : "wait"}>{user.totp_on ? "On" : "Off"}</Badge>}>
          <p className="muted">After your password, you type a code from an app on your phone. This protects you if someone learns your password.</p>
          {!user.totp_on && (
            <p style={{ marginTop: 16 }}>
              <Link className="btn line" href="/mfa">
                Turn it on
              </Link>
            </p>
          )}
        </Card>
      </div>
    </Shell>
  );
}
