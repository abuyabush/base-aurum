import Link from "next/link";
import Door from "@/components/Door";

export default function NotFound() {
  return (
    <Door title="Page not found" lead="It may have moved, or your account does not have access to it.">
      <Link className="btn" href="/" data-missing>
        Go to my dashboard
      </Link>
    </Door>
  );
}
