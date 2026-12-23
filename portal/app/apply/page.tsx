import type { Metadata } from "next";
import Link from "next/link";
import Door from "@/components/Door";
import { TYPE_KEYS, TYPES } from "@/lib/model";

export const metadata: Metadata = { title: "Apply to join" };

export default function Page() {
  return (
    <Door wide title={<>Apply to join <em>the network</em></>} lead="Choose the category that fits you. The first step takes about two minutes.">
      <ul className="pick">
        {TYPE_KEYS.map((t) => (
          <li key={t}>
            <Link href={`/apply/${t}`}>
              <b>{TYPES[t].label}</b>
              <span>{TYPES[t].line}</span>
              <i>→</i>
            </Link>
          </li>
        ))}
      </ul>
      <p className="after">
        Already applied? <Link href="/login">Sign in</Link>
      </p>
    </Door>
  );
}
