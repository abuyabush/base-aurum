// A demonstration copy with made-up members, for looking around on this
// computer. Uses its own database (data/demo), never the real one.
//   npm run demo            start it
//   npm run demo -- --fresh start again with new example data
import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { dataDir, open } from "./open.mjs";

const dir = dataDir("demo");
if (process.argv.includes("--fresh")) fs.rmSync(dir, { recursive: true, force: true });
const db = open("demo");
if (!db.prepare("SELECT 1 FROM users").get()) seed();
if (!db.prepare("SELECT 1 FROM audit WHERE action='Example visits created'").get()) visits();
db.close();
if (process.argv.includes("--seed-only")) process.exit();

const root = path.resolve(import.meta.dirname, "..");
spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "dev", "-p", process.env.PORT || "3101", "-H", "127.0.0.1"], {
  cwd: root, stdio: "inherit", env: { ...process.env, PORTAL_DEMO: "1" },
}).on("exit", (c) => process.exit(c ?? 0));

function seed() {
  const ago = (d, h = 0) => new Date(Date.now() - d * 86_400_000 - h * 3_600_000).toISOString();
  const add = (table, row) => {
    const k = Object.keys(row);
    return Number(db.prepare(`INSERT INTO ${table}(${k}) VALUES(${k.map(() => "?")})`).run(...Object.values(row)).lastInsertRowid);
  };
  const member = (type, name, contact, country, status, d, profile, about, extra = {}) =>
    add("members", { type, name, contact, email: `${contact.split(" ")[0].toLowerCase()}@${type}.example`, phone: "+254 700 000 000", country, about, status, profile: JSON.stringify(profile), created_at: ago(d), submitted_at: status === "new" ? null : ago(d - 1), approved_at: status === "approved" ? ago(d - 6) : null, ...extra });
  const user = (role, name, email, member_id = null) => add("users", { role, name, email, member_id, created_at: ago(40), last_login: ago(1) });
  const owners = { reg: "EXAMPLE-0001", address: "Example Street 1", owners: "Example Person, 100%" };

  const admin = user("admin", "Example Administrator", "admin@demo.example");
  const staff = user("staff", "Example Staff", "staff@demo.example");
  const m = {
    buyer: member("buyer", "Example Refining AG", "Lena Example", "Switzerland", "approved", 32, { ...owners, mandate: "Buying for our own refinery.", business: "Refiner", compliance: "OECD guidance and our own supplier policy." }, "A refinery looking for documented doré from East Africa."),
    supplier: member("supplier", "Example Lake Traders", "Otieno Example", "Kenya", "approved", 30, { ...owners, authority: "Licensed dealer (example).", origin: "Kenya, Migori", materials: "Doré" }, "We buy from licensed small-scale miners and want steady buyers."),
    mine: member("mine", "Example Hills Mining", "Amina Example", "Tanzania", "approved", 28, { ...owners, licence: "Example licence, valid to 2028", minerals: "Gold", region: "Geita", status: "Operating", capacity: "About 200 tonnes of ore a month" }, "Small mine looking for a processing partner."),
    site: member("site", "Example Leaching Works", "Joseph Example", "Kenya", "approved", 27, { ...owners, role: "Owner and operator", permits: "Example permits", process: "CIL", throughput: "20 tonnes a day", region: "Migori" }, "Processing site with spare capacity."),
    investor: member("investor", "Example Capital Partners", "Daniel Example", "United Kingdom", "approved", 25, { ...owners, mandate: "Private investment in African infrastructure.", jurisdiction: "United Kingdom", qualification: "Institutional" }, "We invest in processing and infrastructure."),
    service: member("service", "Example Assay Laboratory", "Grace Example", "Uganda", "approved", 24, { ...owners, credentials: "Example accreditation", geography: "Uganda, Kenya", insurance: "Yes", references: "" }, "Independent assay laboratory."),
    applicant: member("supplier", "Example River Cooperative", "Peter Example", "Uganda", "review", 3, { ...owners, authority: "Cooperative permit (example)", origin: "Uganda, Busia", materials: "Gold-bearing ore" }, "A cooperative of small-scale miners."),
  };
  member("buyer", "Example Bullion Trading", "Sara Example", "United Arab Emirates", "new", 1, {}, "Bullion dealer interested in longer-term supply.");
  for (const [k, name] of [["buyer", "Lena Example"], ["supplier", "Otieno Example"], ["mine", "Amina Example"], ["site", "Joseph Example"], ["investor", "Daniel Example"], ["service", "Grace Example"], ["applicant", "Peter Example"]])
    user("member", name, `${name.split(" ")[0].toLowerCase()}@${k}.demo.example`, m[k]);

  const CHECKS = {
    mine: "identity ownership contact licence origin environment sanctions", supplier: "identity ownership contact authority origin sanctions",
    site: "identity ownership contact licence environment sanctions", buyer: "identity ownership contact mandate sanctions",
    investor: "identity ownership contact mandate funds sanctions", service: "identity ownership contact licence references sanctions",
  };
  for (const [t, list] of Object.entries(CHECKS))
    for (const key of list.split(" ")) add("checks", { member_id: m[t], key, status: "passed", note: "Example note: what was checked and how.", by_id: staff, at: ago(20) });
  add("checks", { member_id: m.applicant, key: "identity", status: "passed", note: "Example note.", by_id: staff, at: ago(1) });

  const listing = (k, kind, title, data, status, summary, d) => add("listings", { member_id: m[k], kind, title, data: JSON.stringify(data), status, summary, created_at: ago(d), updated_at: ago(d) });
  const supply = listing("supplier", "supply", "Doré, monthly supply", { material: "Doré", region: "Kenya, Migori", quantity: "Example quantity", assay: "Yes", seeking: "Sell", details: "" }, "open", "A licensed dealer in Kenya can offer doré regularly, with assay reports available.", 18);
  listing("buyer", "requirement", "Doré for refining", { material: "Doré", grade: "Example grade", quantity: "Example quantity", frequency: "Monthly", destination: "Switzerland", details: "Full origin documents needed." }, "open", "A European refinery is looking for regular doré with complete origin documents.", 17);
  const project = listing("mine", "project", "Ore processing and new equipment", { mineral: "Gold", region: "Tanzania, Geita", seeking: "More than one", stage: "Operating", details: "" }, "open", "An operating gold mine in Tanzania is looking for a processing partner and investment in equipment.", 16);
  listing("site", "capacity", "Spare CIL capacity", { process: "CIL", region: "Kenya, Migori", available: "Example capacity", material: "Gold-bearing ore", terms: "" }, "open", "A processing site in western Kenya has CIL capacity available.", 15);
  listing("investor", "interest", "Processing plants in East Africa", { seeking: "Processing plants", region: "Kenya, Tanzania", range: "Example range", details: "" }, "open", "An investor is interested in processing plants in East Africa.", 14);
  listing("service", "service", "Independent assay", { service: "Laboratory and assay", region: "Uganda, Kenya", details: "Fire assay and sampling support." }, "open", "An independent laboratory offers assay and sampling support.", 13);
  listing("applicant", "supply", "Ore from member miners", { material: "Gold-bearing ore", region: "Uganda, Busia", quantity: "Example quantity", assay: "No", seeking: "Have processed", details: "" }, "submitted", "", 2);
  add("shares", { listing_id: supply, member_id: m.buyer, status: "interested", note: "Please arrange a meeting.", by_id: staff, at: ago(12), answered_at: ago(11) });
  add("shares", { listing_id: project, member_id: m.investor, status: "shared", by_id: staff, at: ago(2) });

  const deal = add("deals", { ref: "BA-EXAMPLE-01", title: "Doré supply, first shipment", status: "checks", owner_id: staff, created_at: ago(10), updated_at: ago(1) });
  add("deal_members", { deal_id: deal, member_id: m.supplier, label: "Party A" });
  add("deal_members", { deal_id: deal, member_id: m.buyer, label: "Party B", consent: 1, consent_at: ago(8) });
  for (const [title, done, due] of [["Introductory meeting", ago(9), null], ["Checks agreed", ago(5), null], ["Documents reviewed", null, new Date(Date.now() + 7 * 86_400_000).toISOString().slice(0, 10)], ["Terms agreed in writing", null, null]])
    add("milestones", { deal_id: deal, title, done_at: done, due });
  add("notes", { deal_id: deal, body: "Thank you both for a useful first meeting. We are now reviewing the origin documents.", shared: 1, by_id: staff, at: ago(4) });
  add("notes", { deal_id: deal, body: "Example of a private note that only staff can see.", shared: 0, by_id: staff, at: ago(4) });

  const job = add("jobs", { ref: "OP-EXAMPLE-01", title: "First ore batch", client_id: m.mine, site_id: m.site, stage: "processing", created_at: ago(8), updated_at: ago(1) });
  for (const [stage, note, d] of [["received", "Material received, weighed and recorded.", 8], ["sampling", "Samples taken and sealed.", 6], ["processing", "Leaching has started.", 1]])
    add("job_events", { job_id: job, stage, note, by_id: staff, at: ago(d) });

  const pdf = Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");
  const doc = (owner, kind, name, status, days, shared = 0) => {
    const file = randomUUID();
    fs.writeFileSync(path.join(dir, "files", file), pdf);
    add("documents", { ...owner, kind, name, file, mime: "application/pdf", size: pdf.length, sha256: createHash("sha256").update(pdf).digest("hex"), status, shared, expires: days === null ? null : new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10), by_id: staff, at: ago(9) });
  };
  doc({ member_id: m.supplier }, "Licence or permit", "example-licence.pdf", "accepted", 30);
  doc({ member_id: m.supplier }, "Assay report", "example-assay.pdf", "accepted", null);
  doc({ member_id: m.mine }, "Mining licence", "example-mining-licence.pdf", "accepted", 400);
  doc({ member_id: m.buyer }, "Company registration", "example-registration.pdf", "accepted", null);
  doc({ member_id: m.applicant }, "Licence or permit", "example-permit.pdf", "received", 200);
  doc({ deal_id: deal }, "Assay report", "example-shared-report.pdf", "accepted", null, 1);

  add("messages", { member_id: m.buyer, staff: 0, by_id: null, body: "When could we visit the site?", at: ago(3), read_at: ago(2) });
  add("messages", { member_id: m.buyer, staff: 1, by_id: staff, body: "We will suggest two dates this week.", at: ago(2) });
  add("notices", { user_id: admin, text: "Example River Cooperative is ready for review", href: `/admin/members/${m.applicant}`, at: ago(2) });
  add("audit", { at: ago(0), actor: "Demonstration", action: "Example data created" });
  console.log("Example data created.");
}

