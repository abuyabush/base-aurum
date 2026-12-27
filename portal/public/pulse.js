// Counts visits for Admin > Insights, on the website and in the private
// network. No cookies, nothing anyone types, no internet addresses: only which
// pages open, what is pressed, what goes wrong, and ratings people choose to
// give. Pages opt in with a data-pulse attribute: "site", "open" or "member".
(() => {
  if (window.__pulse) return;
  window.__pulse = true;
  const HOME = new URL(document.currentScript.src).origin;
  const zone = () => document.querySelector("[data-pulse]")?.dataset.pulse;
  const cut = (s, n = 80) => String(s ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  // Private addresses can hold record numbers and one-time links: both are removed.
  const tidy = (p) => {
    p = p.replace(/\/+$/, "") || "/";
    return zone() === "site" ? p : p.replace(/\/(reset|apply\/done)\/.*/, "/$1").replace(/\/\d+(?=\/|$)/g, "/:id").replace(/\/[\w-]{24,}/g, "/:id");
  };
  const store = (area, k, v) => { try { return v === undefined ? area().getItem(k) : area().setItem(k, v); } catch { return null; } };
  const local = () => localStorage, session = () => sessionStorage;

  /* ---------------- choosing not to be counted ---------------- */
  const choice = new URLSearchParams(location.search).get("count");
  if (choice === "off" || choice === "on") {
    store(local, "ba-count", choice);
    addEventListener("load", () => setTimeout(() => toast(choice === "off" ? "Your visits are no longer counted on this device." : "Your visits are counted again on this device."), 1200));
  }
  const off = store(local, "ba-count") === "off" || navigator.globalPrivacyControl || navigator.doNotTrack === "1" || navigator.webdriver;

  /* ---------------- sending ---------------- */
  let queue = [], kept = "";
  const post = (data) => fetch(HOME + "/pulse", { method: "POST", keepalive: true, headers: { "Content-Type": "text/plain" }, body: JSON.stringify(data) });
  function visit() { // one number for this tab, forgotten when it closes or after half an hour away
    // Kept in memory too: the store can already be closed while a page is leaving.
    const [id, at] = (kept || store(session, "ba-visit") || "").split("|");
    const v = id && Date.now() - at < 1_800_000 ? id : Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
    kept = v + "|" + Date.now();
    store(session, "ba-visit", kept);
    return v;
  }
  function from() {
    const tag = new URLSearchParams(location.search).get("utm_source");
    if (tag) return cut(tag, 40);
    try { const h = new URL(document.referrer).host; return h === location.host ? "" : h; } catch { return ""; }
  }
  const source = from();
  function flush() {
    if (!queue.length) return;
    const events = queue.splice(0, 30);
    post({ visit: visit(), zone: zone() || "open", source, wide: innerWidth, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, events }).catch(() => {});
  }
  function add(kind, label = "", value = 0, path = page) {
    if (off || !path || !zone()) return;
    queue.push({ kind, path, label: cut(label), value: Math.round(value) });
    if (queue.length >= 20) flush();
  }
  setInterval(flush, 3000);

  /* ---------------- pages, time and reading depth ---------------- */
  let page = "", spent = 0, depth = 0, last = performance.now(), active = last, paint = 0, faults = 0;
  let opening = 0; // a page is counted once its title is known, or when it is left
  function opened() {
    if (!opening) return;
    clearTimeout(opening);
    opening = 0;
    add(document.title.startsWith("404") || document.querySelector("[data-missing]") ? "missing" : "view");
    look();
  }
  function leave() {
    if (page && spent >= 1000) add("time", String(depth), spent / 1000);
    spent = 0;
    if (paint) { add("load", "", paint); paint = -1; }
  }
  const tick = () => {
    const t = performance.now();
    // Only while the page is in front and someone is there.
    if (!document.hidden && t - active < 60_000) spent += Math.min(t - last, 2000);
    last = t;
    const p = zone() ? tidy(location.pathname) : "";
    if (p !== page) {
      opened();
      leave();
      page = p; depth = 0; faults = 0;
      if (page) opening = setTimeout(opened, 250);
    }
    button();
  };
  function look() {
    const h = document.documentElement.scrollHeight;
    if (page) depth = Math.max(depth, Math.min(100, Math.round(((scrollY + innerHeight) / h) * 100)));
  }
  for (const e of ["scroll", "pointermove", "keydown", "touchstart"]) addEventListener(e, () => { active = performance.now(); if (e === "scroll") look(); }, { passive: true });
  addEventListener("visibilitychange", () => { if (document.hidden) { opened(); leave(); flush(); } });
  addEventListener("pagehide", () => { opened(); leave(); flush(); });
  try {
    new PerformanceObserver((l) => { if (paint >= 0) paint = l.getEntries().at(-1).startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  } catch {}

  /* ---------------- what is pressed ---------------- */
  const words = (el) => { // the label without the small note under it
    const c = el.cloneNode(true);
    c.querySelectorAll("small,svg,[aria-hidden=true]").forEach((x) => x.remove());
    return cut(c.textContent) || cut(el.textContent);
  };
  let presses = [];
  addEventListener("click", (e) => {
    if (e.target.closest?.("#ba-pulse")) return;
    const el = e.target.closest?.("a,button,summary");
    const t = performance.now();
    presses = presses.filter((p) => t - p.t < 1000 && Math.hypot(p.x - e.clientX, p.y - e.clientY) < 30).concat({ t, x: e.clientX, y: e.clientY });
    const site = zone() === "site";
    const to = el?.href ? new URL(el.href, location.href) : null;
    // Names of members and deals can appear in private links, so only their address is kept.
    const name = !el ? "" : site ? el.getAttribute("aria-label") || words(el) : to ? "Link to " + tidy(to.pathname) : el.closest(".bell,.viewing") ? "" : el.textContent;
    if (presses.length === 4 && !e.target.closest("input,textarea,select,label")) add("stuck", name || "A part of the page that is not a button");
    if (!el || presses.length > 1) return;
    if (to?.protocol === "mailto:") add("contact", "Email");
    else if (to?.protocol === "tel:") add("contact", "Telephone");
    else if (to && /(^|\.)wa\.me$|whatsapp\.com$/.test(to.host)) add("contact", "WhatsApp");
    else if (name) add("click", name);
  }, true);

  /* ---------------- forms: started, sent, not accepted ---------------- */
  const begun = new Set();
  addEventListener("input", (e) => {
    const f = e.target.form;
    const name = f && !f.closest("#ba-pulse") && f.dataset.form !== "" && (f.dataset.form || f.querySelector("button:not([type=button])")?.textContent);
    if (!name || begun.has(page + name)) return;
    begun.add(page + name);
    add("form-start", name);
  }, true);
  // Forms and the chat report results with: dispatchEvent(new CustomEvent("ba-pulse",{detail:{kind,label}}))
  addEventListener("ba-pulse", (e) => {
    add(e.detail.kind, e.detail.label);
    if (/sent|failed/.test(e.detail.kind)) flush();
  });

  /* ---------------- what breaks ---------------- */
  const fault = (text) => { if (faults++ < 5) add("error", text); };
  addEventListener("error", (e) => {
    const src = e.target !== window && (e.target.currentSrc || e.target.src || e.target.href);
    if (src) { const u = new URL(src, location.href); if (u.origin === location.origin) fault("Did not load: " + u.pathname.split("/").pop()); }
    else if (e.message && (e.filename || "").startsWith(location.origin)) fault(e.message);
  }, true);
  addEventListener("unhandledrejection", (e) => { const m = e.reason?.message; if (m && !/abort/i.test(m)) fault(m); });

  /* ---------------- ratings ---------------- */
  const CSS = `#ba-pulse{--ink:#111210;--paper:#fbf9f5;--gold:#7d6029;position:fixed;right:18px;bottom:18px;z-index:100;font:400 15px/1.5 var(--font-inter,var(--f-sans,system-ui)),sans-serif;color:var(--ink)}
#ba-pulse *{box-sizing:border-box;margin:0;text-transform:none;font:inherit;letter-spacing:0}
#ba-pulse [hidden]{display:none}
#ba-pulse button{cursor:pointer;color:inherit}
#ba-pulse :focus-visible{outline:2px solid var(--gold);outline-offset:2px}
#ba-pulse .bp-open,#ba-pulse .bp-toast{background:var(--paper);border:1px solid rgba(17,18,16,.28);border-radius:999px;padding:9px 18px;font-size:14px;font-weight:500;box-shadow:0 10px 30px -14px rgba(17,18,16,.5)}
#ba-pulse .bp-box{width:min(370px,calc(100vw - 36px));max-height:calc(100vh - 36px);overflow:auto;background:var(--paper);border:1px solid rgba(17,18,16,.2);border-radius:20px;padding:22px;box-shadow:0 30px 70px -24px rgba(17,18,16,.55)}
#ba-pulse .bp-top{display:flex;justify-content:space-between;gap:12px;align-items:flex-start}
#ba-pulse h2{font-size:18px;font-weight:600;line-height:1.35}
#ba-pulse .bp-x{background:none;border:0;padding:0 6px;font-size:22px;line-height:1.2}
#ba-pulse fieldset{border:0;padding:0;margin-top:16px;min-width:0}
#ba-pulse legend,#ba-pulse .bp-lab{display:block;font-size:14px;font-weight:600;margin-bottom:8px;padding:0}
#ba-pulse .bp-row{display:flex;gap:7px}
#ba-pulse .bp-row label{flex:1;position:relative}
#ba-pulse .bp-row input{position:absolute;opacity:0;inset:0;width:100%;height:100%;min-height:0;cursor:pointer}
#ba-pulse .bp-row span{display:block;text-align:center;border:1px solid rgba(17,18,16,.3);border-radius:10px;padding:9px 4px;background:#fff}
#ba-pulse .bp-row input:checked+span{background:var(--ink);color:var(--paper);border-color:var(--ink)}
#ba-pulse .bp-row input:focus-visible+span{outline:2px solid var(--gold);outline-offset:2px}
#ba-pulse .bp-ends{display:flex;justify-content:space-between;font-size:12.5px;color:#63645f;margin-top:5px}
#ba-pulse textarea{width:100%;border:1px solid rgba(17,18,16,.3);border-radius:10px;padding:10px 12px;min-height:80px;background:#fff;resize:vertical}
#ba-pulse .bp-note{font-size:12.5px;color:#63645f;margin-top:6px}
#ba-pulse .bp-go{background:var(--ink);color:var(--paper);border:0;border-radius:999px;padding:11px 22px;font-weight:500;margin-top:14px}
#ba-pulse .bp-err{color:#8d2f22;font-size:14px;margin-top:10px}
@media print{#ba-pulse{display:none}}`;
  let root, opener;
  function mount() {
    if (root) return root;
    root = document.createElement("div");
    root.id = "ba-pulse";
    const style = document.createElement("style");
    style.textContent = CSS;
    document.head.append(style);
    document.body.append(root);
    return root;
  }
  let ready = false;
  const later = () => setTimeout(() => (ready = true), 1500);
  document.readyState === "complete" ? later() : addEventListener("load", later);
  function button() {
    if (!ready) return;
    const wanted = !!zone();
    if (!wanted) { if (root) root.replaceChildren(); opener = null; return; }
    // On long pages it waits until people have started reading.
    const top = scrollY < 400 && document.documentElement.scrollHeight > innerHeight + 800;
    if (opener) opener.hidden = top && document.activeElement !== opener;
    if (opener?.isConnected || root?.querySelector(".bp-box,.bp-toast")) return;
    mount().innerHTML = '<button type="button" class="bp-open">Give feedback</button>';
    opener = root.firstChild;
    opener.hidden = top;
    opener.onclick = ask;
  }
  function toast(text) {
    mount().innerHTML = '<p class="bp-toast" role="status"></p>';
    root.firstChild.textContent = text;
    setTimeout(() => root.replaceChildren(), 6000);
  }
  function ask() {
    const member = zone() === "member";
    root.innerHTML = `<form class="bp-box" role="dialog" aria-labelledby="ba-q" novalidate>
      <div class="bp-top"><h2 id="ba-q">${member ? "How is the private network working for you?" : "How was your visit?"}</h2><button type="button" class="bp-x" aria-label="Close">×</button></div>
      <fieldset><legend>Your rating</legend><div class="bp-row">${[1, 2, 3, 4, 5].map((n) => `<label><input type="radio" name="score" value="${n}" aria-label="${n} out of 5"><span>${n}</span></label>`).join("")}</div><div class="bp-ends"><span>Poor</span><span>Excellent</span></div></fieldset>
      <fieldset><legend>Did you find what you came for?</legend><div class="bp-row">${[["yes", "Yes"], ["partly", "Partly"], ["no", "No"]].map(([v, l]) => `<label><input type="radio" name="found" value="${v}"><span>${l}</span></label>`).join("")}</div></fieldset>
      <fieldset><label class="bp-lab" for="ba-c">What should we improve?</label><textarea id="ba-c" name="comment" maxlength="1000"></textarea>
      <p class="bp-note">${member ? "Our team can see which account this came from, so we can put things right." : "This is anonymous. Please leave out names and private details. For a reply, use the contact page."}</p></fieldset>
      <p class="bp-err" role="alert" hidden></p><button class="bp-go">Send feedback</button></form>`;
    const f = root.firstChild, err = f.querySelector(".bp-err");
    const shut = () => { root.replaceChildren(); button(); opener?.focus(); };
    f.querySelector(".bp-x").onclick = shut;
    f.onkeydown = (e) => { if (e.key === "Escape") shut(); };
    f.querySelector("input").focus();
    f.onsubmit = async (e) => {
      e.preventDefault();
      const d = new FormData(f), say = (t) => { err.textContent = t; err.hidden = false; };
      if (!d.get("score")) return say("Please choose a rating from 1 to 5.");
      f.querySelector(".bp-go").disabled = true;
      try {
        const r = await post({ zone: zone(), wide: innerWidth, feedback: { path: tidy(location.pathname), score: Number(d.get("score")), found: d.get("found") || "", comment: d.get("comment") } });
        if (!r.ok) throw 0;
        toast("Thank you. Your feedback has reached our team.");
      } catch {
        f.querySelector(".bp-go").disabled = false;
        say("It could not be sent just now. Please try again in a moment.");
      }
    };
  }

  tick();
  setInterval(tick, 400);
})();
