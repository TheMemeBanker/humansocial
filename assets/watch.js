(function () {
  const { CLIPS, Player, fmt, reduce } = window.HS;
  const feed = document.getElementById("feed"), tpl = document.getElementById("clip-tpl");
  const players = [], liked = new Set();
  CLIPS.forEach((c, i) => {
    const el = tpl.content.firstElementChild.cloneNode(true);
    el.id = "clip-" + i; el.dataset.i = i;
    el.querySelector(".av").style.background = c.av;
    el.querySelector(".h").textContent = "@" + c.who;
    el.querySelector(".cap").textContent = c.cap;
    el.querySelector(".s").textContent = c.snd;
    el.querySelector(".like b").textContent = fmt(c.likes);
    el.querySelector(".com b").textContent = fmt(c.coms);
    feed.appendChild(el);
    const bar = el.querySelector(".bar i");
    const p = Player(el.querySelector("canvas"), c.scene, { duration: 9, onProgress: (f) => (bar.style.width = f * 100 + "%") });
    p.still(); players.push(p);

    const likeBtn = el.querySelector(".like");
    const setLike = (on) => {
      on ? liked.add(i) : liked.delete(i);
      likeBtn.classList.toggle("on", on); likeBtn.setAttribute("aria-pressed", on);
      likeBtn.querySelector("b").textContent = fmt(c.likes + (on ? 1 : 0));
    };
    likeBtn.addEventListener("click", () => setLike(!liked.has(i)));
    el.querySelector(".com").addEventListener("click", () => toast("Replies open with the app"));
    el.querySelector(".shr").addEventListener("click", async () => {
      const url = location.origin + "/watch/#clip-" + i;
      try { if (navigator.share) { await navigator.share({ title: "HumanSocial", text: c.cap, url }); return; } } catch (e) { if (e.name === "AbortError") return; }
      try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch { toast(url); }
    });
    let lastTap = 0;
    el.querySelector(".tap").addEventListener("click", (e) => {
      const now = Date.now();
      if (now - lastTap < 280) {
        setLike(true);
        const b = document.createElement("span"); b.className = "burst"; b.textContent = "❤";
        const r = el.getBoundingClientRect(); b.style.left = e.clientX - r.left + "px"; b.style.top = e.clientY - r.top + "px"; b.style.color = "#ff8f80";
        el.appendChild(b); setTimeout(() => b.remove(), 800); lastTap = 0; clearTimeout(el._t); return;
      }
      lastTap = now;
      el._t = setTimeout(() => toggle(i), 290);
    });
  });

  let cur = 0;
  function toggle(i) { const p = players[i], el = feed.children[i]; if (p.running) { p.pause(); el.classList.add("is-paused"); } else { p.play(); el.classList.remove("is-paused"); } }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const i = +e.target.dataset.i;
    if (e.isIntersecting && e.intersectionRatio > 0.6) { cur = i; if (!reduce) { players[i].play(); e.target.classList.remove("is-paused"); } history.replaceState(null, "", "#clip-" + i); }
    else players[i].pause();
  }), { root: feed, threshold: [0, 0.6, 1] });
  [...feed.children].forEach((el) => io.observe(el));

  const go = (d) => { const n = Math.max(0, Math.min(CLIPS.length - 1, cur + d)); feed.children[n].scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
  addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea")) return;
    if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); go(-1); }
    else if (e.key === " ") { e.preventDefault(); toggle(cur); }
    else if (e.key === "l" || e.key === "L") feed.children[cur].querySelector(".like").click();
  });
  const m = location.hash.match(/clip-(\d+)/);
  if (m && feed.children[+m[1]]) requestAnimationFrame(() => feed.children[+m[1]].scrollIntoView());
})();
