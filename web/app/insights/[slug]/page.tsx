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
    title: `${meta.title} | Base Aurum`,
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
      logo: { "@type": "ImageObject", url: `${SITE_URL}/assets/miners-reef.jpg` },
    },
    image: `${SITE_URL}${meta.cover}`,
    mainEntityOfPage: `${SITE_URL}/insights/${meta.slug}`,
    description: meta.excerpt,
  };

  return (
    <div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article>
        <header className="article-head">
          <div className="container">
            <Reveal className="crumb">
              <Link href="/">Home</Link> · <Link href="/insights">Insights</Link> · Article
            </Reveal>
            <Reveal index={1} className="article-tags">
              {meta.tags.join(" · ")}
            </Reveal>
            <Reveal index={2}>
              <h1>{meta.title}</h1>
            </Reveal>
            <Reveal index={3} className="article-byline">
              By {meta.author} · {byline} · 4 min read
            </Reveal>
          </div>
        </header>

        <Reveal className="article-cover">
          <div className="container">
            <Image
              src={meta.cover}
              alt="Open-pit artisanal gold workings in the Migori belt, Kenya"
              width={960}
              height={460}
            />
          </div>
        </Reveal>

        <div className="light">
        <div className="container">
          <Reveal className="article-body">
            <ArticleBody />
          </Reveal>
        </div>
        </div>
      </article>
    </div>
  );
}
