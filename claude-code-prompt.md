# Claude Code build brief — Base Aurum (Next.js + 3D)

> Paste everything below into Claude Code as your initial prompt. Fill in the few `<<...>>` placeholders first. You can hand Claude Code the existing photos (`assets/`) and the two YouTube video IDs so it reuses real content.

---

## Role & goal

You are a senior front‑end engineer and creative developer. Build a **production‑grade, visually striking marketing website** for **Base Aurum**, a gold company, using **Next.js (App Router, TypeScript)**. The site must feel premium and modern (think Ramp / Stripe / Igloo Inc. polish) and include a **signature interactive 3D experience that is unique to the gold‑mining and gold‑trade industry**. Prioritize performance, accessibility, and SEO — the 3D must never break the page or block content.

Work incrementally: scaffold, get a deployable skeleton running, then layer in sections and the 3D. Explain key decisions briefly as you go, and keep the codebase clean and well‑commented.

## Company brief (use these real facts — do not invent others)

- **Name:** Base Aurum. **Tagline:** "Connecting African gold to the world — safely."
- **What it is:** a diversified gold company **headquartered in Nairobi, Kenya**, operating **across East Africa**.
- **Three business lines:** (1) **gold leaching & processing** — modern carbon‑in‑leach (CIL) recovering 85–92% of gold vs 40–60% for mercury, under NEMA‑compliant conditions with cyanide detox and water recycling; (2) **gold deals & trading** with verified counterparties and escrow‑coordinated settlement; (3) **connecting miners to the international market** with KYC, provenance and OECD/LBMA‑aligned compliance.
- **Leaching sites (5+ projects):** COMPLETED in Kenya — **Nyatike (Osiri)** and **Rakwaro (Rongo Constituency, Migori County)**. IN DEVELOPMENT — **Geita (Tanzania)**, **Karamoja (Uganda)**, plus a further regional site.
- **Sourcing network across five countries:** Kenya (Migori, Kakamega), Tanzania (Geita / Lake Victoria Goldfields — Kahama, Tarime, Chunya), Uganda (Karamoja, Mubende, Busia), DR Congo (Ituri, South Kivu), Sudan (Nile State / Nubian Desert). Frame ALL sourcing as subject to KYC and OECD due‑diligence for high‑risk/conflict‑affected areas.
- **Positioning / thesis ("The Gold Gap"):** the gold metal is saturated, but the gold *trade* — trust, provenance, certified processing — is not. Base Aurum turns informal ore into certified, traceable gold that reaches premium legitimate markets at a fair price.
- **Market context (indicative, label as such):** ~258,000 artisanal miners in Migori; 500+ active miners near Osiri; no certified processing within 45km; Kenya reopened mining licences in 2024; a 560–740% value gap between raw ore and certified gold.
- **Contact:** email `baseaurumafrica@gmail.com`, phone `+254 717 010172`, Nairobi HQ. YouTube channel: `https://www.youtube.com/channel/UCPk8S0aggV6odr-JOsJDTXg` (sample video IDs: `yAouzZpWYPU`, `OStsnxKRjTg`).
- **Domain (when live):** `<<your-domain, e.g. https://www.baseaurum.africa>>`.

## Tech stack (use these)

- **Next.js 14+ (App Router, TypeScript, React Server Components where sensible).**
- **Styling:** Tailwind CSS + a small design‑token layer (CSS variables) for the palette below.
- **3D:** `three`, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` (Bloom for the gold glow), and `maath` for smooth interpolation. Compress any GLTF with Draco.
- **Animation / scroll:** `gsap` + `ScrollTrigger` (or Framer Motion) and `lenis` for smooth scrolling.
- **Content:** MDX for articles via `@next/mdx` or `next-mdx-remote` — articles live as `.mdx` files in `/content/articles`; a typed `content/videos.ts` holds the YouTube list. (Note in the README how to add a new article/video. Optionally leave a clean seam to swap in Sanity/Contentful later.)
- **SEO:** Next Metadata API per route, dynamic OG images via `next/og`, `app/sitemap.ts`, `app/robots.ts`, JSON‑LD (`Organization` sitewide, `Article` per post).
- **Quality:** ESLint + Prettier + TypeScript strict. Deploy target: **Vercel**.

## The signature 3D experience (the "unique to industry" centerpiece)

Build a scroll‑driven hero + journey called **"From Pit to Bar"** — a single continuous 3D scene that mirrors Base Aurum's actual process. Use React Three Fiber with an HDRI environment map so the gold reads as real metal (PBR: high metalness, low roughness), subtle Bloom, and a shallow depth of field.

1. **Hero (top):** a slowly rotating, photoreal **gold doré bar** stamped "BASE AURUM · Au", floating over a dark forest‑green stage with drifting gold‑dust particles. It reacts subtly to cursor/gyro. Headline and CTAs overlay it.
2. **On scroll, the same scene transforms through the real stages** (tie each to a short caption): **raw ore** chunks → **crush & mill** (chunks shatter into a fine particle field) → **leach** (particles swirl through a tank/vortex) → **carbon & smelt** (particles coalesce and glow molten) → **the finished stamped bar** re‑forms. Drive this with GSAP ScrollTrigger controlling camera + material + particle state.
3. **Interactive East Africa map section:** a stylized low‑poly / extruded 3D map with glowing gold nodes for the five countries and the named sites (Nyatike, Rakwaro, Geita, Karamoja). Hover/tap a node to reveal a small card (site name, status: completed / in development, one line). Completed vs in‑development nodes styled differently.
4. **Ambient touches:** gold‑dust particle motes, a faint oversized "Au" watermark, tasteful Bloom. Keep it elegant, not gamey.

**Hard requirements for the 3D:**
- Load it with `next/dynamic` (`ssr:false`) inside `<Suspense>`; the page's text/content renders and is fully readable/crawlable **without** the 3D.
- Respect `prefers-reduced-motion`: fall back to a static, high‑quality poster image (or a single gentle rotation) — no scroll hijack.
- On mobile / low‑power (use drei `PerformanceMonitor` + `AdaptiveDpr`): reduce particle counts, clamp DPR, or serve the static fallback. Target 60fps desktop, no jank on mid‑range mobile.
- Use `frameloop="demand"` where possible and pause rendering when the canvas is offscreen.
- Provide graceful fallbacks if WebGL is unavailable.

If a full GLTF bar is heavy, procedurally model the bar with a rounded box + beveled geometry and an emissive stamped label — no external asset required. Offer 2 alternative signature concepts in comments the client can switch to: (a) an interactive **spinning gold nugget → refined coin** morph, or (b) a **liquid‑gold "trust ledger"** where verified deals light up nodes.

## Design system

- **Palette (dark, premium, forest‑green + charcoal + antique gold):** deep charcoal‑green backgrounds `#0b1410 / #0f1d16 / #16291f`; warm parchment for light sections `#f6f3ea / #ece7d8`; ink `#1b251f`; forest‑green accent `#1f4a3a`; **restrained** antique gold `#c89a2f / #d8c49c` used sparingly (accents, hairlines, the 3D metal). Landing/hero dark green; inner content sections light parchment; dark footer.
- **Type:** headings **Hanken Grotesk**, body **Inter** (Google Fonts via `next/font`). Tight tracking on display headings. Classy, minimal, lots of whitespace.
- **Motion:** smooth Lenis scrolling; section reveals on enter; respect reduced‑motion everywhere.