/** Three months of made-up visits, so Insights has something to show. */
function visits() {
  let seed = 7; // the same example every time
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const pick = (o) => { let r = rnd() * Object.values(o).reduce((a, b) => a + b); for (const [k, w] of Object.entries(o)) if ((r -= w) <= 0) return k; return Object.keys(o)[0]; };
  const V = db.prepare("INSERT INTO visits(id,app,at,last_at,source,country,device,member_id) VALUES(?,?,?,?,?,?,?,?)");
  const E = db.prepare("INSERT INTO events(visit,at,kind,path,label,value) VALUES(?,?,?,?,?,?)");
  const F = db.prepare("INSERT INTO feedback(at,app,path,score,found,comment,device,member_id) VALUES(?,?,?,?,?,?,?,?)");
  const NEXT = {
    "/": { "/services": 5, "/services/operations": 3, "/about": 4, "/process": 3, "/contact": 2, "/opportunity": 2, "": 7 },
    "/services": { "/services/operations": 4, "/services/trade": 5, "/services/network": 3, "/contact": 2, "": 3 },
    "/services/operations": { "/contact": 4, "/about": 2, "/process": 2, "": 4 }, "/services/trade": { "/contact": 5, "/about": 2, "": 4 },
    "/services/network": { "/contact": 3, "/services": 1, "": 3 }, "/about": { "/contact": 3, "/services": 3, "": 4 },
    "/process": { "/services": 2, "/contact": 1, "": 8 }, "/opportunity": { "/contact": 3, "/insights": 1, "": 4 }, "/insights": { "/": 1, "": 3 }, "/contact": { "/about": 1, "": 9 },
  };
  const SAID = [[5, "yes", "Clear and professional. It was easy to see how you work."], [4, "yes", ""], [4, "partly", "I would like more detail about renting a plant."], [2, "no", "I could not find which plants are available and when."], [5, "yes", ""], [3, "partly", "The film took long to open on my phone."], [4, "yes", "Good explanation of the process."], [2, "no", "The form did not accept my telephone number at first."], [5, "yes", ""], [4, "yes", ""]];
  const members = db.prepare("SELECT m.id FROM members m JOIN users u ON u.member_id=m.id WHERE m.status='approved'").all().map((m) => m.id);
  db.exec("BEGIN");
  let said = 0;
  for (let d = 95; d >= 0; d--) {
    for (let k = Math.round((4 + (95 - d) / 14) * (0.6 + rnd() * 0.9)); k > 0; k--) {
      const id = createHash("md5").update("site" + d + "." + k).digest("hex").slice(0, 24);
      let t = Date.now() - d * 86_400_000 - (1 + rnd() * 9) * 3_600_000;
      const at = () => new Date(t).toISOString();
      const device = pick({ Phone: 6, Computer: 4, Tablet: 1 }), start = at();
      const trail = [];
      let p = pick({ "/": 8, "/services/trade": 1, "/services/operations": 2, "/insights": 1, "/contact": 1 });
      V.run(id, "site", start, start, pick({ Google: 6, "Typed in or not known": 4, WhatsApp: 3, LinkedIn: 2, Facebook: 1 }), pick({ Kenya: 7, "United Arab Emirates": 3, Tanzania: 2, Uganda: 2, Switzerland: 1, India: 1, "United Kingdom": 1 }), device, null);
      if (rnd() < 0.03) E.run(id, at(), "missing", "/services/leasing", "", 0);
      while (p && trail.length < 7) {
        trail.push(p);
        E.run(id, at(), "view", p, "", 0);
        if (trail.length === 1) E.run(id, at(), "load", p, "", Math.round((p === "/" && device === "Phone" ? 3400 : 1300) * (0.7 + rnd() * 0.9)));
        const s = Math.round(8 + rnd() * (p === "/process" ? 40 : 75));
        t += s * 1000;
        if (p === "/process" && device === "Phone" && rnd() < 0.12) E.run(id, at(), "stuck", p, "Next stage", 0);
        if (p === "/contact") {
          if (rnd() < 0.55) {
            E.run(id, at(), "form-start", p, "Contact form", 0);
            if (rnd() < 0.3) E.run(id, at(), "form-problem", p, "Contact form: Please choose an enquiry type.", 0);
            if (rnd() < 0.45) E.run(id, at(), "form-sent", p, "Contact form", 0);
          } else if (rnd() < 0.3) E.run(id, at(), "contact", p, pick({ WhatsApp: 4, Email: 2, Telephone: 1 }), 0);
        }
        E.run(id, at(), "time", p, String(Math.round((p === "/process" ? 25 : 45) + rnd() * 40)), s);
        const n = pick(NEXT[p]);
        if (n) E.run(id, at(), "click", p, { "/contact": "Start a conversation", "/services": "Services", "/about": "About us", "/process": "Process" }[n] ?? "Read more", 0);
        p = n;
      }
      db.prepare("UPDATE visits SET last_at=? WHERE id=?").run(at(), id);
      if (rnd() < 0.06) { const [a, b, c] = SAID[said++ % SAID.length]; F.run(at(), "site", trail.at(-1), a, b, c, device, null); }
    }
    for (const m of members.slice(0, -1)) {
      if (rnd() > 0.22) continue;
      const id = createHash("md5").update("in" + d + "." + m).digest("hex").slice(0, 24);
      let t = Date.now() - d * 86_400_000 - (1 + rnd() * 9) * 3_600_000;
      const at = () => new Date(t).toISOString(), start = at();
      V.run(id, "portal", start, start, "Typed in or not known", pick({ Kenya: 4, Tanzania: 1, Switzerland: 1 }), pick({ Phone: 5, Computer: 5 }), m);
      for (const p of ["/login", "/dashboard", ...["/opportunities", "/documents", "/deals", "/messages", "/submissions"].filter(() => rnd() < 0.4)]) {
        E.run(id, at(), "view", p, "", 0);
        if (p === "/login" && rnd() < 0.12) E.run(id, at(), "form-problem", p, "Sign in: The email address and password don't match.", 0);
        const s = Math.round(6 + rnd() * 60);
        t += s * 1000;
        E.run(id, at(), "time", p, String(Math.round(60 + rnd() * 40)), s);
      }
      if (rnd() < 0.05) F.run(at(), "portal", "/dashboard", 3 + Math.floor(rnd() * 3), "yes", "", "Computer", m);
    }
  }
  db.prepare("INSERT INTO audit(at,actor,action) VALUES(?,?,?)").run(new Date().toISOString(), "Demonstration", "Example visits created");
  db.exec("COMMIT");
  console.log("Example visits created.");
}
