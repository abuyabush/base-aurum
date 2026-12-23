import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LEGAL_VERSION, legalPages } from "@/lib/legal";
import { LEGAL_READY, SHOW_LEGAL } from "@/lib/site";

export function generateStaticParams() {
  return legalPages().map(({ slug }) => ({ slug }));
}

const find = (slug: string) => legalPages().find((p) => p.slug === slug);

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = find(params.slug);
  return p ? { title: p.title, description: p.line, alternates: { canonical: `/legal/${p.slug}` }, robots: { index: LEGAL_READY } } : {};
}

export default async function LegalPage({ params }: { params: { slug: string } }) {
  const p = find(params.slug);
  if (!p) notFound();
  const Body = SHOW_LEGAL ? (await import(`../../../content/legal/${p.slug}.mdx`)).default : null;
  return (
    <div className="v2">
      <article>
        <header className="art2-head legal2">
          <div className="wrap">
            <div className="ph2-meta">
              <span>
                <Link href="/">Home</Link> / <Link href="/legal">Terms and policies</Link>
              </span>
              <span>{SHOW_LEGAL && LEGAL_VERSION}</span>
            </div>
            <h1>{p.title}</h1>
          </div>
        </header>
        <div className="wrap">
          <div className="art2-body legal2">
            {SHOW_LEGAL && !LEGAL_READY && (
              <p className="legal2-draft">
                Draft for a lawyer to review. Words in [square brackets] still need an answer. This page
                is not shown on the public website yet.
              </p>
            )}
            {Body ? <Body /> : <p>This page is being finalised. Please contact us if you have a question about it.</p>}
          </div>
        </div>
      </article>
    </div>
  );
}
