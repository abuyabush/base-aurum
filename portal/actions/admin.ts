"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { endOtherSessions, passwordLink, requireAdmin, requireStaff, setView } from "@/lib/auth";
import { all, now, one, run, tx } from "@/lib/db";
import { saveDocument } from "@/lib/files";
import { id, isDay, isEmail, text } from "@/lib/form";
import { mailReady, nudge, sendMail } from "@/lib/mail";
import { CHECK_STATUS, DEAL_DOCS, DEAL_STATUS, FIRST_STEPS, isType, JOB_STAGES, KINDS, LISTING_STATUS, MEMBER_STATUS, readFields, TYPES } from "@/lib/model";
import { audit, checksDone, getMember, memberUsers, nextRef, notify, notifyMember } from "@/lib/records";
import type { Deal, Doc, FormState, Job, Listing, Member, User } from "@/lib/types";

const refresh = () => revalidatePath("/", "layout");
const GONE: FormState = { error: "That record no longer exists." };

/* ---------------- members ---------------- */

/** Adds a record by hand. No login is created until someone is invited. */
export async function addMember(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const type = text(f, "type");
  const name = text(f, "name");
  const email = text(f, "email").toLowerCase();
  if (!isType(type) || !name) return { error: "Please choose a category and enter a name." };
  if (email && !isEmail(email)) return { error: "Please check the email address." };
  const r = run(
    "INSERT INTO members(type,name,contact,email,phone,country,about,source,own,created_at) VALUES(?,?,?,?,?,?,?,'staff',?,?)",
    type, name, text(f, "contact"), email, text(f, "phone", 60), text(f, "country", 80), text(f, "about", 2000), f.get("own") === "1" ? 1 : 0, now());
  await audit(me, "Added a record", `member:${r.id}`, name);
  redirect(`/admin/members/${r.id}`);
}

export async function editMember(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const m = getMember(id(f, "id"));
  if (!m) return GONE;
  const name = text(f, "name");
  const email = text(f, "email").toLowerCase();
  if (!name) return { error: "Please enter a name." };
  if (email && !isEmail(email)) return { error: "Please check the email address." };
  // Staff may save a part-filled profile, so nothing here is compulsory.
  const { data, error } = readFields(TYPES[m.type].profile.map((x) => ({ ...x, required: false })), f, "p_");
  if (error) return { error };
  run("UPDATE members SET name=?,contact=?,email=?,phone=?,country=?,about=?,profile=? WHERE id=?",
    name, text(f, "contact"), email, text(f, "phone", 60), text(f, "country", 80), text(f, "about", 2000), JSON.stringify(data), m.id);
  await audit(me, "Edited a record", `member:${m.id}`, name);
  refresh();
  return { ok: "Saved." };
}

export async function setCheck(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const m = getMember(id(f, "id"));
  const key = text(f, "key");
  const status = text(f, "status");
  if (!m || !TYPES[m.type].checks.includes(key) || !Object.hasOwn(CHECK_STATUS, status)) return GONE;
  const note = text(f, "note", 1000);
  if (status !== "open" && !note) return { error: "Please note what you checked, and how." };
  run(`INSERT INTO checks(member_id,key,status,note,by_id,at) VALUES(?,?,?,?,?,?)
       ON CONFLICT(member_id,key) DO UPDATE SET status=excluded.status,note=excluded.note,by_id=excluded.by_id,at=excluded.at`,
    m.id, key, status, note, me.id, now());
  await audit(me, `Check: ${key} — ${CHECK_STATUS[status as keyof typeof CHECK_STATUS]}`, `member:${m.id}`, note);
  refresh();
  return { ok: "Recorded." };
}

