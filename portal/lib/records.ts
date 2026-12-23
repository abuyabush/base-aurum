import "server-only";
import { all, now, one, run } from "./db";
import { clientIp, staffIds } from "./auth";
import { CHECKS, KINDS, TYPES } from "./model";
import type { Deal, Doc, Job, Listing, Member, User } from "./types";

/** Adds to the activity record. Entries can never be changed or deleted. */
export async function audit(user: User | null, action: string, target = "", detail = "") {
  run("INSERT INTO audit(at,user_id,actor,action,target,detail,ip) VALUES(?,?,?,?,?,?,?)",
    now(), user?.id ?? null, user ? `${user.name} (${user.email})` : "Visitor", action, target, detail.slice(0, 500), await clientIp());
}

export function notify(userIds: number[], text: string, href: string) {
  for (const id of userIds) run("INSERT INTO notices(user_id,text,href,at) VALUES(?,?,?,?)", id, text, href, now());
}
export const notifyStaff = (text: string, href: string) => notify(staffIds(), text, href);
export const memberUsers = (memberId: number) =>
  all<User>("SELECT * FROM users WHERE member_id=? AND disabled=0", memberId);
export const notifyMember = (memberId: number, text: string, href: string) => notify(memberUsers(memberId).map((u) => u.id), text, href);

export const getMember = (id: number) => one<Member>("SELECT * FROM members WHERE id=?", id);

export type Check = { key: string; label: string; help: string; status: "open" | "passed" | "na" | "failed"; note: string; at: string | null; who: string | null };
export function getChecks(m: Member): Check[] {
  const rows = all<{ key: string; status: Check["status"]; note: string; at: string; who: string | null }>(
    "SELECT c.*,u.name who FROM checks c LEFT JOIN users u ON u.id=c.by_id WHERE c.member_id=?", m.id);
  return TYPES[m.type].checks.map((key) => {
    const r = rows.find((x) => x.key === key);
    return { key, ...CHECKS[key], status: r?.status ?? "open", note: r?.note ?? "", at: r?.at ?? null, who: r?.who ?? null };
  });
}
export const checksDone = (m: Member) => getChecks(m).every((c) => c.status === "passed" || c.status === "na");

export const profileDone = (m: Member) => {
  const p = JSON.parse(m.profile) as Record<string, string>;
  return TYPES[m.type].profile.every((f) => !f.required || !!p[f.key]);
};

/** Open listings of a kind that suits this one, best fit first, with the reason. */
export function findMatches(l: Listing) {
  const kinds = KINDS[l.kind].matches;
  const mine = JSON.parse(l.data) as Record<string, string>;
  const words = (s = "") => new Set(s.toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 3));
  const place = words(mine.region);
  return all<Listing & { member: string; member_status: string; shared: string | null }>(
    `SELECT l.*,m.name member,m.status member_status,
       (SELECT status FROM shares s WHERE s.listing_id=? AND s.member_id=l.member_id) shared
     FROM listings l JOIN members m ON m.id=l.member_id
     WHERE l.kind IN(${kinds.map(() => "?").join(",")}) AND l.status='open' AND l.member_id<>? AND m.status='approved'`,
    l.id, ...kinds, l.member_id)
    .map((o) => {
      const d = JSON.parse(o.data) as Record<string, string>;
      const why: string[] = [];
      if (mine.material && d.material && (d.material === mine.material || d.material.toLowerCase().includes(mine.material.toLowerCase()) || mine.material.toLowerCase().includes(d.material.toLowerCase()))) why.push("Same material");
      if ([...words(d.region)].some((w) => place.has(w))) why.push("Same region");
      return { ...o, why };
    })
    .sort((a, b) => b.why.length - a.why.length || b.created_at.localeCompare(a.created_at));
}

/* What a member may open. Every member page and download goes through these. */
export const memberDeal = (dealId: number, memberId: number) =>
  one<Deal & { label: string; consent: number }>(
    "SELECT d.*,x.label,x.consent FROM deals d JOIN deal_members x ON x.deal_id=d.id WHERE d.id=? AND x.member_id=?", dealId, memberId);
export const memberJob = (jobId: number, memberId: number) =>
  one<Job>("SELECT * FROM jobs WHERE id=? AND (client_id=? OR site_id=?)", jobId, memberId, memberId);
export function memberDoc(docId: number, memberId: number) {
  return one<Doc>(
    `SELECT * FROM documents WHERE id=? AND (member_id=? OR
       (deal_id IS NOT NULL AND shared=1 AND EXISTS(SELECT 1 FROM deal_members x WHERE x.deal_id=documents.deal_id AND x.member_id=?)))`,
    docId, memberId, memberId);
}

export function nextRef(table: "deals" | "jobs", prefix: string) {
  const year = new Date().getUTCFullYear();
  const n = one<{ n: number }>(`SELECT count(*) n FROM ${table} WHERE ref LIKE ?`, `${prefix}-${year}-%`)!.n + 1;
  return `${prefix}-${year}-${String(n).padStart(3, "0")}`;
}

const DATE = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
const TIME = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Nairobi" });
export const day = (s: string | null) => (s ? DATE.format(new Date(s)) : "—");
export const when = (s: string | null) => (s ? TIME.format(new Date(s)) : "—");
