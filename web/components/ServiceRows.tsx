import Image from "next/image";
import Link from "next/link";
import type { Service } from "@/content/services";

/** The numbered service list used on the home, services and service pages. */
export default function ServiceRows({ items }: { items: Service[] }) {
  return (
    <ol className="mem-rows svc-list">
      {items.map((s) => (
        <li key={s.id}>
          <Link href={`/services/${s.id}`}>
            <span className="mem-img">
              <Image src={s.img} alt="" fill sizes="140px" style={{ objectFit: "cover" }} />
            </span>
            <span className="n">{s.n}</span>
            <span className="t">{s.name}</span>
            <span className="d">{s.line}</span>
            <span className="go">View ↗</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
