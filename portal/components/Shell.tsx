import type { ReactNode } from "react";
import Link from "next/link";
import { clearNotices, openNotice } from "@/actions/member";
import { stopViewing } from "@/actions/admin";
import { logout } from "@/actions/account";
import { all, DEMO, one } from "@/lib/db";
import { KINDS, TYPES } from "@/lib/model";
import { when } from "@/lib/records";
import type { Member, User } from "@/lib/types";
import NavLinks from "./NavLinks";

export default function Shell({ user, member, viewing = false, children }: { user: User; member?: Member; viewing?: boolean; children: ReactNode }) {
  const notices = all<{ id: number; text: string; at: string }>("SELECT * FROM notices WHERE user_id=? AND read_at IS NULL ORDER BY id DESC LIMIT 12", user.id);
  const unread = member ? one<{ n: number }>("SELECT count(*) n FROM messages WHERE member_id=? AND staff=1 AND read_at IS NULL", member.id)!.n : 0;
  const waiting = member ? 0 : one<{ n: number }>("SELECT count(DISTINCT member_id) n FROM messages WHERE staff=0 AND read_at IS NULL")!.n;
  const links: [string, string, number?][] = member
    ? [
        ["/dashboard", "Dashboard"],
        ["/profile", "Profile"],
        ["/documents", "Documents"],
        ["/submissions", KINDS[TYPES[member.type].kind].plural],
        ...(member.status === "approved"
          ? ([["/opportunities", "Opportunities"], ["/deals", "Deals"]] as [string, string][])
          : []),
        // Only these members can have processing work.
        ...(member.status === "approved" && ["mine", "supplier", "site"].includes(member.type) ? ([["/operations", "Operations"]] as [string, string][]) : []),
        ["/messages", "Messages", unread],
      ]
    : [
        ["/admin", "Overview"],
        ["/admin/members", "Accounts"],
        ["/admin/messages", "Messages", waiting],
        ["/admin/listings", "Submissions"],
        ["/admin/deals", "Deals"],
        ["/admin/jobs", "Operations"],
        ["/admin/documents", "Documents"],
        ["/admin/activity", "Activity"],
        ...(user.role === "admin" ? ([["/admin/insights", "Insights"], ["/admin/team", "Team & logins"], ["/admin/emails", "Emails"]] as [string, string][]) : []),
      ];
  const nav = <NavLinks links={links} />;
  return (
    <div className="shell" data-pulse={member && !viewing ? "member" : undefined}>
      {member && !viewing && <script async src="/pulse.js" />}
      {DEMO && (
        <p className="demo">
          Demonstration. Every name and record here is made up. <Link href="/demo">Look around as someone else</Link>
        </p>
      )}
      {viewing && member && (
        <form action={stopViewing} className="viewing">
          <input type="hidden" name="id" value={member.id} />
          <span>
            You are looking at <b>{member.name}</b>&apos;s account, just as they see it. Nothing can be changed from here.
          </span>
          <button className="btn">Back to the console</button>
        </form>
      )}
      <aside className="side">
        <Link href="/" className="brand">
          <img src="/monogram.svg" alt="" width={34} height={34} />
          <span>
            Base Aurum
            <small>{member ? "Private network" : "Administration"}</small>
          </span>
        </Link>
        <nav aria-label="Main">{nav}</nav>
        {viewing ? (
          <div className="side-end">
            {member?.contact || member?.name}
            <small>{member?.name}</small>
          </div>
        ) : (
          <div className="side-end">
            <Link href="/account">
              {user.name}
              <small>{member ? member.name : user.role === "admin" ? "Administrator" : "Staff"}</small>
            </Link>
            <form action={logout}>
              <button>Sign out</button>
            </form>
          </div>
        )}
      </aside>
      <div className="main">
        <div className="bar">
          <details className="bar-menu">
            <summary>Menu</summary>
            <nav aria-label="Menu">
              {nav}
              {!viewing && (
                <>
                  <Link href="/account">My account</Link>
                  <form action={logout}>
                    <button>Sign out</button>
                  </form>
                </>
              )}
            </nav>
          </details>
          <span className="bar-brand">Base Aurum</span>
          {!viewing && <details className="bell">
            <summary>
              Notices
              {notices.length > 0 && <b>{notices.length}</b>}
            </summary>
            <div className="bell-list">
              {notices.length ? (
                <>
                  {notices.map((n) => (
                    <form action={openNotice} key={n.id}>
                      <input type="hidden" name="id" value={n.id} />
                      <button>
                        {n.text}
                        <small>{when(n.at)}</small>
                      </button>
                    </form>
                  ))}
                  <form action={clearNotices}>
                    <button className="clear">Mark all as read</button>
                  </form>
                </>
              ) : (
                <p>Nothing new.</p>
              )}
            </div>
          </details>}
        </div>
        <main>
          {viewing ? (
            <fieldset className="plain" disabled>
              {children}
            </fieldset>
          ) : (
            children
          )}
        </main>
      </div>
    </div>
  );
}
