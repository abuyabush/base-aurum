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
