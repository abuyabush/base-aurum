import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const DIR = path.join(process.cwd(), "content", "legal");

/** Shown on every page. Change it whenever the wording changes. */
export const LEGAL_VERSION = "Draft 1, 23 December 2026";

export type LegalPage = { slug: string; title: string; order: number; line: string };

export const legalPages = (): LegalPage[] =>
  fs
    .readdirSync(DIR)
    .map((f) => ({ slug: f.replace(/\.mdx$/, ""), ...(matter(fs.readFileSync(path.join(DIR, f), "utf8")).data as Omit<LegalPage, "slug">) }))
    .sort((a, b) => a.order - b.order);
