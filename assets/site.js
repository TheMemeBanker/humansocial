(function () {
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];

  // offline shell
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));

  // mobile menu
  const m = $(".menu"), sheet = $(".sheet");
  if (m && sheet) m.addEventListener("click", () => { const o = sheet.classList.toggle("open"); m.setAttribute("aria-expanded", o); });

  // reveal on scroll
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  // year
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));

  // toast
  window.toast = (msg) => { let t = $(".toast"); if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add("show"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("show"), 1800); };

  // copy buttons
  $$("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); toast("Address copied"); } catch { toast(b.dataset.copy); }
  }));

  if (!window.HS) return;
  const { CLIPS, Player, fmt, reduce } = window.HS;

  // hero phone: cycle scenes
  const hero = $("#hero-canvas");
  if (hero) {
    let i = 0; const bar = $("#hero-bar"), who = $("#hero-who"), cap = $("#hero-cap"), snd = $("#hero-snd"), av = $("#hero-av"), likes = $("#hero-likes"), coms = $("#hero-coms");
    const set = (k) => { const c = CLIPS[k]; who.textContent = "@" + c.who; cap.textContent = c.cap; snd.textContent = c.snd; av.style.background = c.av; likes.textContent = fmt(c.likes); coms.textContent = fmt(c.coms); };
    const p = Player(hero, CLIPS[0].scene, { duration: 6, onProgress: (f) => { bar.style.width = f * 100 + "%"; if (f < last) { i = (i + 1) % CLIPS.length; p.setScene(CLIPS[i].scene); set(i); } last = f; } });
    let last = 0; set(0);
    const start = () => { if (reduce) p.still(); else new IntersectionObserver(([e]) => (e.isIntersecting ? p.play() : p.pause())).observe(hero); };
    if (document.readyState === "complete") setTimeout(start, 200); else addEventListener("load", () => setTimeout(start, 200), { once: true });
  }

  // auto-play decorative canvases
  const lazy = (el, fn) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { rootMargin: "200px" }); o.observe(el); };
  $$("canvas[data-auto]").forEach((cv) => lazy(cv, () => { const p = Player(cv, cv.dataset.scene); p.still(); if (!reduce) new IntersectionObserver(([e]) => (e.isIntersecting ? p.play() : p.pause())).observe(cv); }));

  // tiles
  $$(".tile canvas").forEach((cv) => lazy(cv.closest(".tile"), () => {
    const p = Player(cv, cv.dataset.scene);
    p.still();
    if (reduce) return;
    const tile = cv.closest(".tile");
    const vis = new IntersectionObserver(([e]) => { if (!e.isIntersecting) p.pause(); else if (matchMedia("(hover: none)").matches) p.play(); }, { threshold: 0.5 });
    vis.observe(tile);
    tile.addEventListener("mouseenter", () => p.play()); tile.addEventListener("mouseleave", () => p.pause());
    tile.addEventListener("focus", () => p.play()); tile.addEventListener("blur", () => p.pause());
  }));
})();
