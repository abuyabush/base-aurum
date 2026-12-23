// Walks through the whole portal in a real browser, against a build in real
// (not demonstration) mode and a throwaway database:
//   PORTAL_DIST=.next-test npx next build
//   npm run test:journey
// Needs Microsoft Edge or Chrome; set BROWSER to its path if it is not found.
import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { totpAt } from "../lib/crypto.mjs";

const root = path.resolve(import.meta.dirname, "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ba-journey-"));
const PORT = "3151", BASE = `http://localhost:${PORT}`;
const env = { ...process.env, PORTAL_DATA: tmp, PORTAL_URL: BASE, PORTAL_DIST: ".next-test", NODE_ENV: "production", SMTP_URL: "", STAFF_EMAIL: "", PORTAL_DEMO: "1" };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pass = () => randomBytes(12).toString("hex");
const browserPath = process.env.BROWSER || ["C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/usr/bin/chromium", "/usr/bin/google-chrome"].find(fs.existsSync);

const server = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "start", "-p", PORT, "-H", "127.0.0.1"], { cwd: root, env });
let log = "";
server.stdout.on("data", (d) => (log += d));
server.stderr.on("data", (d) => (log += d));
const browser = spawn(browserPath, ["--headless=new", "--disable-gpu", "--remote-debugging-port=9351", `--user-data-dir=${path.join(tmp, "browser")}`, "about:blank"], { stdio: "ignore" });

