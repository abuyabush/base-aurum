import type { Metadata } from "next";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import { getAllArticles } from "@/lib/articles";
import { YOUTUBE_CHANNEL_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Insights",
  alternates: { canonical: "/insights" },
  description:
    "Articles and videos from Base Aurum: inside gold leaching and processing, the East African gold trade, and responsible sourcing.",
};

const fmt = (d: string) => {
  const date = new Date(d);
  return isNaN(date.getTime()) ? "" : date.toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" });
};

export default function InsightsPage() {
  const articles = getAllArticles();

  return (
    <div className="v2">
      <PageHead
        crumb="Insights"
        index="05 — Insights"
        title={
          <>
            Field notes <em>&amp; films.</em>
          </>
        }
        lead="Notes from inside the East African gold trade: processing, sourcing and the changes shaping the sector, plus short films from our sites."
      />

      {/* ARTICLES */}
      <section className="s2" style={{ paddingTop: 20 }}>
        <div className="wrap">
          <span className="label" style={{ marginBottom: 20 }}>
            Articles
          </span>
          {articles.length ? (
            <ul className="posts2">
              {articles.map((a) => (
                <li key={a.slug}>
                  <Link href={`/insights/${a.slug}`}>
                    <span className="n">{String(articles.indexOf(a) + 1).padStart(2, "0")}</span>
                    <div>
                      <span className="meta">
                        {fmt(a.date)}
                        {a.tags?.length ? ` · ${a.tags[0]}` : ""}
                      </span>
                      <h3>{a.title}</h3>
                      <p>{a.excerpt}</p>
                    </div>
                    <span className="a">↗</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="fine2">No articles yet.</p>
          )}
        </div>
      </section>

      {/* FILMS: each film lives on one page; this is the index */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Films</span>
              <h2>
                From our <em>sites.</em>
              </h2>
            </div>
            <p>Short films from our leaching sites, and more on our YouTube channel.</p>
          </div>
          <ul className="rows2 no-tag film-index">
            <li>
              <Link href="/about#film">
                <h3>How a leaching site looks</h3>
                <p>A short tour of a working site · on About</p>
                <span aria-hidden="true">↗</span>
              </Link>
            </li>
            <li>
              <Link href="/process#film">
                <h3>One of our leaching sites</h3>
                <p>A closer look at a Base Aurum site · on Process</p>
                <span aria-hidden="true">↗</span>
              </Link>
            </li>
            <li>
              <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">
                <h3>All films</h3>
                <p>The Base Aurum channel · on YouTube</p>
                <span aria-hidden="true">↗</span>
              </a>
            </li>
          </ul>
        </div>
      </section>

      <Closing
        label="Media · Partners · Researchers"
        title={
          <>
            Talk to <em>us.</em>
          </>
        }
      />
    </div>
  );
}
