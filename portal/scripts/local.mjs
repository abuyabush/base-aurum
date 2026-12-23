// Runs the real private network on this computer only, at localhost:3103, with
// the real database (data/). The first time, it helps create the
// administrator. Started by start-portal.cmd.
//   --reset    lost password or phone: make a new link for an administrator
import { execFileSync, spawn } from "node:child_process";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { adminLink, isEmail } from "./admin.mjs";
import { open } from "./open.mjs";

const PORT = process.env.PORT || "3103";
const BASE = `http://localhost:${PORT}`;
const root = path.resolve(import.meta.dirname, "..");
const next = path.join(root, "node_modules/next/dist/bin/next");
const env = { ...process.env, NODE_ENV: "production", PORTAL_DEMO: "", PORTAL_URL: BASE, PORTAL_DIST: ".next-local" };
const show = (url) => process.env.NO_BROWSER || (process.platform === "win32" ? spawn("cmd", ["/c", "start", "", url]) : spawn("xdg-open", [url]));

if (await fetch(BASE).then(() => true, () => false)) {
  console.log(`It is already running at ${BASE}`);
  show(`${BASE}/login`);
  process.exit();
}

const db = open();
const ready = db.prepare("SELECT 1 FROM users WHERE role='admin' AND disabled=0 AND pass<>''").get();
let start = `${BASE}/login`;
if (!ready || process.argv.includes("--reset")) {
  console.log(ready ? "\nLet's get you back in.\n" : "\nLet's create your administrator login.\nYou choose the password yourself on the next screen, not here.\n");
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  for (;;) {
    const email = (await rl.question("Your email address: ")).trim();
    if (!isEmail(email)) { console.log("Please check the email address."); continue; }
    const known = db.prepare("SELECT 1 FROM users WHERE email=?").get(email);
    const name = known ? "" : (await rl.question("Your full name: ")).trim();
    if (!known && ready) { console.log("No administrator has that address."); continue; }
    try { start = adminLink(db, email, name, BASE); break; } catch (e) { console.log(e.message); }
  }
  rl.close();
}
db.close();

console.log("\nGetting ready. This takes up to a minute...");
try {
  execFileSync(process.execPath, [next, "build"], { cwd: root, env, stdio: "pipe" });
} catch (e) {
  console.error(`It could not be prepared:\n${e.stdout}${e.stderr}`);
  process.exit(1);
}
const server = spawn(process.execPath, [next, "start", "-p", PORT, "-H", "127.0.0.1"], { cwd: root, env, stdio: ["ignore", "ignore", "inherit"] });
server.on("exit", (c) => process.exit(c ?? 0));
for (let i = 0; i < 120 && !(await fetch(`${BASE}/login`).then((r) => r.ok, () => false)); i++) await new Promise((r) => setTimeout(r, 250));
console.log(`\nRunning at ${BASE}\nKeep this window open while you use it. Close it to stop.`);
if (!start.endsWith("/login")) console.log(`\nIf the browser did not open, use this private link within one hour:\n${start}`);
show(start);