export async function setMemberStatus(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const m = getMember(id(f, "id"));
  const to = text(f, "to");
  if (!m || !Object.hasOwn(MEMBER_STATUS, to) || to === "new") return GONE;
  if (to === "approved" && !checksDone(m)) return { error: "Every check must be passed or marked not applicable before approval." };
  const reason = text(f, "reason", 1000);
  if ((to === "declined" || to === "suspended") && !reason) return { error: "Please note the reason. Only staff can see it." };
  run("UPDATE members SET status=?,approved_at=CASE WHEN ?='approved' THEN ? ELSE approved_at END,approved_by=CASE WHEN ?='approved' THEN ? ELSE approved_by END WHERE id=?",
    to, to, now(), to, me.id, m.id);
  await audit(me, `Status: ${MEMBER_STATUS[to]}`, `member:${m.id}`, reason);
  if (to === "approved") {
    notifyMember(m.id, "Your membership has been approved", "/dashboard");
    for (const u of memberUsers(m.id)) await sendMail(u.email, "Your Base Aurum membership is approved", "Your application has been approved. Sign in to see your dashboard.");
  } else notifyMember(m.id, "Your membership status has changed", "/dashboard");
  refresh();
  return { ok: `Status changed to “${MEMBER_STATUS[to]}”.` };
}

export async function inviteMember(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const m = getMember(id(f, "id"));
  if (!m) return GONE;
  if (!isEmail(m.email)) return { error: "Add an email address to this record first." };
  if (one("SELECT 1 FROM users WHERE member_id=?", m.id)) return { error: "This member already has a login." };
  if (one("SELECT 1 FROM users WHERE email=?", m.email)) return { error: "That email address already belongs to another login." };
  const u = run("INSERT INTO users(email,name,role,member_id,created_at) VALUES(?,?,'member',?,?)", m.email, m.contact || m.name, m.id, now());
  await sendMail(m.email, "Your Base Aurum account", `Base Aurum has opened a private account for ${m.name}. Use this link within seven days to choose your password:\n\n${passwordLink(u.id, 168)}`);
  await audit(me, "Invited to sign in", `member:${m.id}`, m.email);
  refresh();
  return { ok: mailReady() ? "Invitation sent." : "Invitation ready. An administrator can copy the link from Emails." };
}

export async function addNote(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const member = id(f, "member");
  const deal = id(f, "deal");
  const body = text(f, "body", 4000);
  if (!body) return { error: "Please write a note." };
  // Only a deal update can be shared; notes about a member are always private.
  const shared = deal && f.get("shared") === "1" ? 1 : 0;
  if (deal ? !one("SELECT 1 FROM deals WHERE id=?", deal) : !getMember(member)) return GONE;
  run("INSERT INTO notes(member_id,deal_id,body,shared,by_id,at) VALUES(?,?,?,?,?,?)", deal ? null : member, deal || null, body, shared, me.id, now());
  await audit(me, shared ? "Shared a deal update" : "Added a private note", deal ? `deal:${deal}` : `member:${member}`);
  if (shared) tellParties(deal, "There is an update on your deal");
  refresh();
  return { ok: "Saved." };
}

export async function reviewDocument(f: FormData) {
  const me = await requireStaff();
  const d = one<Doc>("SELECT * FROM documents WHERE id=?", id(f, "id"));
  const to = text(f, "to");
  if (!d || !["accepted", "rejected"].includes(to)) return;
  run("UPDATE documents SET status=? WHERE id=?", to, d.id);
  await audit(me, to === "accepted" ? "Accepted a document" : "Asked for another document", d.member_id ? `member:${d.member_id}` : `deal:${d.deal_id}`, d.name);
  if (d.member_id) notifyMember(d.member_id, to === "accepted" ? `“${d.name}” was accepted` : `Please send another copy of “${d.name}”`, "/documents");
  refresh();
}

export async function uploadStaffDocument(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const deal = id(f, "deal");
  const m = getMember(id(f, "member"));
  if (deal ? !one("SELECT 1 FROM deals WHERE id=?", deal) : !m) return GONE;
  const shared = !!deal && f.get("shared") === "1";
  const r = await saveDocument(f, deal ? { deal } : { member: m!.id }, deal ? DEAL_DOCS : TYPES[m!.type].documents, me.id, shared);
  if ("error" in r) return r;
  await audit(me, "Uploaded a document", deal ? `deal:${deal}` : `member:${m!.id}`, r.name);
  if (shared) tellParties(deal, "A document was added to your deal");
  refresh();
  return { ok: "Uploaded." };
}

