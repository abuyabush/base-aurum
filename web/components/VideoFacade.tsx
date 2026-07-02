"use client";

import { useState } from "react";

export default function VideoFacade({
  id,
  title,
  desc,
}: {
  id: string;
  title: string;
  desc: string;
}) {
  const [playing, setPlaying] = useState(false);

  return (
    <div className="video">
      <div className="frame">
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        ) : (
          <button
            className="facade"
            aria-label={`Play: ${title}`}
            onClick={() => setPlaying(true)}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`https://img.youtube.com/vi/${id}/hqdefault.jpg`} alt={title} loading="lazy" />
            <span className="play">
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}
      </div>
      <div className="vcap">
        <b>{title}</b>
        <span>
          {desc} ·{" "}
          <a href={`https://youtu.be/${id}`} target="_blank" rel="noopener">
            Watch on YouTube ↗
          </a>
        </span>
      </div>
    </div>
  );
}
