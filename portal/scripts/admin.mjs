import { hashToken, newToken } from "../lib/crypto.mjs";

export const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s ?? "");

/**
 * Creates an administrator, or lets an existing one back in, and returns a
 * private link for choosing a password. The link works once, for one hour.
 */
export function adminLink(db, email, name, base) {
  const now = new Date().toISOString();
  let user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
  if (user?.role === "member") throw new Error("That address belongs to a member, not to staff. Use a different address.");
  if (!user) {
    if (!name) throw new Error("No account has that address. Add a name to create an administrator.");
    db.prepare("INSERT INTO users(email,name,role,created_at) VALUES(?,?,'admin',?)").run(email.toLowerCase(), name, now);
    user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
  } else db.prepare("UPDATE users SET disabled=0,totp='',totp_on=0 WHERE id=?").run(user.id);
  db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
  db.prepare("DELETE FROM tokens WHERE user_id=?").run(user.id);
  const token = newToken();
  db.prepare("INSERT INTO tokens(hash,user_id,expires_at) VALUES(?,?,?)").run(hashToken(token), user.id, new Date(Date.now() + 3_600_000).toISOString());
  db.prepare("INSERT INTO audit(at,user_id,actor,action,target) VALUES(?,?,'Server command','Made an administrator link',?)").run(now, user.id, `user:${user.id}`);
  return `${base}/reset/${token}`;
}
