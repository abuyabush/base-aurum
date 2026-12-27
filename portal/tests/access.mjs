// Checks who can open what, against a running demonstration copy:
//   npm run demo        (in one window)
//   npm test            (in another)
import assert from "node:assert/strict";
import { after, describe, test } from "node:test";
import { hashToken, hashPassword, checkPassword, checkTotp, newToken, newTotpSecret, totpAt } from "../lib/crypto.mjs";
import { open } from "../scripts/open.mjs";

const BASE = process.env.BASE || "http://localhost:3101";
const db = open("demo");
const made = [];
after(() => {
  for (const h of made) db.prepare("DELETE FROM sessions WHERE hash=?").run(h);
  db.close();
});
function session(userId, mfa = 1, hours = 1) {
  const t = newToken();
  const now = new Date().toISOString();
  db.prepare("INSERT INTO sessions(hash,user_id,mfa,created_at,seen_at,expires_at) VALUES(?,?,?,?,?,?)").run(hashToken(t), userId, mfa, now, now, new Date(Date.now() + hours * 3.6e6).toISOString());
  made.push(hashToken(t));
  return `ba-demo=${t}`;
}
const get = async (path, cookie = "") => {
  const r = await fetch(BASE + path, { headers: { cookie }, redirect: "manual" });
  return { status: r.status, to: r.headers.get("location") ?? "", body: await r.text(), headers: r.headers };
};
const user = (where) => db.prepare(`SELECT u.*,m.name org FROM users u LEFT JOIN members m ON m.id=u.member_id WHERE ${where}`).get();
const admin = user("u.role='admin'"), staff = user("u.role='staff'");
const by = (t, s = "approved") => user(`m.type='${t}' AND m.status='${s}'`);
const supplier = by("supplier"), buyer = by("buyer"), site = by("site"), applicant = by("supplier", "review");
const TYPES = ["mine", "supplier", "site", "buyer", "investor", "service"];
const MEMBER = ["/dashboard", "/profile", "/documents", "/submissions", "/submissions/new", "/opportunities", "/deals", "/operations", "/messages", "/account"];
const deal = db.prepare("SELECT id FROM deals").get().id, job = db.prepare("SELECT id FROM jobs").get().id;
const ADMIN = ["/admin", "/admin/members", "/admin/messages", "/admin/messages?group", "/admin/members/new", `/admin/members/${supplier.member_id}`, "/admin/listings", "/admin/listings/1", "/admin/deals", "/admin/deals/new", `/admin/deals/${deal}`, "/admin/jobs", "/admin/jobs/new", `/admin/jobs/${job}`, "/admin/documents", "/admin/activity"];
const ONLY_ADMIN = ["/admin/team", "/admin/emails", "/admin/export", "/admin/insights", "/admin/insights?app=portal&period=90", "/admin/insights?from=2026-13-45&to=x", "/admin/insights/download"];

