import type { Kind, MemberType } from "./model";

export type Member = {
  id: number; type: MemberType; name: string; contact: string; email: string; phone: string; country: string; about: string;
  status: "new" | "review" | "approved" | "declined" | "suspended"; source: string; own: number; profile: string;
  submitted_at: string | null; created_at: string; approved_at: string | null; approved_by: number | null;
};
export type User = {
  id: number; email: string; name: string; role: "admin" | "staff" | "member"; member_id: number | null;
  totp: string; totp_on: number; totp_last: number; disabled: number; pass: string; last_login: string | null; created_at: string;
};
export type Listing = {
  id: number; member_id: number; kind: Kind; title: string; data: string; status: "submitted" | "open" | "closed";
  summary: string; created_at: string; updated_at: string;
};
export type Doc = {
  id: number; member_id: number | null; deal_id: number | null; kind: string; name: string; file: string; mime: string; size: number;
  expires: string | null; status: "received" | "accepted" | "rejected"; shared: number; by_id: number | null; at: string;
};
export type Deal = { id: number; ref: string; title: string; status: string; owner_id: number | null; created_at: string; updated_at: string };
export type Job = { id: number; ref: string; title: string; client_id: number; site_id: number | null; stage: string; created_at: string; updated_at: string };
export type Note = { id: number; body: string; shared: number; at: string; who: string | null };
export type Message = { id: number; member_id: number; staff: number; body: string; at: string; read_at: string | null; who: string | null };
export type FormState = { error?: string; ok?: string } | null;