/** Opens a member's own pages, to read only. Recorded every time. */
export async function openAccount(f: FormData) {
  const me = await requireStaff();
  const m = getMember(id(f, "id"));
  if (!m) return;
  await setView(m.id);
  await audit(me, "Opened a member's account", `member:${m.id}`, m.name);
  redirect("/dashboard");
}
export async function stopViewing(f: FormData) {
  await requireStaff();
  await setView(null);
  redirect(`/admin/members/${id(f, "id")}`);
}

/* ---------------- messages ---------------- */

/**
 * Puts a message in a member's account. They also get a short email, without
 * the message in it, unless an earlier one is still waiting to be read.
 */
function deliver(me: User, m: Member, body: string) {
  const waiting = one("SELECT 1 FROM messages WHERE member_id=? AND staff=1 AND read_at IS NULL", m.id);
  run("INSERT INTO messages(member_id,staff,by_id,body,at) VALUES(?,1,?,?,?)", m.id, me.id, body, now());
  notifyMember(m.id, "New message from Base Aurum", "/messages");
  return waiting ? [] : memberUsers(m.id).map((u) => u.email);
}
const tell = (emails: string[]) =>
  after(async () => {
    for (const e of emails) await nudge(e, "You have a message from Base Aurum", "There is a new message in your private account. Sign in to read it and reply:");
  });

export async function replyToMember(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const m = getMember(id(f, "id"));
  const body = text(f, "body", 4000);
  if (!m) return GONE;
  if (!body) return { error: "Please write a message." };
  if (!memberUsers(m.id).length) return { error: "They have no active login, so they could not read it." };
  tell(deliver(me, m, body));
  await audit(me, "Sent a message", `member:${m.id}`);
  refresh();
  return { ok: "Sent." };
}

/** An ordinary email, for people on your lists who have no login. */
export async function emailMember(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const m = getMember(id(f, "id"));
  const subject = text(f, "subject", 150).replace(/[\r\n]+/g, " ");
  const body = text(f, "body", 4000);
  if (!m) return GONE;
  if (!isEmail(m.email)) return { error: "Add an email address to this record first." };
  if (!subject || !body) return { error: "Please write a subject and a message." };
  if (!mailReady()) return { error: "Email is not connected yet, so nothing was sent." };
  if (!(await sendMail(m.email, subject, body))) return { error: "It could not be sent. An administrator can see why under Emails." };
  await audit(me, "Sent an email", `member:${m.id}`, subject);
  return { ok: `Sent to ${m.email}.` };
}

/** One message to several members. Each gets a private copy in their own account. */
export async function messageMany(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const body = text(f, "body", 4000);
  const to = text(f, "to");
  if (to !== "all" && !isType(to)) return { error: "Please choose who should get it." };
  if (!body) return { error: "Please write a message." };
  const list = all<Member>(
    `SELECT * FROM members m WHERE status='approved' ${to === "all" ? "" : "AND type=?"}
     AND EXISTS(SELECT 1 FROM users u WHERE u.member_id=m.id AND u.disabled=0)`, ...(to === "all" ? [] : [to]));
  if (!list.length) return { error: "Nobody in that group is approved and has a login yet." };
  if (f.get("sure") !== "yes") return { error: `This goes to ${list.length} ${list.length === 1 ? "member" : "members"}. Tick the box to confirm.` };
  tell(tx(() => list.flatMap((m) => deliver(me, m, body))));
  for (const m of list) await audit(me, "Sent a group message", `member:${m.id}`, isType(to) ? TYPES[to].plural : "All approved members");
  refresh();
  return { ok: `Sent to ${list.length} ${list.length === 1 ? "member" : "members"}.` };
}

/** Sends a test to the administrator, so problems show here and not with a member. */
export async function testEmail(_: FormState): Promise<FormState> {
  const me = await requireAdmin();
  if (!mailReady()) return { error: "Email is not connected yet." };
  if (!(await sendMail(me.email, "Base Aurum email is working", "This is a test from your admin console. Emails to members will come from this address."))) return { error: "It did not go out. The reason is shown in the list below." };
  await audit(me, "Sent a test email");
  refresh();
  return { ok: `Sent to ${me.email}.` };
}

/* ---------------- submissions and matching ---------------- */

