import Image from "next/image";
import Link from "next/link";
import type { ArticleMeta } from "@/lib/articles";

export default function PostCard({ article }: { article: ArticleMeta }) {
  const date = new Date(article.date);
  const dateStr = isNaN(date.getTime())
    ? ""
    : date.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });

  return (
    <Link className="post-card" href={`/insights/${article.slug}`}>
      {article.cover && (
        <div className="post-cover">
          <Image src={article.cover} alt="" fill style={{ objectFit: "cover" }} />
        </div>
      )}
      <div className="post-body">
        <div className="post-meta">
          {dateStr}
          {article.tags?.length ? ` · ${article.tags[0]}` : ""}
        </div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
        <span className="post-link">Read article →</span>
      </div>
    </Link>
  );
}
