/* HumanSocial sample clips: procedural canvas scenes, no video files, no tracking. */
(function () {
  const TAU = Math.PI * 2;
  const rnd = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

  const scenes = {
    sunset(c, w, h, t, r) {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#2a1f5c"); g.addColorStop(0.45, "#c3618f"); g.addColorStop(0.7, "#ffb27a"); g.addColorStop(1, "#ffd66b");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const sy = h * 0.58 + Math.sin(t * 0.4) * 6;
      c.fillStyle = "rgba(255,240,200,.95)"; c.beginPath(); c.arc(w / 2, sy, w * 0.2, 0, TAU); c.fill();
      for (let L = 0; L < 5; L++) {
        const y0 = h * (0.62 + L * 0.08);
        c.fillStyle = ["#7d6bc9", "#5c4fb0", "#433b93", "#2f2a72", "#211d55"][L];
        c.beginPath(); c.moveTo(0, h);
        for (let x = 0; x <= w + 6; x += 6) c.lineTo(x, y0 + Math.sin(x * 0.018 + t * (1 + L * 0.35) + L) * (8 + L * 3));
        c.lineTo(w, h); c.fill();
      }
      for (let i = 0; i < 4; i++) {
        const x = ((t * 22 + i * 90) % (w + 60)) - 30, y = h * 0.25 + i * 26;
        c.strokeStyle = "rgba(30,20,60,.55)"; c.lineWidth = 2; c.beginPath();
        c.moveTo(x - 8, y); c.quadraticCurveTo(x - 4, y - 5 - Math.sin(t * 6 + i) * 3, x, y); c.quadraticCurveTo(x + 4, y - 5 - Math.sin(t * 6 + i) * 3, x + 8, y); c.stroke();
      }
    },
    confetti(c, w, h, t, r) {
      c.fillStyle = "#14142a"; c.fillRect(0, 0, w, h);
      const R = rnd(7), cols = ["#8d99f8", "#ff8f80", "#ffd66b", "#7fe3c4", "#ffffff"];
      for (let i = 0; i < 120; i++) {
        const x0 = R() * w, sp = 40 + R() * 90, ph = R() * 10, y = ((t * sp + R() * h * 2) % (h + 40)) - 20;
        const x = x0 + Math.sin(t * 2 + ph) * 18;
        c.save(); c.translate(x, y); c.rotate(t * 3 + ph); c.scale(1, Math.cos(t * 4 + ph));
        c.fillStyle = cols[i % 5]; c.fillRect(-5, -3, 10, 6); c.restore();
      }
      const s = 1 + Math.sin(t * 3) * 0.04;
      c.save(); c.translate(w / 2, h * 0.42); c.scale(s, s);
      c.font = `600 ${Math.round(w * 0.16)}px Fredoka, system-ui`; c.textAlign = "center"; c.fillStyle = "#fff";
      c.fillText("we did it", 0, 0); c.restore();
    },
    lava(c, w, h, t, r) {
      c.fillStyle = "#1b1040"; c.fillRect(0, 0, w, h);
      c.globalCompositeOperation = "lighter";
      const cols = ["255,143,128", "141,153,248", "255,214,107", "127,227,196", "200,120,255"];
      for (let i = 0; i < 7; i++) {
        const x = w * (0.5 + 0.38 * Math.sin(t * (0.3 + i * 0.07) + i * 2)), y = h * (0.5 + 0.42 * Math.sin(t * (0.23 + i * 0.05) + i));
        const rad = w * (0.32 + 0.08 * Math.sin(t + i));
        const g = c.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, `rgba(${cols[i % 5]},.8)`); g.addColorStop(1, `rgba(${cols[i % 5]},0)`);
        c.fillStyle = g; c.fillRect(0, 0, w, h);
      }
      c.globalCompositeOperation = "source-over";
    },
    city(c, w, h, t, r) {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0b0d24"); g.addColorStop(1, "#2a1846");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const R = rnd(11);
      for (let i = 0; i < 40; i++) {
        const x = (R() * w + t * (6 + R() * 14)) % w, y = R() * h * 0.7, rad = 8 + R() * 30;
        const col = ["255,214,107", "255,143,128", "141,153,248"][i % 3];
        const gg = c.createRadialGradient(x, y, 0, x, y, rad); gg.addColorStop(0, `rgba(${col},.55)`); gg.addColorStop(1, `rgba(${col},0)`);
        c.fillStyle = gg; c.beginPath(); c.arc(x, y, rad, 0, TAU); c.fill();
      }
      const R2 = rnd(3); let x = 0;
      c.fillStyle = "#08081a";
      while (x < w) { const bw = 24 + R2() * 46, bh = h * (0.18 + R2() * 0.3); c.fillRect(x, h - bh, bw, bh);
        for (let wy = h - bh + 8; wy < h - 8; wy += 12) for (let wx = x + 5; wx < x + bw - 6; wx += 9)
          if (R2() > 0.55) { c.fillStyle = `rgba(255,214,107,${0.35 + 0.35 * Math.sin(t * 2 + wx + wy)})`; c.fillRect(wx, wy, 4, 5); c.fillStyle = "#08081a"; }
        x += bw + 2; }
    },
    rain(c, w, h, t, r) {
      const g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, "#1f3a5c"); g.addColorStop(1, "#0e1a30");
      c.fillStyle = g; c.fillRect(0, 0, w, h);
      const R = rnd(5);
      for (let i = 0; i < 18; i++) { const x = R() * w, y = R() * h, rad = 20 + R() * 50, col = i % 2 ? "255,214,107" : "255,143,128";
        const gg = c.createRadialGradient(x, y, 0, x, y, rad); gg.addColorStop(0, `rgba(${col},.25)`); gg.addColorStop(1, `rgba(${col},0)`); c.fillStyle = gg; c.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      c.strokeStyle = "rgba(200,225,255,.45)"; c.lineWidth = 1.2;
      for (let i = 0; i < 140; i++) { const x = R() * w, sp = 300 + R() * 400, y = (t * sp + R() * h) % (h + 30);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 3, y + 14); c.stroke(); }
      for (let i = 0; i < 26; i++) { const x = R() * w, y = (R() * h + t * 8 * R()) % h, rr = 2 + R() * 4;
        c.fillStyle = "rgba(220,235,255,.5)"; c.beginPath(); c.arc(x, y, rr, 0, TAU); c.fill(); }
    },
    aurora(c, w, h, t, r) {
      c.fillStyle = "#060918"; c.fillRect(0, 0, w, h);
      const R = rnd(9);
      for (let i = 0; i < 90; i++) { const x = R() * w, y = R() * h * 0.8, a = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.5 + R()) + i));
        c.fillStyle = `rgba(255,255,255,${a * 0.8})`; c.fillRect(x, y, 1.6, 1.6); }
      c.globalCompositeOperation = "lighter";
      for (let b = 0; b < 3; b++) {
        const col = ["127,227,196", "141,153,248", "200,120,255"][b];
        for (let x = 0; x < w; x += 4) {
          const y = h * (0.3 + b * 0.08) + Math.sin(x * 0.012 + t * (0.6 + b * 0.2) + b) * 40 + Math.sin(x * 0.03 - t) * 12;
          const g = c.createLinearGradient(0, y - 120, 0, y + 20); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(0.8, `rgba(${col},.22)`); g.addColorStop(1, `rgba(${col},0)`);
          c.fillStyle = g; c.fillRect(x, y - 120, 4, 140);
        }
      }
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#05060f"; c.beginPath(); c.moveTo(0, h);
      for (let x = 0; x <= w + 10; x += 10) c.lineTo(x, h * 0.82 - Math.abs(Math.sin(x * 0.01 + 1)) * 60 - Math.sin(x * 0.04) * 10);
      c.lineTo(w, h); c.fill();
    },
  };

  const CLIPS = [
    { scene: "sunset", who: "maya.outside", av: "#ffb27a", cap: "Golden hour from the pier. No filter, I promise.", snd: "original sound · maya.outside", likes: 2841, coms: 112 },
    { scene: "confetti", who: "theo.and.friends", av: "#8d99f8", cap: "We finally finished the mural. Six weekends.", snd: "party mix · theo.and.friends", likes: 9312, coms: 406 },
    { scene: "lava", who: "jun.makes.things", av: "#ff8f80", cap: "Homemade lava lamp, try 4. It works now.", snd: "lo-fi loop · jun.makes.things", likes: 1577, coms: 88 },
    { scene: "city", who: "priya.nights", av: "#ffd66b", cap: "Walking home, the city looked like this.", snd: "city sounds · priya.nights", likes: 4120, coms: 201 },
    { scene: "rain", who: "sam.on.the.porch", av: "#7fe3c4", cap: "Rain on the porch. Put this on and breathe.", snd: "rain, recorded live · sam.on.the.porch", likes: 6033, coms: 154 },
    { scene: "aurora", who: "ola.north", av: "#c878ff", cap: "Stayed up till 2am for this. Worth it.", snd: "wind · ola.north", likes: 12760, coms: 690 },
  ];

  const fmt = (n) => (n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "K" : String(n));

  function Player(canvas, sceneName, opts = {}) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, t0 = performance.now(), off = 0, running = false, raf = 0, pausedAt = 0;
    const DUR = opts.duration || 9;
    function size() {
      const d = Math.min(window.devicePixelRatio || 1, matchMedia("(max-width: 700px)").matches ? 1.5 : 2), r = canvas.getBoundingClientRect();
      w = Math.max(1, r.width); h = Math.max(1, r.height);
      canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); ctx.setTransform(d, 0, 0, d, 0, 0);
    }
    function frame(now) {
      const t = (now - t0) / 1000 + off;
      scenes[sceneName](ctx, w, h, t);
      if (opts.onProgress) opts.onProgress((t % DUR) / DUR);
      if (running) raf = requestAnimationFrame(frame);
    }
    let drawnAt = null;
    size(); new ResizeObserver(() => { size(); if (!running && drawnAt !== null) scenes[sceneName](ctx, w, h, drawnAt); }).observe(canvas);
    return {
      play() { if (running) return; running = true; t0 = performance.now() - pausedAt * 1000; off = 0; raf = requestAnimationFrame(frame); },
      pause() { if (!running) return; running = false; cancelAnimationFrame(raf); pausedAt = (performance.now() - t0) / 1000; drawnAt = pausedAt; },
      still() { drawnAt = 2.5; scenes[sceneName](ctx, w, h, 2.5); },
      get running() { return running; },
      setScene(s) { sceneName = s; },
    };
  }

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.HS = { scenes, CLIPS, Player, fmt, reduce };
})();
