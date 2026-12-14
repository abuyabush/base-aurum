# Base Aurum — website

Next.js 14 (App Router, TypeScript, Tailwind) marketing site for Base Aurum, a
gold company headquartered in Nairobi operating across East Africa. It
replaced an earlier static HTML/CSS/JS version, which has been removed
(it is still in the git history).

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3100](http://localhost:3100). Base Aurum uses port 3100
(set in `package.json`) so it never clashes with other local projects on 3000.
On Windows you can instead double-click `start-base-aurum.cmd`. `npm run build` produces
a static-friendly production build (every route is statically generated).

## Deploy

Production (https://www.baseaurum.com) is a static export served by nginx
on our own server. `npm run build` writes the site to `out/`, and
[`deploy/deploy.sh`](deploy/deploy.sh) builds and uploads it. Full server
setup (DNS, nginx, HTTPS) is in [`deploy/README.md`](deploy/README.md).

The domain lives in [`lib/site.ts`](lib/site.ts) (`SITE_URL`) — it's the
single source of truth used by metadata, the sitemap, and JSON-LD.

## Add an article

Drop a new `.mdx` file into [`content/articles/`](content/articles/) with
frontmatter:

```mdx
---
title: "Your article title"
date: "2026-07-01"
author: "Base Aurum"
excerpt: "One or two sentence summary shown on cards and in meta tags."
cover: "/assets/your-image.jpg"
tags: ["Kenya", "Regulation"]
---

Article body in Markdown/MDX goes here.
```

The file name (minus `.mdx`) becomes the slug and URL
(`/insights/your-file-name`). It automatically appears on `/insights`, in
`sitemap.xml`, and gets full per-article SEO metadata and JSON-LD — no other
file needs editing. Put any images it references in `public/assets/`.

## Add a video

Add one entry to [`content/videos.ts`](content/videos.ts):

```ts
{ id: "YOUTUBE_VIDEO_ID", title: "Title", desc: "One-line description." }
```

It shows up on `/insights` and `/process#watch` as a click-to-play
YouTube-nocookie facade, with a "Watch on YouTube" fallback link.

## Field footage

Silent looping clips live in `public/media/` (H.264, no audio, ~1–2 MB, each
with a `.jpg` poster) and are listed in [`content/media.ts`](content/media.ts).
`components/VideoLoop.tsx` only loads and plays a clip while it is on screen,
and shows the poster to visitors who prefer reduced motion. To add a clip:

```sh
ffmpeg -i in.mp4 -an -vf "scale=720:-2,format=yuv420p" -c:v libx264 -crf 32 -movflags +faststart public/media/name.mp4
ffmpeg -ss 1.5 -i public/media/name.mp4 -frames:v 1 -vf scale=540:-2 -q:v 7 public/media/name.jpg
```

Only use footage Base Aurum owns or has rights to.

## Contact form

`components/ContactForm.tsx` currently opens the visitor's email client via
a `mailto:` link (no backend, works with zero configuration). To collect
submissions server-side instead, swap the submit handler for a POST to a
Formspree endpoint or a Resend-backed API route (`app/api/contact/route.ts`).

## Follow-up: 3D experience

The original brief (see `../claude-code-prompt.md`) calls for a signature
scroll-driven React Three Fiber "Pit to Bar" hero (rotating gold doré bar →
crush/mill/leach/smelt particle journey) plus an interactive 3D East Africa
map. That is a substantial, separate build and is **intentionally deferred**.

The current home page hero (`components/Hero.tsx`) is a static gradient
stage. A one-line comment there marks the seam where a `next/dynamic(() => import('...'), { ssr: false })`
`<PitToBarScene />` would slot in, wrapped in `<Suspense>`, per the brief's
hard requirements (respect `prefers-reduced-motion`, graceful no-WebGL
fallback, never block text content).

Not yet installed (add when starting that work): `three`,
`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`,
`maath`, `gsap`, `lenis`.

## Project structure

- `app/` — routes (one folder per page), `sitemap.ts`, `robots.ts`, root
  `layout.tsx` (fonts, nav, footer, sitewide Organization JSON-LD)
- `components/` — shared UI (`Nav`, `Footer`, `Hero`, `Reveal`,
  `VideoFacade`, `ContactForm`, `PageHero`, `StatStrip`, `PostCard`, ...)
- `content/articles/*.mdx` — article content; `content/videos.ts` — video list
- `lib/articles.ts` — reads/sorts articles; `lib/site.ts` — shared constants
  (domain, contact details, nav links)
- `public/assets/` — photos

## Design system

Palette, type (Hanken Grotesk / Inter via `next/font/google`) and component
classes (`.hero`, `.pillar-card`, `.flow-step`, `.chain`, `.compare`,
`.stat-strip`, `.post-card`, `.article-body`, etc.) are ported into
`app/globals.css` as plain CSS driven by custom properties, rather than
rewritten as Tailwind utility classes — this preserves the original,
already-responsive design system exactly. Tailwind is available for new
work but isn't required for the existing components.
