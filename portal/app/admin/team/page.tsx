import type { Metadata } from "next";
import Link from "next/link";
import { addStaff, manageUser } from "@/actions/admin";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, Head, Input } from "@/components/ui";
import { requireAdmin } from "@/lib/auth";
import { all } from "@/lib/db";
import { when } from "@/lib/records";
import type { User } from "@/lib/types";

export const metadata: Metadata = { title: "Team and logins" };

export default async function Page() {
  const me = await requireAdmin();
  const users = all<User & { org: string | null }>("SELECT u.*,m.name org FROM users u LEFT JOIN members m ON m.id=u.member_id ORDER BY u.role='member',u.name");
  const groups: [string, typeof users][] = [
    ["Base Aurum team", users.filter((u) => u.role !== "member")],
    ["Member logins", users.filter((u) => u.role === "member")],
  ];
  return (
    <Shell user={me}>
      <Head title="Team and logins" lead="Administrators can do everything. Staff can work with members and deals, but cannot manage logins, emails or download lists." />
      {groups.map(([title, list]) => (
        <Card title={title} key={title}>
          <div className="table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Last sign-in</th>
                  <th>Two-step</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((u) => (
                  <tr key={u.id}>
                    <td>
                      {u.name}
                      <small>{u.email}</small>
                    </td>
                    <td>{u.role === "admin" ? "Administrator" : u.role === "staff" ? "Staff" : <Link href={`/admin/members/${u.member_id}`}>{u.org}</Link>}</td>
                    <td>{u.last_login ? when(u.last_login) : "Never"}</td>
                    <td>
                      <Badge s={u.disabled ? "failed" : u.totp_on ? "passed" : "na"}>{u.disabled ? "Login off" : u.totp_on ? "On" : "Off"}</Badge>
                    </td>
                    <td>
                      {u.id !== me.id && (
                        <form action={manageUser} className="row-act">
                          <input type="hidden" name="id" value={u.id} />
                          <button className="link" name="do" value="toggle">
                            {u.disabled ? "Turn on" : "Turn off"}
                          </button>
                          {!u.disabled && (
                            <button className="link" name="do" value="password">
                              New password link
                            </button>
                          )}
                          {!!u.totp_on && (
                            <button className="link" name="do" value="mfa">
                              Lost phone
                            </button>
                          )}
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}
      <Card title="Add someone to the team">
        <Form action={addStaff} submit="Add">
          <Input name="name" label="Name" required />
          <Input name="email" label="Email address" type="email" required />
          <Input name="role" label="Role" options={[["staff", "Staff"], ["admin", "Administrator"]]} value="staff" required />
        </Form>
      </Card>
    </Shell>
  );
}