let ws, n = 0;
const waiting = {}, problems = [];
const cdp = (method, params = {}) => new Promise((r, no) => {
  waiting[++n] = (d) => (d.error ? no(new Error(method + ": " + d.error.message)) : r(d.result));
  ws.send(JSON.stringify({ id: n, method, params }));
});
async function js(expression) {
  const r = await cdp("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}
async function until(expression, what, ms = 9000) {
  for (const end = Date.now() + ms; Date.now() < end; await wait(60)) {
    try { if (await js(expression)) return; } catch {} // the page may be changing
  }
  throw new Error(`Waited for ${what}. Page ${await js("location.pathname")} says: ${(await js("document.body.innerText")).slice(0, 700)}\n${log.slice(-600)}`);
}
const has = (t) => `document.body.innerText.toLowerCase().includes(${JSON.stringify(t.toLowerCase())})`;
const sees = (t) => until(has(t), `“${t}”`);
const hides = async (t) => assert.ok(!(await js(`document.documentElement.outerHTML.includes(${JSON.stringify(t)})`)), `“${t}” must not be on ${await js("location.pathname")}`);
async function open(p) {
  await cdp("Page.navigate", { url: p.startsWith("http") ? p : BASE + p });
  await until(`document.readyState==="complete" && location.href!=="about:blank" && !document.body.dataset.old`, p);
  // Wait until React has taken over the forms.
  await until(`[...document.querySelectorAll("form")].every(f=>Object.keys(f).some(k=>k.startsWith("__react")))`, "forms ready");
}
/** Fills the form that has this button and presses it. */
async function send(button, fields = {}) {
  await until(`[...document.querySelectorAll("form button")].some(b=>b.textContent.trim()===${JSON.stringify(button)})`, `the “${button}” button`);
  await js(`(()=>{
    const b=[...document.querySelectorAll("form button")].find(b=>b.textContent.trim()===${JSON.stringify(button)});
    if(!b) throw new Error("No button: ${button}");
    const f=b.form; for(let d=f.closest("details");d;d=d.parentElement.closest("details")) d.open=true;
    for(const [k,v] of Object.entries(${JSON.stringify(fields)})){
      const el=f.elements[k]; if(!el) throw new Error("No field: "+k);
      if(el.type==="checkbox") el.checked=!!v;
      else if(el instanceof RadioNodeList) for(const x of el) x.checked=[v].flat().includes(x.value);
      else { el.value=v; if(el.value!==v) throw new Error("Cannot set "+k+" to "+v); }
    }
    if(!f.checkValidity()) throw new Error("Not filled in: "+[...f.elements].filter(e=>!e.checkValidity()).map(e=>e.name));
    b.click();
  })()`);
}
const at = (p) => until(`location.pathname===${JSON.stringify(p)}`, p);
const people = {};
async function become(name) {
  await cdp("Network.clearBrowserCookies");
  if (people[name]) await cdp("Network.setCookie", { name: "ba", value: people[name], url: BASE, httpOnly: true });
}
const remember = async (name) => (people[name] = (await cdp("Network.getCookies", { urls: [BASE] })).cookies.find((c) => c.name === "ba").value);

let db;
const steps = [];
const step = async (name, f) => { await f(); steps.push(name); console.log("✔ " + name); };
let failed = false;
try {
  for (let i = 0; i < 60 && !ws; i++) {
    await wait(250);
    try {
      const t = (await (await fetch("http://127.0.0.1:9351/json")).json()).find((x) => x.type === "page");
      ws = new WebSocket(t.webSocketDebuggerUrl);
      await new Promise((r) => (ws.onopen = r));
    } catch { ws = undefined; }
  }
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (waiting[d.id]) waiting[d.id](d);
    if (d.method === "Runtime.exceptionThrown") problems.push(d.params.exceptionDetails.exception?.description ?? d.params.exceptionDetails.text);
    if (d.method === "Log.entryAdded" && d.params.entry.level === "error") problems.push(d.params.entry.text + " " + (d.params.entry.url ?? ""));
  };
  for (const x of ["Page", "Runtime", "Log", "Network"]) await cdp(x + ".enable");
  const recover = (...a) => execFileSync(process.execPath, [path.join(root, "scripts/recover.mjs"), ...a], { env, encoding: "utf8" });
  const secret = { admin: pass(), supplier: pass(), buyer: pass() };
  let used = 0;
  const code = async (email) => { // the next unused code for this person
    const { totp, totp_last } = db.prepare("SELECT totp,totp_last FROM users WHERE email=?").get(email);
    used = Math.max(Math.floor(Date.now() / 30000), totp_last + 1);
    return totpAt(totp, used);
  };
  const link = (to) => db.prepare("SELECT body FROM outbox WHERE recipient=? ORDER BY id DESC").get(to).body.match(/\/reset\/\S+/)[0];

  await step("the first administrator is created from the server", async () => {
    const l = recover("owner@test.example", "Test Owner").match(/\/reset\/\S+/)[0];
    db = new DatabaseSync(path.join(tmp, "portal.db"));
    await open(l);
    await send("Save password", { password: "short", again: "short" });
    await sees("at least 12");
    await send("Save password", { password: secret.admin, again: secret.admin });
    await at("/login");
    await hides("demonstration copy");
    assert.equal((await fetch(BASE + "/demo")).status, 404);
    await open(l);
    await send("Save password", { password: secret.admin, again: secret.admin });
    await sees("already used");
  });

  await step("the administrator must set up an authenticator app", async () => {
    await open("/login");
    await send("Sign in", { email: "owner@test.example", password: "wrong password here" });
    await sees("don't match");
    await send("Sign in", { password: secret.admin });
    await at("/mfa");
    await open("/admin");
    await at("/mfa");
    await until(`document.querySelector(".qr")?.complete`, "the setup picture");
    await send("Turn on", { code: "000000" });
    await sees("didn't work");
    await send("Turn on", { code: await code("owner@test.example") });
    await at("/admin");
    await remember("admin");
  });

  const apply = async (type, name, email, password) => {
    await become("nobody");
    await open(`/apply/${type}`);
    await send("Send application", { contact: `Contact ${name}`, name, email, country: "Kenya", password, about: "We would like to join the network.", agree: true });
    await sees("has been received");
  };
  const signIn = async (who, email, password) => {
    await become("nobody");
    await open("/login");
    await send("Sign in", { email, password });
    await at("/dashboard");
    await remember(who);
  };

  await step("a supplier and a buyer apply and sign in", async () => {
    await apply("supplier", "Lakeside Test Gold", "supplier@test.example", secret.supplier);
    await apply("buyer", "Alpine Test Refinery", "buyer@test.example", secret.buyer);
    // Applying again with a known address gives nothing away.
    await apply("buyer", "Someone Else", "buyer@test.example", pass());
    assert.equal(db.prepare("SELECT count(*) n FROM members").get().n, 2);
    await signIn("supplier", "supplier@test.example", secret.supplier);
    await signIn("buyer", "buyer@test.example", secret.buyer);
  });

  // Fills whatever the profile or submission asks for.
  const fill = (button, extra = {}) => js(`Object.fromEntries([...[...document.querySelectorAll("form button")].find(b=>b.textContent.trim()===${JSON.stringify(button)}).form.elements].filter(e=>e.name.startsWith("p_")).map(e=>[e.name,e.tagName==="SELECT"?[...e.options].map(o=>o.value).find(Boolean):e.type==="date"?"2030-01-31":"Kenya test"]))`).then((v) => ({ ...v, ...extra }));

  await step("they complete a profile, upload a document and send it for review", async () => {
    const pdf = path.join(tmp, "licence.pdf"), fake = path.join(tmp, "fake.pdf");
    fs.writeFileSync(pdf, "%PDF-1.4\ntest\n%%EOF");
    fs.writeFileSync(fake, "<script>alert(1)</script>");
    const upload = async (file, message) => {
      const { root: r } = await cdp("DOM.getDocument");
      const { nodeId } = await cdp("DOM.querySelector", { nodeId: r.nodeId, selector: 'input[type="file"]' });
      await cdp("DOM.setFileInputFiles", { nodeId, files: [file] });
      const kind = await js(`[...document.querySelector('select[name="kind"]').options].map(o=>o.value).find(Boolean)`);
      await send("Upload", { kind, expires: "2030-01-31" });
      await sees(message);
    };
    for (const who of ["supplier", "buyer"]) {
      await become(who);
      await open("/dashboard");
      await sees("Complete your profile");
      await open("/profile");
      await send("Save profile", await fill("Save profile"));
      await sees("Saved.");
      if (who === "supplier") {
        await open("/documents");
        await upload(fake, "PDF");
        assert.equal(db.prepare("SELECT count(*) n FROM documents").get().n, 0, "a disguised file is refused");
        await upload(pdf, "Uploaded.");
        await sees("licence.pdf");
      }
      await open("/dashboard");
      await send("Send for review");
      await sees("Sent ");
      await open("/submissions/new");
      await send("Send to our team", await fill("Send to our team", { title: `Private title ${who}` }));
      await at("/submissions");
      await sees(`Private title ${who}`);
      await open("/opportunities");
      await at("/dashboard");
    }
  });

  const idOf = (name) => db.prepare("SELECT id FROM members WHERE name=?").get(name).id;
  await step("staff cannot approve before every check is recorded, then can", async () => {
    await become("admin");
    for (const name of ["Lakeside Test Gold", "Alpine Test Refinery"]) {
      const id = idOf(name);
      await open(`/admin/members/${id}`);
      await send("Approve");
      await sees("Every check must be");
      const total = await js(`document.querySelectorAll("details.check").length`);
      assert.ok(total >= 5);
      await js(`(()=>{document.querySelector("details.check").open=true;const f=document.querySelector("details.check form");f.elements.status.value="passed";f.querySelector("button").click()})()`);
      await sees("Please note what you checked");
      for (let i = 0; i < total; i++) {
        await js(`(()=>{const f=document.querySelectorAll("details.check form")[${i}];f.elements.status.value="passed";f.elements.note.value="Seen in test";f.querySelector("button").click()})()`);
        for (let k = 0; k < 100 && db.prepare("SELECT count(*) n FROM checks WHERE member_id=?").get(id).n <= i; k++) await wait(50);
      }
      await open(`/admin/members/${id}`);
      await sees("Ready to approve");
      await send("Approve");
      await sees("Approved");
      assert.equal(db.prepare("SELECT status FROM members WHERE id=?").get(id).status, "approved");
    }
  });

  await step("a submission is matched and shared without names", async () => {
    const l = db.prepare("SELECT id FROM listings WHERE title='Private title supplier'").get().id;
    const b = db.prepare("SELECT id FROM listings WHERE title='Private title buyer'").get().id;
    await open(`/admin/listings/${b}`);
    await send("Save", { summary: "A refinery is looking for doré.", status: "open" });
    await sees("Saved.");
    await open(`/admin/listings/${l}`);
    await sees("Alpine Test Refinery");
    await send("Save", { summary: "Offer from Lakeside Test Gold", status: "open" });
    await sees("Please remove it so the member stays anonymous");
    await send("Save", { summary: "A checked dealer in Kenya offers doré.", status: "open" });
    await sees("Saved.");
    await send("Share summary");
    await sees("Waiting");
    await become("buyer");
    await open("/opportunities");
    await sees("A checked dealer in Kenya offers doré.");
    for (const x of ["Lakeside", "Private title supplier", "Contact Lakeside"]) await hides(x);
    await send("I'm interested", { note: "Please tell us more." });
    await sees("You are interested");
  });

  let deal;
  await step("a deal is opened; names stay hidden until each side agrees", async () => {
    await become("admin");
    await open(`/admin/listings/${db.prepare("SELECT id FROM listings WHERE title='Private title supplier'").get().id}`);
    await sees("Please tell us more.");
    const to = await js(`[...document.querySelectorAll("a")].find(a=>a.innerText==="Open a deal").getAttribute("href")`);
    await open(to);
    await send("Open deal", { title: "Deal with Alpine Test Refinery" });
    await sees("neutral title");
    await send("Open deal", { title: "First shipment" });
    await until(`/^\\/admin\\/deals\\/\\d+$/.test(location.pathname)`, "the new deal");
    deal = db.prepare("SELECT id FROM deals").get().id;
    await send("Add", { body: "Secret staff note" });
    await sees("Secret staff note");
    await send("Add", { body: "Shared update for both", shared: true });
    await sees("Shared update for both");
    await become("buyer");
    await open(`/deals/${deal}`);
    await sees("Party A");
    await sees("Shared update for both");
    for (const x of ["Lakeside", "Secret staff note"]) await hides(x);
    await become("supplier");
    await open(`/deals/${deal}`);
    await send("Share my name with them");
    await sees("Stop sharing my name");
    await hides("Alpine");
    await become("buyer");
    await open(`/deals/${deal}`);
    await sees("Lakeside Test Gold");
  });

  await step("messages go both ways", async () => {
    await open("/messages");
    await send("Send", { body: "Question from the buyer" });
    await sees("Question from the buyer");
    await become("admin");
    await open(`/admin/members/${idOf("Alpine Test Refinery")}`);
    await sees("Question from the buyer");
    await send("Send", { body: "Answer from the team" });
    await sees("Answer from the team");
    await become("buyer");
    await open("/messages");
    await sees("Answer from the team");
  });

  await step("records can be added by hand and invited later; a job can be followed", async () => {
    await become("admin");
    await open("/admin/members/new");
    await send("Add record", { type: "site", name: "Hillside Test Plant", email: "site@test.example" });
    await sees("private record only");
    await send("Create their login");
    await sees("site@test.example");
    await open("/admin/jobs/new");
    await send("Open job", { title: "Test batch", client: String(idOf("Lakeside Test Gold")), site: String(idOf("Hillside Test Plant")), note: "Received and weighed" });
    await until(`/^\\/admin\\/jobs\\/\\d+$/.test(location.pathname)`, "the new job");
    await send("Save update", { stage: "sampling", note: "Samples sealed" });
    await sees("Samples sealed");
    await become("supplier");
    await open("/operations/1");
    await sees("Samples sealed");
    await hides("Hillside");
    await become("nobody");
    const p = pass();
    await open(link("site@test.example"));
    await send("Save password", { password: p, again: p });
    await at("/login");
    await send("Sign in", { email: "site@test.example", password: p });
    await at("/dashboard");
  });

  await step("staff can work but not manage logins; a login can be turned off", async () => {
    await become("admin");
    await open("/admin/team");
    await send("Add", { name: "Test Helper", email: "helper@test.example", role: "staff" });
    await sees("Copy the invitation link");
    await become("nobody");
    const p = pass();
    await open(link("helper@test.example"));
    await send("Save password", { password: p, again: p });
    await at("/login");
    await send("Sign in", { email: "helper@test.example", password: p });
    await at("/mfa");
    await until(`!!document.querySelector(".qr")`, "setup");
    await send("Turn on", { code: await code("helper@test.example") });
    await at("/admin");
    await remember("helper");
    await open("/admin/team");
    await until(`!document.body.innerText.includes("Last sign-in")&&document.body.innerText.length>20`,"the not-found page");
    await hides("Add someone to the team");
    await become("admin");
    await open("/admin/team");
    await js(`[...document.querySelectorAll("tr")].find(r=>r.innerText.includes("helper@test.example")).querySelector('button[value="toggle"]').click()`);
    await sees("Login off");
    await become("helper");
    await open("/admin");
    await at("/login");
  });

  await step("a forgotten password can be replaced; other devices are signed out", async () => {
    await open("/forgot");
    await send("Send the link", { email: "buyer@test.example" });
    await sees("a link is on its way");
    const p = pass();
    await open(link("buyer@test.example"));
    await send("Save password", { password: p, again: p });
    await at("/login");
    await become("buyer");
    await open("/dashboard");
    await at("/login");
    await signIn("buyer", "buyer@test.example", p);
  });

  await step("suspending a member closes their access", async () => {
    await become("admin");
    await open(`/admin/members/${idOf("Alpine Test Refinery")}`);
    await send("Suspend");
    await sees("note the reason");
  }).catch(async (e) => {
    // The browser itself may insist on the reason first, which is just as good.
    if (!/Not filled in: reason/.test(e.message)) throw e;
  });
  await step("a suspended member can only read their status", async () => {
    await send("Suspend", { reason: "Test" });
    await sees("Restore membership");
    await become("buyer");
    await open(`/deals/${deal}`);
    await at("/dashboard");
    await sees("paused");
  });

  await step("repeated wrong passwords are blocked", async () => {
    await become("nobody");
    await open("/login");
    for (let i = 0; i < 8; i++) {
      await send("Sign in", { email: "supplier@test.example", password: "wrong password " + i });
      await until(`document.querySelector('[aria-disabled="false"]') && (${has("don't match")} || ${has("Too many")})`, "an answer");
      for (let k = 0; k < 60 && db.prepare("SELECT count(*) n FROM attempts WHERE key='login:supplier@test.example'").get().n <= i; k++) await wait(50);
    }
    await send("Sign in", { email: "supplier@test.example", password: secret.supplier });
    await sees("Too many tries");
  });

  await step("everything above was recorded, and a backup can be opened", async () => {
    const seen = db.prepare("SELECT DISTINCT action FROM audit").all().map((x) => x.action).join("|");
    for (const a of ["Applied", "Signed in", "Failed sign-in", "Viewed a record", "Status: Approved", "Shared an anonymous summary", "Opened a deal", "Turned a login off", "Chose a new password"]) assert.ok(seen.includes(a), a);
    const out = execFileSync(process.execPath, [path.join(root, "scripts/backup.mjs")], { env: { ...env, PORTAL_BACKUPS: path.join(tmp, "backups") }, encoding: "utf8" });
    assert.match(out, /complete and checked/);
  });
  const real = problems.filter((p) => !/404/.test(p));
  assert.deepEqual(real, [], "errors in the browser");
  assert.ok(!/⨯|Error:/.test(log), log);
  console.log(`\nAll ${steps.length} parts of the journey passed.`);
} catch (e) {
  failed = true;
  console.error(`✖ after “${steps.at(-1)}”:`, e.message, problems);
} finally {
  db?.close();
  ws?.close();
  server.kill();
  browser.kill();
  await wait(800);
  try { fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {}
  process.exit(failed ? 1 : 0);
}
