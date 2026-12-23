import "server-only";
import type { DatabaseSync as DB } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";
import { SCHEMA } from "./schema.mjs";

/** True only for the local demonstration copy (npm run demo). Never in production. */
export const DEMO = process.env.PORTAL_DEMO === "1" && process.env.NODE_ENV !== "production";

export const DATA_DIR = path.resolve(process.env.PORTAL_DATA || "data", DEMO ? "demo" : ".");
export const FILES_DIR = path.join(DATA_DIR, "files");

type Param = string | number | null;
const g = globalThis as unknown as { __db?: DB };

function open(): DB {
  fs.mkdirSync(FILES_DIR, { recursive: true });
  // getBuiltinModule keeps the bundler away from node:sqlite.
  const { DatabaseSync } = process.getBuiltinModule("node:sqlite");
  const db = new DatabaseSync(path.join(DATA_DIR, "portal.db"));
  db.exec("PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;");
  db.exec(SCHEMA);
  return db;
}
const db = () => (g.__db ??= open());

/** Rows come back as plain objects so they can be passed to components. */
export const all = <T>(sql: string, ...p: Param[]) => db().prepare(sql).all(...p).map((r) => ({ ...r })) as T[];
export const one = <T>(sql: string, ...p: Param[]) => {
  const r = db().prepare(sql).get(...p);
  return r ? ({ ...r } as T) : undefined;
};
export const run = (sql: string, ...p: Param[]) => {
  const r = db().prepare(sql).run(...p);
  return { id: Number(r.lastInsertRowid), changes: Number(r.changes) };
};

/** All or nothing. The callback must not be async. */
export function tx<T>(fn: () => T): T {
  db().exec("BEGIN IMMEDIATE");
  try {
    const r = fn();
    db().exec("COMMIT");
    return r;
  } catch (e) {
    db().exec("ROLLBACK");
    throw e;
  }
}

export const now = () => new Date().toISOString();
