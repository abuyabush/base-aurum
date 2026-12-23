// Opens the same database as the app, for the command-line scripts.
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA } from "../lib/schema.mjs";

const root = path.resolve(import.meta.dirname, "..");
const env = path.join(root, ".env.local");
if (fs.existsSync(env)) process.loadEnvFile(env);

export const dataDir = (sub = ".") => path.resolve(root, process.env.PORTAL_DATA || "data", sub);
export function open(sub) {
  const dir = dataDir(sub);
  fs.mkdirSync(path.join(dir, "files"), { recursive: true });
  const db = new DatabaseSync(path.join(dir, "portal.db"));
  db.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
  db.exec(SCHEMA);
  return db;
}
