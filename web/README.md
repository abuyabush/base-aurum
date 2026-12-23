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

## "One pour" scroll section

`components/PourScroll.tsx` scrubs a melt-and-pour clip with the scroll. The
clip is stored as 183 JPEG frames (12 fps, 540×960) in `public/media/pour/`,
because seeking a `<video>` frame by frame is jerky in most browsers. Frames
load coarse-first, so scrubbing works before they have all arrived. The
scroll-to-time map, chapter breaks, handwritten notes and the card's entry
point are constants at the top of the file. With reduced motion it shows the
last frame as a still and the chapters as a list.

## Services and partner network

The five services and the six partner categories live in
[`content/services.ts`](content/services.ts), together with the approved wording
on commercial terms (`TERMS_LONG`, `TERMS_SHORT`). Do not publish payment,
delivery, price or stock promises, or partner names, locations and quantities.

## Contact form

The contact form and the built-in live chat both send through
`lib/sendEmail.ts`, which posts to Web3Forms; it emails the message to the
inbox that owns `WEB3FORMS_KEY` (`lib/site.ts`). If a send fails, the visitor
is offered email and WhatsApp links with their text already filled in.

## 3D experience

Two React Three Fiber scenes, both procedural (no model files, no remote HDRI)
and both loaded with `next/dynamic(..., { ssr: false })`, so they are separate
JS chunks and never block the page's text:

- **From Pit to Bar** (home hero): `components/PitToBar.tsx` +
  `components/three/PitToBarScene.tsx`. A stamped doré bar turns over the
  stage; scrolling moves through raw ore → crush & mill → leach → carbon &
  smelt → the certified bar re-forming. The section is a tall scroll track
  with a sticky stage; `STEP_AT` (captions) and the `smooth(...)` ranges in
  the scene (geometry) share the same 0–1 scroll progress.
- **East Africa map** (home footprint): `components/FootprintMap.tsx` +
  `components/three/EastAfricaMapScene.tsx`. Extruded country outlines with
  nodes for HQ, completed sites (gold), sites in development (rings) and
  sourcing regions (green). Sites, coordinates and outlines live in
  [`content/sites.ts`](content/sites.ts). The site list beside the map is the
  accessible, crawlable version and drives the same selection.

Fallbacks (`components/three/capability.ts`):
- **Reduced motion or no WebGL**: the 3D never mounts. The hero shows a
  static CSS bar poster and the five stages render as a normal list; the map
  box shows a text note beside the full site list.
- **Phones / low-core devices**: fewer particles, lower pixel ratio, no bloom.
  Drei's `PerformanceMonitor` drops the pixel ratio further if frames slow.
- The hero canvas stops rendering once it scrolls off screen, and the map's
  JS only loads as it approaches the viewport.

Not used (kept the bundle small): `gsap`, `lenis`, `maath`. Scroll is read
directly with a passive listener.

## Project structure

- `app/` — routes (one folder per page), `sitemap.ts`, `robots.ts`, root
  `layout.tsx` (fonts, nav, footer, sitewide Organization JSON-LD)
- `components/three/` — the R3F scenes and capability checks
- `components/` — shared UI (`Nav`, `Footer`, `PitToBar`, `FootprintMap`, `Reveal`,
  `VideoFacade`, `ContactForm`, `PageHero`, `StatStrip`, `PostCard`, ...)
- `content/articles/*.mdx` — article content; `content/videos.ts` — video list
- `lib/articles.ts` — reads/sorts articles; `lib/site.ts` — shared constants
  (domain, contact details, nav links)
- `public/assets/` — photos

## Design system

Forest green, charcoal and warm parchment with a restrained antique gold
(`#c89a2f` / `#d8c49c`); Hanken Grotesk for headings, Inter for body text
(both via `next/font/google`). Everything lives in `app/globals.css` as plain
CSS driven by custom properties. Hero, page heads, bands and footer are dark
green; `.sec` content sections switch the same tokens to parchment (a `.light`
or `.dark` class does the same anywhere), so components work on either
background without separate variants. Tailwind is available for new work.
