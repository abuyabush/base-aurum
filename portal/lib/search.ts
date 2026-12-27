import "server-only";
import { all } from "./db";
import { isType, MEMBER_STATUS } from "./model";
import type { Member } from "./types";

/** A member with what the lists show about their login and messages. */
export type Row = Member & { login: number | null; off: number | null; last_login: string | null; unread: number };
export type Query = { type?: string; status?: string; q?: string };

/** Members that fit the filters. Shared by the list and its spreadsheet. */
export function findMembers({ type = "", status = "", q = "" }: Query) {
  const where: string[] = [];
  const p: string[] = [];
  if (isType(type)) (where.push("type=?"), p.push(type));
  if (Object.hasOwn(MEMBER_STATUS, status)) (where.push("status=?"), p.push(status));
  if (q.trim()) {
    const like = `%${q.trim().slice(0, 80).replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(name LIKE ? ESCAPE '\\' OR contact LIKE ? ESCAPE '\\' OR email LIKE ? ESCAPE '\\' OR country LIKE ? ESCAPE '\\' OR phone LIKE ? ESCAPE '\\')");
    p.push(like, like, like, like, like);
  }
  return all<Row>(`SELECT members.*,
      (SELECT id FROM users u WHERE u.member_id=members.id LIMIT 1) login,
      (SELECT min(disabled) FROM users u WHERE u.member_id=members.id) off,
      (SELECT max(last_login) FROM users u WHERE u.member_id=members.id) last_login,
      (SELECT count(*) FROM messages x WHERE x.member_id=members.id AND x.staff=0 AND x.read_at IS NULL) unread
    FROM members ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY name COLLATE NOCASE LIMIT 2000`, ...p);
}
