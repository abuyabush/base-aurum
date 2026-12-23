import Link from "next/link";
import Contours from "./Contours";
import { SERVICES } from "@/content/services";

/** How the five areas support one another, in the order work usually moves. */
const ORDER = ["network", "operations", "trade", "supply-chain", "investment"];

export default function Connected() {
  return (
    <section className="s2 s2-dark">
      <Contours />
      <div className="wrap">
        <div className="s2-head">
          <div className="v2-head">
            <span className="label">How they connect</span>
            <h2>
              One business, <em>not five.</em>
            </h2>
          </div>
          <p>Each area gives the next one something to work with, and the last brings it back to the start.</p>
        </div>
        <ol className="chain2">
          {ORDER.map((id, i) => {
            const s = SERVICES.find((x) => x.id === id)!;
            return (
              <li key={id}>
                <i aria-hidden="true">{i === ORDER.length - 1 ? "↺" : "→"}</i>
                <h3>
                  <Link href={`/services/${s.id}`}>{s.name}</Link>
                </h3>
                <p>{s.feeds.text}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
