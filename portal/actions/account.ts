"use server";

import { redirect } from "next/navigation";
import {
  allow, clearAttempts, clientIp, endOtherSessions, endSession, getSession, needsMfa, passwordLink, requireUser, startSession,
} from "@/lib/auth";
import { checkPassword, checkTotp, hashPassword, hashToken } from "@/lib/crypto.mjs";
import { DEMO, now, one, run, tx } from "@/lib/db";
import { isEmail, text, weakPassword } from "@/lib/form";
import { sendMail } from "@/lib/mail";
import { isType, TERMS_VERSION, TYPES } from "@/lib/model";
import { audit, notifyStaff } from "@/lib/records";
import type { FormState, User } from "@/lib/types";

const TOO_MANY = "Too many tries. Please wait 15 minutes and try again.";

export async function apply(_: FormState, f: FormData): Promise<FormState> {
  if (text(f, "website")) return { ok: "sent" }; // hidden field: only bots fill it in
  const type = text(f, "type");
  const v = { name: text(f, "name"), contact: text(f, "contact"), email: text(f, "email").toLowerCase(), phone: text(f, "phone", 60), country: text(f, "country", 80), about: text(f, "about", 2000) };
  const password = String(f.get("password") ?? "");
  if (!isType(type)) return { error: "Please choose a category." };
  if (!v.contact || !v.name || !v.country) return { error: "Please fill in your name, organisation and country." };
  if (!isEmail(v.email)) return { error: "Please check the email address." };
  if (v.about.length < 10) return { error: "Please tell us a little about what you do." };
  const weak = weakPassword(password, v.email);
  if (weak) return { error: weak };
  if (f.get("agree") !== "yes") return { error: "Please confirm that you accept the terms and have read the privacy notice." };
  if (!allow(`apply:${await clientIp()}`, 10, 60)) return { error: TOO_MANY };

  const pass = await hashPassword(password);
  const existing = one<User>("SELECT * FROM users WHERE email=?", v.email);
  if (existing) {
    // Same answer as a new application, so nobody can test who is a member.
    await sendMail(v.email, "You already have a Base Aurum account",
      `Someone applied to the Base Aurum network with this email address, which already has an account.\n\nIf it was you, sign in as usual or choose "Forgotten password".`);
    return { ok: "sent" };
  }
  const memberId = tx(() => {
    const m = run(
      "INSERT INTO members(type,name,contact,email,phone,country,about,created_at) VALUES(?,?,?,?,?,?,?,?)",
      type, v.name, v.contact, v.email, v.phone, v.country, v.about, now());
    run("INSERT INTO users(email,name,role,member_id,pass,created_at) VALUES(?,?,'member',?,?,?)", v.email, v.contact, m.id, pass, now());
    return m.id;
  });
  await audit(null, "Applied", `member:${memberId}`, `${v.name}, ${TYPES[type].label}. Accepted the terms: ${TERMS_VERSION}`);
  notifyStaff(`New application: ${v.name}`, `/admin/members/${memberId}`);
  if (process.env.STAFF_EMAIL)
    await sendMail(process.env.STAFF_EMAIL, "New Base Aurum network application", `A new application has arrived (${TYPES[type].label}). Sign in to the portal to review it.`);
  return { ok: "sent" };
}

export async function login(_: FormState, f: FormData): Promise<FormState> {
  const email = text(f, "email").toLowerCase();
  const key = `login:${email}`;
  if (!allow(`ip:${await clientIp()}`, 60, 15) || !allow(key, 8, 15)) return { error: TOO_MANY };
  const user = one<User>("SELECT * FROM users WHERE email=?", email);
  const ok = await checkPassword(String(f.get("password") ?? "").slice(0, 200), user?.pass);
  if (!ok || !user || user.disabled) {
    await audit(null, "Failed sign-in", user ? `user:${user.id}` : "", email);
    return { error: "That email and password don't match an active account." };
  }
  clearAttempts(key);
  const second = needsMfa(user);
  await startSession(user.id, !second);
  if (!second) await signedIn(user);
  redirect(second ? "/mfa" : user.role === "member" ? "/dashboard" : "/admin");
}

async function signedIn(user: User) {
  run("UPDATE users SET last_login=? WHERE id=?", now(), user.id);
  await audit(user, "Signed in", `user:${user.id}`);
}

