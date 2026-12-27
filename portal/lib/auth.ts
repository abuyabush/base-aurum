import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { all, DEMO, now, one, run } from "./db";
import { hashToken, newToken } from "./crypto.mjs";
import type { Member, User } from "./types";

const SECURE = (process.env.PORTAL_URL ?? "").startsWith("https://");
// The __Host- prefix stops other subdomains from setting this cookie.
// The demonstration has its own, so both copies can be open on one computer.
const COOKIE = SECURE ? "__Host-ba" : DEMO ? "ba-demo" : "ba";
const VIEW = COOKIE + "-view"; // the member whose account a staff member is looking at
const HOUR = 3_600_000;
const LIFETIME = 12 * HOUR; // sign in again after this long
const IDLE = 2 * HOUR; // or after this long without activity

export type Session = { user: User; mfa: boolean; hash: string };

/** nginx sets X-Real-IP; the app itself only listens on this machine. */
export async function clientIp() {
  return (await headers()).get("x-real-ip") ?? "local";
}

export async function startSession(userId: number, mfa: boolean) {
  const token = newToken();
  const at = Date.now();
  const h = await headers();
  run(
    "INSERT INTO sessions(hash,user_id,mfa,created_at,seen_at,expires_at,ip,agent) VALUES(?,?,?,?,?,?,?,?)",
    hashToken(token), userId, mfa ? 1 : 0, now(), now(), new Date(at + LIFETIME).toISOString(),
    await clientIp(), (h.get("user-agent") ?? "").slice(0, 200),
  );
  run("DELETE FROM sessions WHERE expires_at<?", now());
  (await cookies()).set(COOKIE, token, { httpOnly: true, secure: SECURE, sameSite: "lax", path: "/", maxAge: LIFETIME / 1000 });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) run("DELETE FROM sessions WHERE hash=?", hashToken(token));
  await setView(null);
  jar.set(COOKIE, "", { httpOnly: true, secure: SECURE, sameSite: "lax", path: "/", maxAge: 0 });
}

export const getSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const hash = hashToken(token);
  const s = one<{ user_id: number; mfa: number; seen_at: string; expires_at: string }>("SELECT * FROM sessions WHERE hash=?", hash);
  if (!s) return null;
  const idle = Date.now() - Date.parse(s.seen_at);
  if (s.expires_at < now() || idle > IDLE) {
    run("DELETE FROM sessions WHERE hash=?", hash);
    return null;
  }
  if (idle > 60_000) run("UPDATE sessions SET seen_at=? WHERE hash=?", now(), hash);
  const user = one<User>("SELECT * FROM users WHERE id=? AND disabled=0", s.user_id);
  return user ? { user, mfa: s.mfa === 1, hash } : null;
});

/** Signed in, with the second step done. Call this in every page and action. */
export async function requireUser(): Promise<User> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (!s.mfa) redirect("/mfa");
  return s.user;
}

/** Staff pages do not exist as far as members are concerned. */
export async function requireStaff(): Promise<User> {
  const u = await requireUser();
  if (u.role === "member") notFound();
  return u;
}
export async function requireAdmin(): Promise<User> {
  const u = await requireUser();
  if (u.role !== "admin") notFound();
  return u;
}

/** Opens or leaves a read-only view of a member's account. */
export async function setView(member: number | null) {
  const jar = await cookies();
  if (member) jar.set(VIEW, String(member), { httpOnly: true, secure: SECURE, sameSite: "lax", path: "/" });
  else jar.delete({ name: VIEW, path: "/", secure: SECURE });
}

/**
 * For member pages only. Members get their own record; staff who chose "Open
 * their account" get that member's pages to read. Actions use requireMember,
 * which never lets staff through, so nothing can be changed from this view.
 */
export async function memberPage(approved = false): Promise<{ user: User; member: Member; viewing: boolean }> {
  const user = await requireUser();
  if (user.role === "member") return { ...(await requireMember(approved)), viewing: false };
  const id = Number((await cookies()).get(VIEW)?.value) || 0;
  const member = one<Member>("SELECT * FROM members WHERE id=?", id);
  if (!member) redirect("/admin/members");
  if (approved && member.status !== "approved") redirect("/dashboard");
  return { user, member, viewing: true };
}

/** A member and their own record, for actions. Pass approved when approval is needed first. */
export async function requireMember(approved = false): Promise<{ user: User; member: Member }> {
  const user = await requireUser();
  if (user.role !== "member") redirect("/admin");
  const member = one<Member>("SELECT * FROM members WHERE id=?", user.member_id)!;
  if (approved && member.status !== "approved") redirect("/dashboard");
  return { user, member };
}

/** Members who were declined or suspended can read their status, nothing more. */
export const canEdit = (m: Member) => m.status !== "declined" && m.status !== "suspended";

/** Staff must use an authenticator app. The local demo has no real accounts. */
export const needsMfa = (u: User) => u.totp_on === 1 || (u.role !== "member" && !DEMO);

/** Counts recent tries. Returns false when there have been too many. */
export function allow(key: string, max: number, minutes: number) {
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  run("DELETE FROM attempts WHERE at<?", new Date(Date.now() - 24 * HOUR).toISOString());
  if (one<{ n: number }>("SELECT count(*) n FROM attempts WHERE key=? AND at>?", key, since)!.n >= max) return false;
  run("INSERT INTO attempts(key,at) VALUES(?,?)", key, now());
  return true;
}
export const clearAttempts = (key: string) => run("DELETE FROM attempts WHERE key=?", key);

export function endOtherSessions(userId: number, keep = "") {
  run("DELETE FROM sessions WHERE user_id=? AND hash<>?", userId, keep);
}

/** A one-time link for choosing a password. Older links stop working. */
export function passwordLink(userId: number, hours: number) {
  const token = newToken();
  run("DELETE FROM tokens WHERE user_id=?", userId);
  run("INSERT INTO tokens(hash,user_id,expires_at) VALUES(?,?,?)", hashToken(token), userId, new Date(Date.now() + hours * HOUR).toISOString());
  return `${process.env.PORTAL_URL || "http://localhost:3101"}/reset/${token}`;
}

export const staffIds = () => all<{ id: number }>("SELECT id FROM users WHERE role<>'member' AND disabled=0").map((u) => u.id);