describe("access", { concurrency: 4 }, () => {
test("visitors only reach the public pages", async () => {
  for (const p of ["/login", "/demo", "/apply", "/apply/buyer", "/forgot", "/privacy"]) assert.equal((await get(p)).status, 200, p);
  for (const p of [...MEMBER, ...ADMIN, "/admin/team", "/admin/emails"]) {
    const r = await get(p);
    assert.ok(r.to.endsWith("/login") || /NEXT_REDIRECT;[^"]*\/login/.test(r.body), p);
    assert.ok(!r.body.includes(supplier.org) && !r.body.includes("Sign out"), p);
  }
  for (const p of ["/files/1", "/admin/export"]) assert.equal((await get(p)).status, 404, p);
});

test("a made-up or expired session gets nothing", async () => {
  for (const c of ["ba-demo=nonsense", session(admin.id, 1, -1)]) assert.ok(!(await get("/admin", c)).body.includes("Sign out"));
});

test("a session waiting for its second step gets nothing", async () => {
  const c = session(admin.id, 0);
  for (const p of ["/admin", "/account"]) assert.ok(!(await get(p, c)).body.includes("Sign out"), p);
  assert.equal((await get("/files/1", c)).status, 404);
  assert.equal((await get("/admin/export", c)).status, 404);
});

test("staff and administrators reach their pages", async () => {
  for (const u of [admin, staff]) {
    const c = session(u.id);
    for (const p of ADMIN) assert.equal((await get(p, c)).status, 200, `${u.role} ${p}`);
    for (const p of ONLY_ADMIN) assert.equal((await get(p, c)).status, u.role === "admin" ? 200 : 404, `${u.role} ${p}`);
  }
});

test("every kind of member has a working dashboard and no staff pages", async () => {
  for (const t of TYPES) {
    const u = by(t), c = session(u.id);
    for (const p of MEMBER) assert.equal((await get(p, c)).status, 200, `${t} ${p}`);
    for (const p of [...ADMIN, ...ONLY_ADMIN]) {
      const r = await get(p, c);
      assert.equal(r.status, 404, `${t} ${p}`);
    }
  }
});

test("visit counts come only from our own pages, and only well formed", async () => {
  const count = () => db.prepare("SELECT count(*) n FROM events").get().n;
  const id = newToken().replace(/[^0-9a-f]/gi, "").toLowerCase().padEnd(24, "0").slice(0, 24);
  const good = { visit: id, zone: "site", events: [{ kind: "view", path: "/about", label: "me@example.com +254 700 000 000", value: 1 }] };
  const send = async (body, headers = {}) => (await fetch(BASE + "/pulse", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body), headers: { origin: "http://localhost:3100", "user-agent": "Mozilla/5.0 Test", ...headers } })).status;
  const n = count();
  assert.equal(await send(good, { origin: "https://evil.example" }), 403);
  assert.equal(await send("not json"), 400);
  assert.equal(await send({ ...good, visit: "'; DROP TABLE visits" }), 400);
  assert.equal(await send("x".repeat(20_000)), 413);
  assert.equal(await send(good, { "user-agent": "Googlebot" }), 204);
  assert.equal(await send({ ...good, events: [{ kind: "secret", path: "/a" }, { kind: "view", path: "javascript:x" }] }), 204);
  assert.equal(await send(good, { origin: BASE, cookie: session(admin.id) }), 204, "staff");
  assert.equal(await send({ zone: "site", feedback: { score: 9, path: "/" } }), 400);
  assert.equal(count(), n, "none of these were kept");
  assert.equal(await send(good), 204);
  const e = db.prepare("SELECT * FROM events WHERE visit=?").get(id);
  assert.equal(e.label, "[email] [number]");
  db.prepare("DELETE FROM visits WHERE id=?").run(id);
  assert.equal(count(), n);
});

test("applicants cannot see opportunities, deals or operations", async () => {
  const c = session(applicant.id);
  for (const p of ["/opportunities", "/deals", `/deals/${deal}`, "/operations", `/operations/${job}`]) {
    const r = await get(p, c);
    assert.ok(r.to.endsWith("/dashboard") || r.body.includes("NEXT_REDIRECT"), p);
  }
});

test("a member never sees another member's name without consent", async () => {
  const names = db.prepare("SELECT id,name,contact,email FROM members").all();
  const consent = new Set(db.prepare("SELECT member_id FROM deal_members WHERE consent=1").all().map((x) => x.member_id));
  for (const t of TYPES) {
    const u = by(t), c = session(u.id);
    const pages = [...MEMBER, ...db.prepare("SELECT deal_id FROM deal_members WHERE member_id=?").all(u.member_id).map((d) => `/deals/${d.deal_id}`), ...db.prepare("SELECT id FROM jobs WHERE client_id=? OR site_id=?").all(u.member_id, u.member_id).map((j) => `/operations/${j.id}`)];
    for (const p of pages) {
      const { body } = await get(p, c);
      for (const n of names) {
        if (n.id === u.member_id) continue;
        if (!(consent.has(n.id) && p.startsWith("/deals/"))) assert.ok(!body.includes(n.name), `${t} saw ${n.name} on ${p}`);
        assert.ok(!body.includes(n.contact) && !body.includes(n.email), `${t} saw the contact of ${n.name} on ${p}`);
      }
      assert.ok(!body.includes("only staff can see"), `private note on ${p}`);
    }
  }
});

test("opportunities carry only the summary", async () => {
  const { body } = await get("/opportunities", session(buyer.id));
  assert.ok(body.includes("licensed dealer in Kenya"));
  for (const secret of ["Doré, monthly supply", "Example quantity", supplier.org]) assert.ok(!body.includes(secret), secret);
});

test("deals, jobs and documents belong to their members", async () => {
  assert.equal((await get(`/deals/${deal}`, session(site.id))).status, 404);
  assert.equal((await get(`/operations/${job}`, session(buyer.id))).status, 404);
  const cs = session(supplier.id), cb = session(buyer.id), ci = session(site.id);
  for (const d of db.prepare("SELECT * FROM documents").all()) {
    const inDeal = !!d.deal_id && d.shared;
    assert.equal((await get(`/files/${d.id}`, cs)).status, d.member_id === supplier.member_id || inDeal ? 200 : 404, `supplier ${d.name}`);
    assert.equal((await get(`/files/${d.id}`, cb)).status, d.member_id === buyer.member_id || inDeal ? 200 : 404, `buyer ${d.name}`);
    assert.equal((await get(`/files/${d.id}`, ci)).status, d.member_id === site.member_id ? 200 : 404, `site ${d.name}`);
  }
  const f = await get(`/files/${db.prepare("SELECT id FROM documents WHERE member_id=?").get(supplier.member_id).id}`, cs);
  assert.match(f.headers.get("content-disposition"), /^attachment/);
  assert.match(f.headers.get("cache-control"), /no-store/);
});

});

