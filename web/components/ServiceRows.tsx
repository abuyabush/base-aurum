import Link from "next/link";
import type { Service } from "@/content/services";

/** The numbered service list used on the home, services and service pages. */
export default function ServiceRows({ items }: { items: Service[] }) {
  return (
    <ol className="svc-rows">
      {items.map((s) => (
        <li key={s.id}>
          <Link href={`/services/${s.id}`}>
            <span className="n">{s.n}</span>
            <span className="t">{s.name}</span>
            <span className="d">{s.line}</span>
            <span className="a">↗</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
