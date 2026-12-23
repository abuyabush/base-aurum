import "server-only";
import nodemailer from "nodemailer";
import { DEMO, now, run } from "./db";

/**
 * Sends an email, or keeps it in Admin > Emails when no mail server is set up
 * or sending fails. Sent emails keep only their subject: the body can hold a
 * one-time link.
 */
export async function sendMail(to: string, subject: string, body: string) {
  const { id } = run("INSERT INTO outbox(recipient,subject,body,at) VALUES(?,?,?,?)", to, subject, body, now());
  if (!process.env.SMTP_URL || DEMO) return;
  try {
    const t = nodemailer.createTransport(process.env.SMTP_URL, { connectionTimeout: 10_000 } as never);
    await t.sendMail({ from: process.env.MAIL_FROM, to, subject, text: `${body}\n\nBase Aurum\nNairobi, Kenya` });
    run("UPDATE outbox SET sent_at=?,body='' WHERE id=?", now(), id);
  } catch (e) {
    run("UPDATE outbox SET error=? WHERE id=?", String((e as Error).message).slice(0, 300), id);
  }
}
