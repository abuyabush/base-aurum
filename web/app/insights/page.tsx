import type { Metadata } from "next";
import PageHero from "@/components/PageHero";
import PostCard from "@/components/PostCard";
import VideoFacade from "@/components/VideoFacade";
import Reveal from "@/components/Reveal";
import VideoLoop from "@/components/VideoLoop";
import { CLIPS } from "@/content/media";
import { getAllArticles } from "@/lib/articles";
import { VIDEOS } from "@/content/videos";
import { YOUTUBE_CHANNEL_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Insights",
  alternates: { canonical: "/insights" },
  description:
    "Articles and videos from Base Aurum — inside gold leaching and processing, the East African gold trade, and responsible sourcing across Kenya, Tanzania, Uganda, DR Congo and Sudan.",
};

export default function InsightsPage() {
  const articles = getAllArticles();

  return (
    <div>
      <PageHero
        crumb="Insights"
        eyebrow="Insights"
        title="Field notes & films"
        lead="Field notes from inside the East African gold trade — how we process, verify and move gold — plus short films from our sites and laboratory."
      />

      {/* ARTICLES */}
      <section className="sec">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Articles</span>
            <h2>Latest writing</h2>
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
      <section className="sec sec-sand">
        <div className="container">
          <Reveal className="sec-head left">
            <span className="eyebrow">Videos</span>
            <h2>From our sites</h2>
            <p>See what a Base Aurum leaching site and laboratory look like.</p>
          </Reveal>
          <div className="videos two">
            {VIDEOS.map((v) => (
              <VideoFacade key={v.id} id={v.id} title={v.title} desc={v.desc} />
            ))}
          </div>
          <div className="clip-row">
            <VideoLoop clip={CLIPS.excavator} className="tall" caption="Open-pit operations" />
            <VideoLoop clip={CLIPS.goldMontage} className="tall" caption="Gold recovered on site" />
          </div>
          <Reveal className="actions start">
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener" className="btn btn-outline">
              Visit our YouTube channel
            </a>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
