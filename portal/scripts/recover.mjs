// Creates the first administrator, or gets an existing one back in after a
// lost password or phone. Run it on the machine that holds the database:
//   npm run recover -- you@example.com "Your Name"
// It prints a private link for choosing a password.
import { hashToken, newToken } from "../lib/crypto.mjs";
import { open } from "./open.mjs";

const [email, name] = process.argv.slice(2);
if (!/^\S+@\S+\.\S+$/.test(email ?? "")) {
  console.error('Usage: npm run recover -- you@example.com "Your Name"');
  process.exit(1);
}
const db = open();
const now = new Date().toISOString();
let user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
if (user && user.role === "member") {
  console.error("That address belongs to a member, not to staff. Use a different address.");
  process.exit(1);
}
if (!user) {
  if (!name) {
    console.error("No account has that address. Add a name to create an administrator.");
    process.exit(1);
  }
  db.prepare("INSERT INTO users(email,name,role,created_at) VALUES(?,?,'admin',?)").run(email.toLowerCase(), name, now);
  user = db.prepare("SELECT * FROM users WHERE email=?").get(email);
} else db.prepare("UPDATE users SET disabled=0,totp='',totp_on=0 WHERE id=?").run(user.id);
db.prepare("DELETE FROM sessions WHERE user_id=?").run(user.id);
db.prepare("DELETE FROM tokens WHERE user_id=?").run(user.id);
const token = newToken();
db.prepare("INSERT INTO tokens(hash,user_id,expires_at) VALUES(?,?,?)").run(hashToken(token), user.id, new Date(Date.now() + 3_600_000).toISOString());
db.prepare("INSERT INTO audit(at,user_id,actor,action,target) VALUES(?,?,'Server command','Made an administrator link',?)").run(now, user.id, `user:${user.id}`);
console.log(`\nOpen this link within one hour to choose a password:\n\n${process.env.PORTAL_URL || "http://localhost:3101"}/reset/${token}\n`);