export async function addListingFor(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const m = getMember(id(f, "member"));
  if (!m) return GONE;
  const kind = TYPES[m.type].kind;
  const title = text(f, "title", 120);
  if (!title) return { error: "Please give it a short title." };
  const { data, error } = readFields(KINDS[kind].fields, f, "p_");
  if (error) return { error };
  const r = run("INSERT INTO listings(member_id,kind,title,data,created_at,updated_at) VALUES(?,?,?,?,?,?)", m.id, kind, title, JSON.stringify(data), now(), now());
  await audit(me, `Added for a member: ${KINDS[kind].label}`, `listing:${r.id}`, title);
  redirect(`/admin/listings/${r.id}`);
}

export async function reviewListing(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const l = one<Listing>("SELECT * FROM listings WHERE id=?", id(f, "id"));
  const status = text(f, "status");
  if (!l || !Object.hasOwn(LISTING_STATUS, status)) return GONE;
  const summary = text(f, "summary", 2000);
  const m = getMember(l.member_id)!;
  if (status === "open" && !summary) return { error: "Write the anonymous summary first." };
  const leak = [m.name, m.contact, m.email, m.phone].find((x) => x.length > 3 && summary.toLowerCase().includes(x.toLowerCase()));
  if (leak) return { error: `The summary mentions “${leak}”. Please remove it so the member stays anonymous.` };
  run("UPDATE listings SET status=?,summary=?,updated_at=? WHERE id=?", status, summary, now(), l.id);
  await audit(me, `Submission: ${LISTING_STATUS[status]}`, `listing:${l.id}`, l.title);
  if (status !== l.status) notifyMember(l.member_id, `“${l.title}” is now ${LISTING_STATUS[status].toLowerCase()}`, "/submissions");
  refresh();
  return { ok: "Saved." };
}

export async function shareListing(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const l = one<Listing>("SELECT * FROM listings WHERE id=?", id(f, "id"));
  const m = getMember(id(f, "member"));
  if (!l || !m) return GONE;
  if (l.status !== "open" || !l.summary) return { error: "Make the submission active, with an anonymous summary, before sharing it." };
  if (m.status !== "approved") return { error: "Only approved members can be shown opportunities." };
  if (m.id === l.member_id) return { error: "This is the member's own submission." };
  if (!run("INSERT OR IGNORE INTO shares(listing_id,member_id,by_id,at) VALUES(?,?,?,?)", l.id, m.id, me.id, now()).changes) return { error: "Already shared with this member." };
  await audit(me, "Shared an anonymous summary", `listing:${l.id}`, `with ${m.name}`);
  notifyMember(m.id, "There is a new opportunity for you to look at", "/opportunities");
  refresh();
  return { ok: `Shared with ${m.name}.` };
}

/* ---------------- deals ---------------- */

function tellParties(deal: number, message: string) {
  for (const p of all<{ member_id: number }>("SELECT member_id FROM deal_members WHERE deal_id=?", deal)) notifyMember(p.member_id, message, `/deals/${deal}`);
}
const touchDeal = (deal: number) => run("UPDATE deals SET updated_at=? WHERE id=?", now(), deal);

export async function createDeal(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const title = text(f, "title", 120);
  if (!title) return { error: "Please give the deal a title. Members will see it, so avoid names." };
  const parties = [...new Set(f.getAll("party").map(Number))].map((n) => getMember(n)).filter((m) => m?.status === "approved");
  if (parties.length < 1) return { error: "Choose at least one approved member." };
  const named = parties.find((p) => title.toLowerCase().includes(p!.name.toLowerCase()));
  if (named) return { error: `The title mentions “${named.name}”. Please use a neutral title.` };
  const deal = tx(() => {
    const d = run("INSERT INTO deals(ref,title,owner_id,created_at,updated_at) VALUES(?,?,?,?,?)", nextRef("deals", "BA"), title, me.id, now(), now());
    parties.forEach((p, i) => run("INSERT INTO deal_members(deal_id,member_id,label) VALUES(?,?,?)", d.id, p!.id, `Party ${String.fromCharCode(65 + i)}`));
    for (const s of FIRST_STEPS) run("INSERT INTO milestones(deal_id,title) VALUES(?,?)", d.id, s);
    return d.id;
  });
  await audit(me, "Opened a deal", `deal:${deal}`, title);
  tellParties(deal, "A private deal record has been opened for you");
  redirect(`/admin/deals/${deal}`);
}

