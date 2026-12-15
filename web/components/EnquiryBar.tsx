"use client";

import Link from "next/link";
import { useState } from "react";

// The four audiences in the brand brief, plus general partnerships.
// Each value matches an enquiry type in ContactForm.
const ROUTES = [
  { v: "buyer", l: "I want to buy gold" },
  { v: "supplier", l: "I produce or supply gold" },
  { v: "trading", l: "I need a trading quotation" },
  { v: "processing", l: "I need ore processed" },
  { v: "investor", l: "I want to invest" },
  { v: "partnership", l: "I'm a strategic partner" },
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