## Pages & sections

- **Home:** 3D "Pit to Bar" hero + journey; three business lines; East Africa 3D map/footprint; "why trust us"; a moving marquee tagline strip; strong CTA. (Keep the *content* readable without 3D.)
- **About:** story, the five leaching projects (completed vs in development) with the real locations/status, environment & community commitments, the sourcing network across five countries (with the KYC/OECD framing).
- **Process:** the CIL steps (crush → mill → leach → carbon → electrowin → smelt → detox), CIL vs mercury (85–92% vs 40–60%), certified assay lab, the pit‑to‑buyer trust chain.
- **Opportunity:** "The Gold Gap" thesis, value gap, why‑now, market size (TAM/SAM/SOM as indicative), three revenue streams, partner/investor CTA (keep confidential figures off the public site — "request the confidential briefing"). Forward‑looking disclaimer.
- **Insights:** articles (from MDX) as cards + a videos section using a **click‑to‑play YouTube facade** (show the thumbnail, load the iframe on click, always include a "Watch on YouTube" link). Reuse video IDs `yAouzZpWYPU`, `OStsnxKRjTg`.
- **Article pages:** MDX‑rendered, full SEO (canonical, OG, Twitter, JSON‑LD Article), clean reading typography.
- **Contact:** clear contact details + a form (wire to Formspree/Resend or leave a documented `TODO` for the endpoint), plus "what happens next". One primary "Get in touch" CTA in the nav (no separate Contact nav link).

## Non‑negotiable requirements

- **Performance:** Lighthouse ≥ 90 on Performance/SEO/Best‑Practices/Accessibility for the non‑3D content; 3D lazy‑loaded and code‑split so it never blocks First Contentful Paint. Optimize images with `next/image`.
- **Accessibility:** semantic HTML, keyboard navigable, focus states, alt text, reduced‑motion honored, sufficient contrast.
- **SEO:** per‑route metadata, sitemap.ts, robots.ts, JSON‑LD, dynamic OG images, one H1 per page, descriptive titles/descriptions.
- **Responsive:** flawless from 360px to ultrawide.
- **Content is real:** use the company facts above; mark anything unknown with an obvious `TODO`.

## Deliverables

1. A runnable Next.js repo: `npm install && npm run dev` works with zero errors.
2. Clean structure: `app/` routes, `components/` (with a `three/` subfolder for R3F), `content/articles/*.mdx`, `content/videos.ts`, `lib/`, `public/` (put the provided photos here).
3. A `README.md` explaining: how to run/deploy on Vercel, how to add an article (drop an `.mdx` file + frontmatter), how to add a video (one line in `videos.ts`), where to set the domain and contact endpoint, and how to swap the 3D concept.
4. Reduced‑motion and no‑WebGL fallbacks demonstrably working.

## Acceptance criteria

- Text content of every page is present in the HTML without JS (crawlable), and the 3D enhances but never gates it.
- The "Pit to Bar" scene runs smoothly on desktop and degrades gracefully on mobile / reduced‑motion / no‑WebGL.
- Palette, fonts and tone match the design system.
- Lighthouse targets met; no console errors.

**Start by** scaffolding the Next.js + TypeScript + Tailwind project, adding the fonts and design tokens, and getting a deployable skeleton of all routes with real copy. **Then** build the Insights/MDX + SEO plumbing. **Then** implement the 3D hero and "Pit to Bar" journey with all fallbacks. Ask me only if a decision is truly blocking; otherwise choose sensible defaults and note them.