export async function updateDeal(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const d = one<Deal>("SELECT * FROM deals WHERE id=?", id(f, "id"));
  const status = text(f, "status");
  const owner = one<User>("SELECT * FROM users WHERE id=? AND role<>'member' AND disabled=0", id(f, "owner"));
  if (!d || !Object.hasOwn(DEAL_STATUS, status) || !owner) return GONE;
  run("UPDATE deals SET status=?,owner_id=?,updated_at=? WHERE id=?", status, owner.id, now(), d.id);
  await audit(me, `Deal: ${DEAL_STATUS[status]}`, `deal:${d.id}`, `Contact: ${owner.name}`);
  if (status !== d.status) tellParties(d.id, `Your deal is now “${DEAL_STATUS[status]}”`);
  if (owner.id !== d.owner_id && owner.id !== me.id) notify([owner.id], `You are now the contact for ${d.ref}`, `/admin/deals/${d.id}`);
  refresh();
  return { ok: "Saved." };
}

export async function addParty(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const deal = id(f, "id");
  const m = getMember(id(f, "member"));
  if (!one("SELECT 1 FROM deals WHERE id=?", deal) || m?.status !== "approved") return { error: "Choose an approved member." };
  // Labels are never reused, so an old letter cannot point at someone new.
  const used = all<{ label: string }>("SELECT label FROM deal_members WHERE deal_id=?", deal).map((x) => x.label.charCodeAt(6));
  const label = `Party ${String.fromCharCode(Math.max(64, ...used) + 1)}`;
  if (!run("INSERT OR IGNORE INTO deal_members(deal_id,member_id,label) VALUES(?,?,?)", deal, m.id, label).changes) return { error: "Already part of this deal." };
  touchDeal(deal);
  await audit(me, "Added a party to a deal", `deal:${deal}`, m.name);
  notifyMember(m.id, "A private deal record has been opened for you", `/deals/${deal}`);
  refresh();
  return { ok: `${m.name} added.` };
}

export async function addMilestone(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const deal = id(f, "id");
  const title = text(f, "title", 160);
  const due = text(f, "due", 10);
  if (!one("SELECT 1 FROM deals WHERE id=?", deal)) return GONE;
  if (!title) return { error: "Please describe the step." };
  if (due && !isDay(due)) return { error: "Please check the date." };
  run("INSERT INTO milestones(deal_id,title,due,shared) VALUES(?,?,?,?)", deal, title, due || null, f.get("private") === "1" ? 0 : 1);
  touchDeal(deal);
  await audit(me, "Added a step", `deal:${deal}`, title);
  refresh();
  return { ok: "Added." };
}

export async function changeMilestone(f: FormData) {
  const me = await requireStaff();
  const m = one<{ id: number; deal_id: number; title: string; done_at: string | null; shared: number }>("SELECT * FROM milestones WHERE id=?", id(f, "id"));
  if (!m) return;
  if (f.get("do") === "remove") {
    run("DELETE FROM milestones WHERE id=?", m.id);
    await audit(me, "Removed a step", `deal:${m.deal_id}`, m.title);
  } else {
    run("UPDATE milestones SET done_at=? WHERE id=?", m.done_at ? null : now(), m.id);
    await audit(me, m.done_at ? "Reopened a step" : "Completed a step", `deal:${m.deal_id}`, m.title);
    if (!m.done_at && m.shared) tellParties(m.deal_id, `Step completed: ${m.title}`);
  }
  touchDeal(m.deal_id);
  refresh();
}

/* ---------------- processing jobs ---------------- */

