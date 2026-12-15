import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PageHead from "@/components/PageHead";
import Closing from "@/components/Closing";
import VideoFacade from "@/components/VideoFacade";
import VideoLoop from "@/components/VideoLoop";
import { CLIPS } from "@/content/media";
import { getAllArticles } from "@/lib/articles";
import { VIDEOS } from "@/content/videos";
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
        lead="Notes from inside the East African gold trade: how we process, verify and move gold, plus short films from our sites."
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
                    <span className="fig2">
                      {a.cover && <Image src={a.cover} alt="" fill sizes="280px" style={{ objectFit: "cover" }} />}
                    </span>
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

      {/* FILMS */}
      <section className="s2">
        <div className="wrap">
          <div className="s2-head">
            <div className="v2-head">
              <span className="label">Films</span>
              <h2>
                From our <em>sites.</em>
              </h2>
            </div>
            <p>
              See what a Base Aurum leaching site looks like.{" "}
              <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "underline" }}>
                Visit the channel ↗
              </a>
            </p>
          </div>
          <div className="films2">
            {VIDEOS.map((v) => (
              <VideoFacade key={v.id} id={v.id} title={v.title} desc={v.desc} />
            ))}
          </div>
          <div className="mosaic2" style={{ marginTop: 24, gridTemplateRows: "360px" }}>
            <div>
              <VideoLoop clip={CLIPS.excavator} className="fill" caption="Open-pit operations" />
            </div>
            <div>
              <VideoLoop clip={CLIPS.goldMontage} className="fill" caption="Gold from the field" />
            </div>
            <div>
              <Image src="/assets/miners-belt.jpg" alt="Miners across the Migori gold belt" fill sizes="30vw" style={{ objectFit: "cover" }} />
              <span className="cap">The Migori belt</span>
            </div>
          </div>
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
