"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function NavLinks({ links }: { links: [string, string, number?][] }) {
  const path = usePathname();
  // The longest matching address wins, so /admin is not lit on /admin/deals.
  const here = links.map((l) => l[0]).filter((h) => path === h || path.startsWith(h + "/")).sort((a, b) => b.length - a.length)[0];
  return links.map(([href, label, n]) => (
    <Link key={href} href={href} aria-current={href === here ? "page" : undefined}>
      {label}
      {!!n && <b>{n}</b>}
    </Link>
  ));
}
