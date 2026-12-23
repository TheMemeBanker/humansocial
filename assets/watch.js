(async function () {
  const { CLIPS, Player, fmt, reduce } = window.HS;
  const feed = document.getElementById("feed"), tpl = document.getElementById("clip-tpl");
  const players = [], liked = new Set();
  const mine = window.LocalClips ? await LocalClips.all() : [];
  const items = [
    ...mine.map((m) => ({ local: true, id: "mine-" + m.id, key: m.id, blob: m.blob, who: m.who || "you", cap: m.cap || "", snd: "original sound · " + (m.who || "you"), av: "#8d99f8", likes: 0, coms: 0 })),
    ...CLIPS.map((c, i) => ({ ...c, id: "clip-" + i })),
  ];

  function videoPlayer(v, bar) {
    v.addEventListener("timeupdate", () => { if (v.duration && isFinite(v.duration)) bar.style.width = (v.currentTime / v.duration) * 100 + "%"; });
    return { play() { v.play().catch(() => {}); }, pause() { v.pause(); }, still() {}, get running() { return !v.paused; } };
  }

  items.forEach((c, i) => {
    const el = tpl.content.firstElementChild.cloneNode(true);
    el.id = c.id; el.dataset.i = i;
    el.querySelector(".av").style.background = c.av;
    el.querySelector(".h").textContent = "@" + c.who;
    el.querySelector(".cap").textContent = c.cap;
    el.querySelector(".s").textContent = c.snd;
    el.querySelector(".like b").textContent = fmt(c.likes);
    el.querySelector(".com b").textContent = fmt(c.coms);
    const bar = el.querySelector(".bar i");
    let p;
    if (c.local) {
      const cv = el.querySelector("canvas"), v = document.createElement("video");
      v.playsInline = true; v.loop = true; v.muted = true; v.preload = "metadata"; v.src = URL.createObjectURL(c.blob);
      cv.replaceWith(v);
      el.querySelector(".sample").outerHTML = '<span class="mine">Your clip · only on this device</span>';
      const del = document.createElement("button"); del.type = "button"; del.className = "del"; del.textContent = "Delete";
      del.addEventListener("click", async () => { if (!confirm("Delete this clip from this device?")) return; await LocalClips.remove(c.key); v.pause(); URL.revokeObjectURL(v.src); el.remove(); toast("Clip deleted"); });
      const um = document.createElement("button"); um.type = "button"; um.className = "unmute"; um.textContent = "Sound off";
      um.addEventListener("click", () => { v.muted = !v.muted; um.textContent = v.muted ? "Sound off" : "Sound on"; });
      el.append(del, um);
      p = videoPlayer(v, bar);
    } else {
      p = Player(el.querySelector("canvas"), c.scene, { duration: 9, onProgress: (f) => (bar.style.width = f * 100 + "%") });
      p.still();
    }
    feed.appendChild(el); players.push(p);

    const likeBtn = el.querySelector(".like");
    const setLike = (on) => {
      on ? liked.add(i) : liked.delete(i);
      likeBtn.classList.toggle("on", on); likeBtn.setAttribute("aria-pressed", on);
      likeBtn.querySelector("b").textContent = fmt(c.likes + (on ? 1 : 0));
    };
    likeBtn.addEventListener("click", () => setLike(!liked.has(i)));
    el.querySelector(".com").addEventListener("click", () => toast("Replies open with the app"));
    el.querySelector(".shr").addEventListener("click", async () => {
      if (c.local) { toast("Your clip is only on this device. Download it from the Share page to send it."); return; }
      const url = location.origin + "/watch/#" + c.id;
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
      el._t = setTimeout(() => toggle(el), 290);
    });
  });

  const idx = (el) => +el.dataset.i;
  let cur = feed.firstElementChild;
  function toggle(el) { const p = players[idx(el)]; if (p.running) { p.pause(); el.classList.add("is-paused"); } else { p.play(); el.classList.remove("is-paused"); } }
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    const p = players[idx(e.target)];
    if (e.isIntersecting && e.intersectionRatio > 0.6) { cur = e.target; if (!reduce) { p.play(); e.target.classList.remove("is-paused"); } history.replaceState(null, "", "#" + e.target.id); }
    else p.pause();
  }), { root: feed, threshold: [0, 0.6, 1] });
  [...feed.children].forEach((el) => io.observe(el));

  const go = (d) => { const n = d > 0 ? cur.nextElementSibling : cur.previousElementSibling; if (n) n.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
  addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea")) return;
    if (e.key === "ArrowDown" || e.key === "j") { e.preventDefault(); go(1); }
    else if (e.key === "ArrowUp" || e.key === "k") { e.preventDefault(); go(-1); }
    else if (e.key === " ") { e.preventDefault(); toggle(cur); }
    else if (e.key === "l" || e.key === "L") cur.querySelector(".like").click();
  });
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target && target.parentElement === feed) requestAnimationFrame(() => target.scrollIntoView());
})();
