/* =====================================================================
   BASE AURUM — SITE CONTENT
   Edit this one file to add videos or list articles. No coding needed.
   After editing, just save the file — the Insights page updates itself.
   ===================================================================== */

/* Your live web address. Used for SEO links in articles & sitemap.
   Change this to your real domain once the site is online.            */
var SITE_URL = "https://www.baseaurum.africa";

/* ---------------------------------------------------------------------
   VIDEOS  —  the easy "video slot"
   To ADD a video:
     1. Copy one line below (the whole { ... } line).
     2. Paste it at the TOP of the list.
     3. Change the id, title and desc.
   The "id" is the code in your YouTube link:
     https://youtu.be/YAOUZZPWYPU        -> id: "YAOUZZPWYPU"
     https://youtube.com/watch?v=ABC123  -> id: "ABC123"
   Works for any YouTube video (yours or others).
--------------------------------------------------------------------- */
var VIDEOS = [
  { id: "yAouzZpWYPU", title: "How a leaching site looks", desc: "Inside a working gold leaching site." },
  { id: "OStsnxKRjTg", title: "One of our leaching sites", desc: "A closer look at a Base Aurum site." }
  // , { id: "PASTE_ID_HERE", title: "Laboratory walk-through", desc: "A walk-through of our assay lab." }
];

/* ---------------------------------------------------------------------
   ARTICLES  —  the list shown on the Insights page
   Each article is ALSO a file inside the /articles folder (that file is
   what Google reads for SEO). The easiest way to create one is to open
   studio.html, write your article, and click "Download article".
   Then add ONE line here so it appears in the list:
--------------------------------------------------------------------- */
var ARTICLES = [
  {
    slug: "kenya-gold-formalisation",   // must match the file name in /articles (without .html)
    title: "Why Kenya's gold sector is formalising — and what it means for miners",
    date: "2026-06-20",
    author: "Base Aurum",
    excerpt: "Kenya reopened mining licences in 2024. Here is how formalisation is reshaping the gold trade across Migori and the wider region.",
    cover: "assets/open-pit.jpg",
    tags: ["Kenya", "Regulation", "ASM"]
  }
];
