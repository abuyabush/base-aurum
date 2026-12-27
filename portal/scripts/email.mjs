// Connects the company mailbox, so the portal can send email. Started by
// connect-email.cmd. The password is typed here by its owner, checked with the
// mail server and kept only in .env.local on this machine.
import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import nodemailer from "nodemailer";

const file = path.resolve(import.meta.dirname, "..", ".env.local");
const HOSTS = ["smtp.zoho.com", "smtppro.zoho.com"];
let quiet = false; // true while the password is typed, so it never shows
const output = new Writable({ write(chunk, _, done) { if (!quiet) process.stdout.write(chunk); done(); } });
const rl = createInterface({ input: process.stdin, output, terminal: !!process.stdin.isTTY });
const ask = async (q, fallback = "") => (await rl.question(q)).trim() || fallback;

/** Reads a line without showing it. */
async function secret(q) {
  process.stdout.write(q);
  quiet = true;
  const v = (await rl.question("")).trim();
  quiet = false;
  process.stdout.write("\n");
  return v;
}

console.log(`
Connect your company email
--------------------------
You need an "app password" from Zoho. It is a separate password made for one
program, and you can cancel it at any time.

  1. Open https://accounts.zoho.com and sign in as your company address.
  2. Choose Security, then App Passwords, then Generate New Password.
  3. Name it "Base Aurum portal" and copy the password it shows.
`);
const user = (await ask("Company email address [office@baseaurum.com]: ", "office@baseaurum.com")).toLowerCase();
let url = "";
while (!url) {
  const pass = (await secret("Paste the app password (nothing will show), then press Enter: ")).replace(/\s/g, "");
  if (!pass) continue;
  console.log("Checking with Zoho...");
  let why = "";
  for (const host of HOSTS) {
    const t = nodemailer.createTransport({ host, port: 465, secure: true, auth: { user, pass }, connectionTimeout: 10_000, greetingTimeout: 10_000 });
    try {
      await t.verify();
      url = `smtps://${encodeURIComponent(user)}:${encodeURIComponent(pass)}@${host}:465`;
      break;
    } catch (e) { why = e.message; }
  }
  if (!url) console.log(`\nZoho did not accept it: ${why}\nCheck that you copied the app password, not your normal one. If it still fails,\nopen Zoho Mail > Settings > Mail Accounts and turn on IMAP access, or check\nthat your Zoho plan allows other programs to send. Close this window to stop.\n`);
}

const values = { SMTP_URL: url, MAIL_FROM: `Base Aurum <${user}>`, STAFF_EMAIL: user };
const old = fs.existsSync(file) ? fs.readFileSync(file, "utf8").split(/\r?\n/) : [];
const kept = old.filter((l) => l.trim() && !Object.keys(values).some((k) => l.startsWith(k + "=")));
fs.writeFileSync(file, [...kept, ...Object.entries(values).map(([k, v]) => `${k}="${v}"`)].join("\n") + "\n", { mode: 0o600 });
console.log("\nConnected. Saved on this computer only.");

if (/^y/i.test(await ask(`Send a test email to ${user} now? (y/n): `))) {
  await nodemailer.createTransport(url).sendMail({ from: values.MAIL_FROM, to: user, subject: "Base Aurum email is working", text: "This is a test from your private network. Emails to members will come from this address." })
    .then(() => console.log("Sent. Please check the inbox."), (e) => console.log("It could not be sent: " + e.message));
}
console.log("\nIf the private network is open, close it and start it again.");
rl.close();
