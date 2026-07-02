import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const ARTICLES_DIR = path.join(process.cwd(), "content", "articles");

export type ArticleMeta = {
  slug: string;
  title: string;
  date: string;
  author: string;
  excerpt: string;
  cover: string;
  tags: string[];
};

export function getAllArticleSlugs(): string[] {
  return fs
    .readdirSync(ARTICLES_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

export function getArticleMeta(slug: string): ArticleMeta {
  const raw = fs.readFileSync(path.join(ARTICLES_DIR, `${slug}.mdx`), "utf8");
  const { data } = matter(raw);
  return {
    slug,
    title: data.title,
    date: data.date,
    author: data.author,
    excerpt: data.excerpt,
    cover: data.cover,
    tags: data.tags ?? [],
  };
}

export function getAllArticles(): ArticleMeta[] {
  return getAllArticleSlugs()
    .map(getArticleMeta)
    .sort((a, b) => b.date.localeCompare(a.date));
}
