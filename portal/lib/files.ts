import "server-only";
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { FILES_DIR, now, run } from "./db";

const MAX = 10 * 1024 * 1024;
const at = (b: Buffer, sig: number[], o = 0) => sig.every((x, i) => b[o + i] === x);
const ZIP = [0x50, 0x4b, 3, 4];
// Judged by the first bytes of the file as well as its name.
const KINDS: Record<string, { mime: string; ok: (b: Buffer) => boolean }> = {
  pdf: { mime: "application/pdf", ok: (b) => at(b, [0x25, 0x50, 0x44, 0x46]) },
  jpg: { mime: "image/jpeg", ok: (b) => at(b, [0xff, 0xd8, 0xff]) },
  jpeg: { mime: "image/jpeg", ok: (b) => at(b, [0xff, 0xd8, 0xff]) },
  png: { mime: "image/png", ok: (b) => at(b, [0x89, 0x50, 0x4e, 0x47]) },
  docx: { mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", ok: (b) => at(b, ZIP) },
  xlsx: { mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", ok: (b) => at(b, ZIP) },
};
export const ACCEPT = Object.keys(KINDS).map((k) => "." + k).join(",");

export async function saveDocument(
  form: FormData, owner: { member?: number; deal?: number }, kinds: string[], byId: number, shared = false,
): Promise<{ error: string } | { name: string }> {
  const f = form.get("file");
  if (!(f instanceof File) || !f.size) return { error: "Please choose a file." };
  if (f.size > MAX) return { error: "That file is over 10 MB. Please send a smaller copy." };
  const kind = String(form.get("kind") ?? "");
  if (!kinds.includes(kind)) return { error: "Please choose what kind of document this is." };
  const expires = String(form.get("expires") ?? "");
  if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return { error: "Please check the expiry date." };
  const type = KINDS[path.extname(f.name).slice(1).toLowerCase()];
  const data = Buffer.from(await f.arrayBuffer());
  if (!type || !type.ok(data)) return { error: "Please send a PDF, JPG, PNG, Word (.docx) or Excel (.xlsx) file." };
  const file = randomUUID();
  await fs.writeFile(path.join(FILES_DIR, file), data, { flag: "wx", mode: 0o600 });
  const name = path.basename(f.name).replace(/[\p{Cc}"\\/]/gu, "").slice(-120);
  run(
    "INSERT INTO documents(member_id,deal_id,kind,name,file,mime,size,sha256,expires,shared,by_id,at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
    owner.member ?? null, owner.deal ?? null, kind, name, file, type.mime, f.size,
    createHash("sha256").update(data).digest("hex"), expires || null, shared ? 1 : 0, byId, now(),
  );
  return { name };
}
export const readDocument = (file: string) => fs.readFile(path.join(FILES_DIR, path.basename(file)));
