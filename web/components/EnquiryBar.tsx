"use client";

import Link from "next/link";
import { useState } from "react";

// Each value matches an enquiry type in ContactForm.
const ROUTES = [
  { v: "processing", l: "I need ore processed" },
  { v: "mine", l: "I own a mine" },
  { v: "supplier", l: "I supply gold or ore" },
  { v: "site", l: "I own a processing site" },
  { v: "buyer", l: "I want to buy gold" },
  { v: "investor", l: "I want to invest or partner" },
  { v: "technical", l: "I provide technical services" },
];

export default function EnquiryBar() {
  const [type, setType] = useState(ROUTES[0].v);
  return (
    <div className="enq-bar">
      <label className="sr-only" htmlFor="enq-type">
        What would you like to discuss?
      </label>
      <select id="enq-type" value={type} onChange={(e) => setType(e.target.value)}>
        {ROUTES.map((r) => (
          <option key={r.v} value={r.v}>
            {r.l}
          </option>
        ))}
      </select>
      <Link href={`/contact?type=${type}`} className="btn btn-gold">
        Start a conversation
      </Link>
    </div>
  );
}
