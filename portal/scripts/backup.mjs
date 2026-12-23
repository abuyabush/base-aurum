// Copies the database and documents to backups/<date-time>, then opens the
// copy to prove it works. Keep a second copy away from the server.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { dataDir, open } from "./open.mjs";

const to = path.resolve(process.env.PORTAL_BACKUPS || path.join(import.meta.dirname, "..", "backups"), new Date().toISOString().replace(/[:.]/g, "-"));
fs.mkdirSync(to, { recursive: true, mode: 0o700 });
open().prepare("VACUUM INTO ?").run(path.join(to, "portal.db"));
fs.cpSync(path.join(dataDir(), "files"), path.join(to, "files"), { recursive: true });

const copy = new DatabaseSync(path.join(to, "portal.db"), { readOnly: true });
const ok = copy.prepare("PRAGMA integrity_check").get().integrity_check;
const missing = copy.prepare("SELECT file FROM documents").all().filter((d) => !fs.existsSync(path.join(to, "files", d.file)));
if (ok !== "ok" || missing.length) {
  console.error(`Backup problem: database ${ok}, ${missing.length} documents missing.`);
  process.exit(1);
}
console.log(`Backup complete and checked: ${to}`);
