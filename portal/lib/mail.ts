import "server-only";
import nodemailer from "nodemailer";
import { DEMO, now, run } from "./db";

/** True when emails really go out. The demonstration never sends any. */
export const mailReady = () => !!process.env.SMTP_URL && !DEMO;

const transport = () => nodemailer.createTransport(process.env.SMTP_URL, { connectionTimeout: 10_000, greetingTimeout: 10_000, socketTimeout: 20_000 } as never);

/**
 * Sends an email, or keeps it in Admin > Emails when no mail server is set up
 * or sending fails. Sent emails keep only their subject: the body can hold a
 * one-time link. Returns whether it was sent.
 */
export async function sendMail(to: string, subject: string, body: string): Promise<boolean> {
  const { id } = run("INSERT INTO outbox(recipient,subject,body,at) VALUES(?,?,?,?)", to, subject, body, now());
  if (!mailReady()) return false;
  try {
    await transport().sendMail({ from: process.env.MAIL_FROM, to, subject, text: `${body}\n\nBase Aurum\nNairobi, Kenya` });
    run("UPDATE outbox SET sent_at=?,body='',error='' WHERE id=?", now(), id);
    return true;
  } catch (e) {
    run("UPDATE outbox SET error=? WHERE id=?", String((e as Error).message).slice(0, 300), id);
    return false;
  }
}

/** For short "please sign in" notes: worth sending, but not worth keeping if email is off. */
export async function nudge(to: string, subject: string, body: string) {
  if (mailReady()) await sendMail(to, subject, `${body}\n\n${process.env.PORTAL_URL || "http://localhost:3101"}/login`);
}
