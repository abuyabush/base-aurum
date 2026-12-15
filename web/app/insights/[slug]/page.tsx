import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Reveal from "@/components/Reveal";
import { getAllArticleSlugs, getArticleMeta } from "@/lib/articles";
import { SITE_URL, SITE_NAME } from "@/lib/site";

export function generateStaticParams() {
  return getAllArticleSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const slugs = getAllArticleSlugs();
  if (!slugs.includes(params.slug)) return {};

  const meta = getArticleMeta(params.slug);
  const url = `${SITE_URL}/insights/${meta.slug}`;

  return {
    title: meta.title,
    description: meta.excerpt,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      title: meta.title,
      description: meta.excerpt,
      url,
      images: [meta.cover],
      publishedTime: meta.date,
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.excerpt,
      images: [meta.cover],
    },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: { slug: string };
}) {
  const slugs = getAllArticleSlugs();
  if (!slugs.includes(params.slug)) notFound();

  const meta = getArticleMeta(params.slug);
  const { default: ArticleBody } = await import(
    `../../../content/articles/${params.slug}.mdx`
  );

  const date = new Date(meta.date);
  const byline = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: meta.title,
    datePublished: meta.date,
    dateModified: meta.date,
    author: { "@type": "Organization", name: meta.author },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/media/brand/ba-monogram-dark.png` },
    },
    image: `${SITE_URL}${meta.cover}`,
    mainEntityOfPage: `${SITE_URL}/insights/${meta.slug}`,
    description: meta.excerpt,
  };

  return (
    <div className="v2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article>
        <header className="art2-head">
          <div className="wrap">
            <div className="ph2-meta">
              <span>
                <Link href="/">Home</Link> / <Link href="/insights">Insights</Link> / Article
              </span>
              <span>{meta.tags.join(" · ")}</span>
            </div>
            <Reveal>
              <h1>{meta.title}</h1>
            </Reveal>
            <div className="art2-by">
              <span>By {meta.author}</span>
              <span>{byline}</span>
              <span>4 min read</span>
            </div>
            <Reveal className="art2-cover">
              <Image
                src={meta.cover}
                alt="Open-pit artisanal gold workings in the Migori belt, Kenya"
                fill
                priority
                sizes="100vw"
                style={{ objectFit: "cover" }}
              />
            </Reveal>
          </div>
        </header>

        <div className="wrap">
          <div className="art2-body">
            <ArticleBody />
          </div>
          <p className="fine2" style={{ margin: "0 auto 90px", maxWidth: 720 }}>
            <Link href="/insights" style={{ textDecoration: "underline" }}>
              ← All insights
            </Link>
          </p>
        </div>
      </article>
    </div>
  );
}
