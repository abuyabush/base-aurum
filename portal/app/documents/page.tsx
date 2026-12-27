import type { Metadata } from "next";
import { uploadOwnDocument } from "@/actions/member";
import Form from "@/components/Form";
import Shell from "@/components/Shell";
import { Badge, Card, DOC_STATUS, Empty, Expiry, Head, UploadFields } from "@/components/ui";
import { canEdit, memberPage } from "@/lib/auth";
import { all } from "@/lib/db";
import { TYPES } from "@/lib/model";
import { day } from "@/lib/records";
import type { Doc } from "@/lib/types";

export const metadata: Metadata = { title: "Documents" };

export default async function Page() {
  const { user, member: m, viewing } = await memberPage();
  const docs = all<Doc>("SELECT * FROM documents WHERE member_id=? ORDER BY id DESC", m.id);
  return (
    <Shell user={user} member={m} viewing={viewing}>
      <Head title="Documents" lead="Private copies for our checks. Other members never see them." />
      <div className="two">
        <Card title="Your documents">
          {docs.length ? (
            <div className="table">
              <table>
                <thead>
                  <tr>
                    <th>Document</th>
                    <th>Expiry</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {docs.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <a href={`/files/${d.id}`}>{d.kind}</a>
                        <small>
                          {d.name}, {day(d.at)}
                        </small>
                      </td>
                      <td>
                        <Expiry d={d} />
                      </td>
                      <td>
                        <Badge s={d.status}>{DOC_STATUS[d.status]}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Empty>Nothing uploaded yet. Useful to start with: {TYPES[m.type].documents.slice(0, 3).join(", ").toLowerCase()}.</Empty>
          )}
        </Card>
        {canEdit(m) && (
          <Card title="Upload">
            <Form action={uploadOwnDocument} submit="Upload" className="form slim" clear>
              <UploadFields kinds={TYPES[m.type].documents} />
            </Form>
          </Card>
        )}
      </div>
    </Shell>
  );
}
