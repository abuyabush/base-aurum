import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PostCard from "@/components/PostCard";
import VideoFacade from "@/components/VideoFacade";
import Reveal from "@/components/Reveal";
import { getAllArticles } from "@/lib/articles";
import { VIDEOS } from "@/content/videos";
import { YOUTUBE_CHANNEL_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Insights — Base Aurum | Articles & videos",
  description:
    "Articles and videos from Base Aurum — inside gold leaching and processing, the East African gold trade, and responsible sourcing across Kenya, Tanzania, Uganda, DR Congo and Sudan.",
};

export default function InsightsPage() {
  const articles = getAllArticles();

  return (
    <div className="inner">
      <PageHero
        crumb="Insights"
        eyebrow="Insights"
        title="Articles & videos"
        lead="Field notes from inside the East African gold trade — how we process, verify and move gold — plus short films from our sites and laboratory."
      />

      {/* ARTICLES */}
      <section className="sec inner">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Articles</span>
            <h2>Latest writing</h2>
            <hr className="gold-rule" />
          </Reveal>
          <div className="post-grid">
            {articles.length ? (
              articles.map((a) => <PostCard key={a.slug} article={a} />)
            ) : (
              <p className="muted">No articles yet.</p>
            )}
          </div>
        </div>
      </section>

      {/* VIDEOS */}
      <section className="sec inner sec-sand">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Videos</span>
            <h2>From our sites</h2>
            <hr className="gold-rule" />
            <p>See what a Base Aurum leaching site and laboratory look like.</p>
          </Reveal>
          <div className="videos">
            {VIDEOS.map((v) => (
              <VideoFacade key={v.id} id={v.id} title={v.title} desc={v.desc} />
            ))}
          </div>
          <Reveal style={{ marginTop: 36 }}>
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener" className="btn btn-outline">
              Visit our YouTube channel
            </a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