/** The second step: confirms a new authenticator app, or checks its code. */
export async function verifyCode(_: FormState, f: FormData): Promise<FormState> {
  const s = await getSession();
  if (!s) redirect("/login");
  if (!allow(`mfa:${s.user.id}`, 8, 15)) return { error: TOO_MANY };
  const step = s.user.totp ? checkTotp(s.user.totp, text(f, "code", 10), s.user.totp_last) : 0;
  if (!step) return { error: "That code didn't work. Wait for a new one and try again." };
  const fresh = !s.user.totp_on;
  run("UPDATE users SET totp_on=1,totp_last=? WHERE id=?", step, s.user.id);
  run("UPDATE sessions SET mfa=1 WHERE hash=?", s.hash);
  clearAttempts(`mfa:${s.user.id}`);
  if (fresh) {
    endOtherSessions(s.user.id, s.hash);
    await audit(s.user, "Turned on two-step sign-in", `user:${s.user.id}`);
  }
  if (!s.mfa) await signedIn(s.user);
  redirect(s.user.role === "member" ? "/dashboard" : "/admin");
}

export async function logout() {
  const s = await getSession();
  if (s) await audit(s.user, "Signed out", `user:${s.user.id}`);
  await endSession();
  redirect("/login");
}

export async function forgot(_: FormState, f: FormData): Promise<FormState> {
  const email = text(f, "email").toLowerCase();
  if (!isEmail(email)) return { error: "Please check the email address." };
  if (!allow(`forgot:${await clientIp()}`, 10, 60) || !allow(`forgot:${email}`, 3, 60)) return { ok: "sent" };
  const user = one<User>("SELECT * FROM users WHERE email=? AND disabled=0", email);
  if (user) {
    await sendMail(user.email, "Choose a new Base Aurum password",
      `Use this link within two hours to choose a new password:\n\n${passwordLink(user.id, 2)}\n\nIf you did not ask for this, you can ignore it.`);
    await audit(null, "Asked for a new password", `user:${user.id}`, email);
  }
  return { ok: "sent" };
}

export async function resetPassword(_: FormState, f: FormData): Promise<FormState> {
  const hash = hashToken(text(f, "token"));
  const t = one<{ user_id: number }>("SELECT user_id FROM tokens WHERE hash=? AND used_at IS NULL AND expires_at>?", hash, now());
  const user = t && one<User>("SELECT * FROM users WHERE id=? AND disabled=0", t.user_id);
  if (!user) return { error: "This link has expired or was already used. Please ask for a new one." };
  const password = String(f.get("password") ?? "");
  const weak = weakPassword(password, user.email);
  if (weak) return { error: weak };
  if (password !== f.get("again")) return { error: "The two passwords are not the same." };
  const pass = await hashPassword(password);
  if (!run("UPDATE tokens SET used_at=? WHERE hash=? AND used_at IS NULL", now(), hash).changes) return { error: "This link was already used." };
  run("UPDATE users SET pass=? WHERE id=?", pass, user.id);
  endOtherSessions(user.id);
  clearAttempts(`login:${user.email.toLowerCase()}`);
  await audit(user, "Chose a new password", `user:${user.id}`);
  redirect("/login?done=password");
}

export async function changePassword(_: FormState, f: FormData): Promise<FormState> {
  const user = await requireUser();
  const s = (await getSession())!;
  if (!allow(`change:${user.id}`, 8, 15)) return { error: TOO_MANY };
  if (!(await checkPassword(String(f.get("current") ?? "").slice(0, 200), user.pass))) return { error: "Your current password is not right." };
  const password = String(f.get("password") ?? "");
  const weak = weakPassword(password, user.email);
  if (weak) return { error: weak };
  if (password !== f.get("again")) return { error: "The two passwords are not the same." };
  run("UPDATE users SET pass=? WHERE id=?", await hashPassword(password), user.id);
  endOtherSessions(user.id, s.hash);
  await audit(user, "Changed password", `user:${user.id}`);
  return { ok: "Your password has been changed. Other devices were signed out." };
}

/** Lets the owner look around the local demonstration copy. Does nothing elsewhere. */
export async function demoLogin(f: FormData) {
  if (!DEMO) return;
  const user = one<User>("SELECT * FROM users WHERE id=?", Number(f.get("user")));
  if (!user) return;
  await endSession();
  await startSession(user.id, true);
  redirect(user.role === "member" ? "/dashboard" : "/admin");
}