test("losing approval closes access at once", async () => {
  const c = session(buyer.id);
  const file = db.prepare("SELECT id FROM documents WHERE deal_id IS NOT NULL").get().id;
  db.prepare("UPDATE members SET status='suspended' WHERE id=?").run(buyer.member_id);
  try {
    assert.ok(!(await get(`/deals/${deal}`, c)).body.includes("Who is involved"));
    assert.equal((await get(`/files/${file}`, c)).status, 404);
  } finally {
    db.prepare("UPDATE members SET status='approved' WHERE id=?").run(buyer.member_id);
  }
});

test("the activity record cannot be changed", () => {
  assert.throws(() => db.prepare("UPDATE audit SET action='x'").run(), /cannot be changed/);
  assert.throws(() => db.prepare("DELETE FROM audit").run(), /cannot be deleted/);
});

test("security headers are set", async () => {
  const { headers } = await get("/login");
  assert.match(headers.get("content-security-policy"), /frame-ancestors 'none'/);
  assert.equal(headers.get("x-content-type-options"), "nosniff");
  assert.match(headers.get("x-robots-tag"), /noindex/);
});

test("passwords and codes", async () => {
  const h = await hashPassword("a few unrelated words");
  assert.ok(await checkPassword("a few unrelated words", h));
  assert.ok(!(await checkPassword("something else", h)) && !(await checkPassword("x", undefined)) && !(await checkPassword("", "")));
  // Published test value from RFC 6238 (last six digits).
  assert.equal(totpAt("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ", 1), "287082");
  const s = newTotpSecret(), now = Date.now(), step = checkTotp(s, totpAt(s, Math.floor(now / 30000)), 0, now);
  assert.ok(step > 0);
  assert.equal(checkTotp(s, totpAt(s, step), step, now), 0, "a code works once");
});