export async function createJob(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const title = text(f, "title", 120);
  const client = getMember(id(f, "client"));
  const site = getMember(id(f, "site"));
  if (!title || !client) return { error: "Please enter a title and choose the client." };
  if (site && site.type !== "site") return { error: "Please choose a processing site." };
  const job = tx(() => {
    const j = run("INSERT INTO jobs(ref,title,client_id,site_id,stage,created_at,updated_at) VALUES(?,?,?,?,'received',?,?)", nextRef("jobs", "OP"), title, client.id, site?.id ?? null, now(), now());
    run("INSERT INTO job_events(job_id,stage,note,by_id,at) VALUES(?,'received',?,?,?)", j.id, text(f, "note", 1000), me.id, now());
    return j.id;
  });
  await audit(me, "Opened a processing job", `job:${job}`, title);
  for (const m of [client, site]) if (m) notifyMember(m.id, "A processing job has been opened", `/operations/${job}`);
  redirect(`/admin/jobs/${job}`);
}

export async function updateJob(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireStaff();
  const j = one<Job>("SELECT * FROM jobs WHERE id=?", id(f, "id"));
  const stage = text(f, "stage");
  if (!j || !Object.hasOwn(JOB_STAGES, stage)) return GONE;
  const note = text(f, "note", 1000);
  if (stage === j.stage && !note) return { error: "Choose a new stage or write an update." };
  run("UPDATE jobs SET stage=?,updated_at=? WHERE id=?", stage, now(), j.id);
  run("INSERT INTO job_events(job_id,stage,note,by_id,at) VALUES(?,?,?,?,?)", j.id, stage, note, me.id, now());
  await audit(me, `Job: ${JOB_STAGES[stage]}`, `job:${j.id}`, note);
  for (const m of [j.client_id, j.site_id]) if (m) notifyMember(m, `${j.ref}: ${JOB_STAGES[stage]}`, `/operations/${j.id}`);
  refresh();
  return { ok: "Saved. The client and site can see this update." };
}

/* ---------------- staff accounts (administrators only) ---------------- */

export async function addStaff(_: FormState, f: FormData): Promise<FormState> {
  const me = await requireAdmin();
  const name = text(f, "name");
  const email = text(f, "email").toLowerCase();
  const role = f.get("role") === "admin" ? "admin" : "staff";
  if (!name || !isEmail(email)) return { error: "Please enter a name and a valid email address." };
  if (one("SELECT 1 FROM users WHERE email=?", email)) return { error: "That email address already has a login." };
  const u = run("INSERT INTO users(email,name,role,created_at) VALUES(?,?,?,?)", email, name, role, now());
  await sendMail(email, "Your Base Aurum staff account", `Use this link within two days to choose your password. You will then set up an authenticator app.\n\n${passwordLink(u.id, 48)}`);
  await audit(me, `Added ${role}`, `user:${u.id}`, email);
  refresh();
  return { ok: mailReady() ? "Invitation sent." : "Added. Copy the invitation link from Emails." };
}

export async function manageUser(f: FormData) {
  const me = await requireAdmin();
  const u = one<User>("SELECT * FROM users WHERE id=?", id(f, "id"));
  if (!u || u.id === me.id) return; // nobody can lock themselves out
  const what = text(f, "do");
  if (what === "toggle") {
    run("UPDATE users SET disabled=? WHERE id=?", u.disabled ? 0 : 1, u.id);
    endOtherSessions(u.id);
    await audit(me, u.disabled ? "Turned a login on" : "Turned a login off", `user:${u.id}`, u.email);
  } else if (what === "mfa") {
    run("UPDATE users SET totp='',totp_on=0 WHERE id=?", u.id);
    endOtherSessions(u.id);
    await audit(me, "Cleared two-step sign-in", `user:${u.id}`, u.email);
  } else if (what === "password") {
    await sendMail(u.email, "Choose a new Base Aurum password", `Use this link within two days to choose a new password:\n\n${passwordLink(u.id, 48)}`);
    await audit(me, "Sent a password link", `user:${u.id}`, u.email);
  }
  refresh();
}

/** Marks an email as passed on by hand and removes its link from the record. */
export async function markPassedOn(f: FormData) {
  const me = await requireAdmin();
  const m = one<{ recipient: string }>("SELECT recipient FROM outbox WHERE id=? AND sent_at IS NULL", id(f, "id"));
  if (!m) return;
  run("UPDATE outbox SET sent_at=?,body='',error='Passed on by hand' WHERE id=?", now(), id(f, "id"));
  await audit(me, "Passed on an email by hand", "", m.recipient);
  refresh();
}
