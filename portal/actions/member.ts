"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { allow, canEdit, requireMember, requireUser } from "@/lib/auth";
import { now, one, run } from "@/lib/db";
import { saveDocument } from "@/lib/files";
import { id, text } from "@/lib/form";
import { nudge } from "@/lib/mail";
import { KINDS, readFields, TYPES } from "@/lib/model";
import { audit, memberDeal, notifyStaff, profileDone } from "@/lib/records";
import type { FormState, Listing } from "@/lib/types";

const CLOSED: FormState = { error: "This account is not active. Please send us a message." };

export async function saveProfile(_: FormState, f: FormData): Promise<FormState> {
  const { user, member } = await requireMember();
  if (!canEdit(member)) return CLOSED;
  const c = { name: text(f, "name"), contact: text(f, "contact"), phone: text(f, "phone", 60), country: text(f, "country", 80), about: text(f, "about", 2000) };
  if (!c.name || !c.contact || !c.country) return { error: "Please fill in the organisation, contact name and country." };
  const { data, error } = readFields(TYPES[member.type].profile, f, "p_");
  if (error) return { error };
  run("UPDATE members SET name=?,contact=?,phone=?,country=?,about=?,profile=? WHERE id=?",
    c.name, c.contact, c.phone, c.country, c.about, JSON.stringify(data), member.id);
  await audit(user, "Updated profile", `member:${member.id}`);
  // Details that were already checked have changed, so staff should look again.
  if (member.status === "approved" || member.status === "review") notifyStaff(`${c.name} changed their profile`, `/admin/members/${member.id}`);
  revalidatePath("/", "layout");
  return { ok: "Saved." };
}

export async function submitForReview(): Promise<void> {
  const { user, member } = await requireMember();
  if (member.status !== "new" || !profileDone(member)) return;
  run("UPDATE members SET status='review',submitted_at=? WHERE id=?", now(), member.id);
  await audit(user, "Sent profile for review", `member:${member.id}`);
  notifyStaff(`${member.name} is ready for review`, `/admin/members/${member.id}`);
  revalidatePath("/", "layout");
}

export async function uploadOwnDocument(_: FormState, f: FormData): Promise<FormState> {
  const { user, member } = await requireMember();
  if (!canEdit(member)) return CLOSED;
  if (!allow(`upload:${user.id}`, 40, 60)) return { error: "Too many uploads. Please try again in an hour." };
  const r = await saveDocument(f, { member: member.id }, TYPES[member.type].documents, user.id);
  if ("error" in r) return r;
  await audit(user, "Uploaded a document", `member:${member.id}`, r.name);
  notifyStaff(`${member.name} uploaded a document`, `/admin/members/${member.id}#documents`);
  revalidatePath("/documents");
  return { ok: "Uploaded. We will review it." };
}

export async function addListing(_: FormState, f: FormData): Promise<FormState> {
  const { user, member } = await requireMember();
  if (!canEdit(member)) return CLOSED;
  if (!allow(`listing:${user.id}`, 30, 60)) return { error: "Too many submissions. Please try again later." };
  const kind = TYPES[member.type].kind;
  const title = text(f, "title", 120);
  if (!title) return { error: "Please give it a short title." };
  const { data, error } = readFields(KINDS[kind].fields, f, "p_");
  if (error) return { error };
  const r = run("INSERT INTO listings(member_id,kind,title,data,created_at,updated_at) VALUES(?,?,?,?,?,?)", member.id, kind, title, JSON.stringify(data), now(), now());
  await audit(user, `Submitted: ${KINDS[kind].label}`, `listing:${r.id}`, title);
  notifyStaff(`${member.name} submitted “${title}”`, `/admin/listings/${r.id}`);
  redirect("/submissions?sent=1");
}

export async function closeListing(f: FormData) {
  const { user, member } = await requireMember();
  const l = id(f, "id");
  if (run("UPDATE listings SET status='closed',updated_at=? WHERE id=? AND member_id=?", now(), l, member.id).changes) {
    await audit(user, "Closed a submission", `listing:${l}`);
    revalidatePath("/submissions");
  }
}

/** Yes or no to an anonymous summary we shared. Nobody's name is revealed. */
export async function answerShare(f: FormData) {
  const { user, member } = await requireMember(true);
  const l = id(f, "id");
  const answer = f.get("answer") === "interested" ? "interested" : "declined";
  const done = run(
    `UPDATE shares SET status=?,note=?,answered_at=? WHERE listing_id=? AND member_id=? AND status='shared'
     AND EXISTS(SELECT 1 FROM listings WHERE id=? AND status='open')`,
    answer, text(f, "note", 1000), now(), l, member.id, l);
  if (!done.changes) return;
  await audit(user, answer === "interested" ? "Interested in an opportunity" : "Declined an opportunity", `listing:${l}`);
  if (answer === "interested") notifyStaff(`${member.name} is interested in “${one<Listing>("SELECT * FROM listings WHERE id=?", l)!.title}”`, `/admin/listings/${l}`);
  revalidatePath("/opportunities");
}

/** Only the member can agree to show their name to the others in a deal. */
export async function setConsent(f: FormData) {
  const { user, member } = await requireMember(true);
  const deal = id(f, "id");
  if (!memberDeal(deal, member.id)) return;
  const yes = f.get("consent") === "1" ? 1 : 0;
  run("UPDATE deal_members SET consent=?,consent_at=? WHERE deal_id=? AND member_id=?", yes, now(), deal, member.id);
  await audit(user, yes ? "Agreed to share their name in a deal" : "Stopped sharing their name in a deal", `deal:${deal}`, member.name);
  notifyStaff(`${member.name} ${yes ? "agreed to share their name" : "stopped sharing their name"}`, `/admin/deals/${deal}`);
  revalidatePath(`/deals/${deal}`);
}

export async function sendMessage(_: FormState, f: FormData): Promise<FormState> {
  const { user, member } = await requireMember();
  const body = text(f, "body", 4000);
  if (!body) return { error: "Please write a message." };
  if (!allow(`message:${user.id}`, 40, 60)) return { error: "Too many messages. Please try again later." };
  const waiting = one("SELECT 1 FROM messages WHERE member_id=? AND staff=0 AND read_at IS NULL", member.id);
  run("INSERT INTO messages(member_id,staff,by_id,body,at) VALUES(?,0,?,?,?)", member.id, user.id, body, now());
  notifyStaff(`Message from ${member.name}`, `/admin/messages?with=${member.id}`);
  const staff = process.env.STAFF_EMAIL;
  if (staff && !waiting) after(() => nudge(staff, "A member has sent you a message", "There is a new message in the private network. Sign in to read it and reply:"));
  revalidatePath("/messages");
  return { ok: "Sent." };
}

export async function openNotice(f: FormData) {
  const user = await requireUser();
  const n = one<{ href: string }>("SELECT href FROM notices WHERE id=? AND user_id=?", id(f, "id"), user.id);
  if (!n) return;
  run("UPDATE notices SET read_at=? WHERE id=? AND read_at IS NULL", now(), id(f, "id"));
  redirect(n.href);
}
export async function clearNotices() {
  const user = await requireUser();
  run("UPDATE notices SET read_at=? WHERE user_id=? AND read_at IS NULL", now(), user.id);
  revalidatePath("/", "layout");
}
