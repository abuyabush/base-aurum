import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import { LEGAL_VERSION, legalPages } from "@/lib/legal";
import { LEGAL_READY, SHOW_LEGAL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms and policies",
  alternates: { canonical: "/legal" },
  robots: { index: LEGAL_READY },
};

export default function LegalIndex() {
  return (
    <div className="v2">
      <PageHead
        crumb="Terms and policies"
        index={SHOW_LEGAL ? LEGAL_VERSION : ""}
        title={
          <>
            Terms <em>and policies.</em>
          </>
        }
        lead={SHOW_LEGAL ? "The rules we work by, in plain words." : "These pages are being finalised. Please contact us if you have a question about them."}
      />
      {SHOW_LEGAL && (
        <section className="s2" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <ol className="rows2">
              {legalPages().map((p, i) => (
                <li key={p.slug}>
                  <span className="n">0{i + 1}</span>
                  <h3>
                    <Link href={`/legal/${p.slug}`}>{p.title}</Link>
                  </h3>
                  <p>{p.line}</p>
                  <Link href={`/legal/${p.slug}`} className="tag" aria-label={`Read: ${p.title}`}>
                    Read ↗
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}
    </div>
  );
}
