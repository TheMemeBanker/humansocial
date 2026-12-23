(function () {
  const $ = (id) => document.getElementById(id);
  const drop = $("drop"), file = $("file"), vid = $("vid"), empty = $("empty"), bar = $("pv-bar"), snd = $("snd");
  const recBtn = $("rec"), recUI = $("rec-ui"), recTime = $("rec-time"), live = $("live");
  const saveBtn = $("post"), dlBtn = $("dl");
  const MAX_MB = 300, MAX_SEC = 60;
  let url = null, blob = null, stream = null, rec = null, chunks = [], tick = 0, recDur = 0;
  const LOOKS = { none: "none", warm: "sepia(.35) saturate(1.3) hue-rotate(-10deg)", cool: "hue-rotate(15deg) saturate(1.1) brightness(1.05)", vivid: "saturate(1.6) contrast(1.1)", dream: "brightness(1.08) saturate(.9) contrast(.9) hue-rotate(-12deg)", mono: "grayscale(1) contrast(1.1)", retro: "sepia(.6) contrast(1.15) saturate(.8)" };
  let look = "none";
  const stickerBox = $("sticker"), pvSticker = $("pv-sticker"), bakeUI = $("bake"), bakeP = $("bake-p"), bakeBar = $("bake-bar");
  const palImg = new Image(); palImg.src = "/brand/mark.svg";
  document.querySelectorAll(".look").forEach((b) => b.addEventListener("click", () => {
    look = b.dataset.look;
    document.querySelectorAll(".look").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    vid.style.filter = live.style.filter = LOOKS[look] === "none" ? "" : LOOKS[look];
    dirty();
  }));
  stickerBox.addEventListener("change", () => { pvSticker.hidden = !stickerBox.checked; dirty(); });
  function dirty() { if (blob && saveBtn.textContent !== "Save to my feed") { saveBtn.textContent = "Save to my feed"; saveBtn.disabled = false; } }

  // Re-encode the clip with the chosen look and sticker, in real time, entirely in the browser.
  async function bake(src) {
    if (look === "none" && !stickerBox.checked) return src;
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { toast("This browser can't apply looks to the file, so the original was kept"); return src; }
    bakeUI.hidden = false; bakeP.textContent = "0%"; bakeBar.style.width = "0";
    const v = document.createElement("video"); v.playsInline = true; v.src = URL.createObjectURL(src);
    await new Promise((r, j) => { v.onloadedmetadata = r; v.onerror = j; });
    let W = v.videoWidth || 720, H = v.videoHeight || 1280; const k = Math.min(1, 1280 / Math.max(W, H)); W = Math.round(W * k / 2) * 2; H = Math.round(H * k / 2) * 2;
    const c = document.createElement("canvas"); c.width = W; c.height = H; const ctx = c.getContext("2d");
    const out = c.captureStream(30);
    let ac = null;
    try { ac = new AudioContext(); const a = ac.createMediaElementSource(v), d = ac.createMediaStreamDestination(); a.connect(d); d.stream.getAudioTracks().forEach((t) => out.addTrack(t)); } catch (e) {}
    const type = pickType(), parts = [];
    const r = new MediaRecorder(out, type ? { mimeType: type } : undefined);
    r.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const done = new Promise((res) => (r.onstop = res));
    const dur = isFinite(v.duration) && v.duration > 0 ? v.duration : recDur || 0;
    const t0 = performance.now();
    function draw() {
      ctx.filter = LOOKS[look]; ctx.drawImage(v, 0, 0, W, H); ctx.filter = "none";
      if (stickerBox.checked && palImg.complete) { const s = Math.round(W * 0.22); ctx.drawImage(palImg, Math.round(W * 0.04), H - s - Math.round(H * 0.16), s, s); }
      const f = dur ? Math.min(1, v.currentTime / dur) : Math.min(0.95, (performance.now() - t0) / 30000);
      bakeP.textContent = Math.round(f * 100) + "%"; bakeBar.style.width = f * 100 + "%";
      if (!v.ended) requestAnimationFrame(draw);
    }
    r.start(250);
    try { await v.play(); } catch (e) { r.stop(); bakeUI.hidden = true; toast("Couldn't apply the look here, so the original was kept"); return src; }
    draw();
    await new Promise((res) => (v.onended = res));
    r.stop(); await done; if (ac) ac.close();
    URL.revokeObjectURL(v.src); bakeUI.hidden = true;
    return new Blob(parts, { type: r.mimeType || "video/webm" });
  }

  function show(b, name) {
    blob = b; if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(b); vid.src = url; vid.muted = true; vid.style.display = "block"; live.style.display = "none";
    vid.play().catch(() => {});
    empty.style.display = "none"; snd.disabled = false; snd.textContent = "Sound off";
    saveBtn.disabled = false; dlBtn.disabled = false; dlBtn.dataset.name = name || "humansocial-clip";
  }
  function load(f) {
    if (!f || !f.type.startsWith("video/")) { toast("Pick a video file"); return; }
    if (f.size > MAX_MB * 1024 * 1024) { toast("That file is over " + MAX_MB + " MB. Try a shorter clip."); return; }
    recDur = 0; stopCam(); show(f, f.name.replace(/\.[^.]+$/, ""));
  }
  file.addEventListener("change", () => load(file.files[0]));
  drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => load(e.dataTransfer.files[0]));
  vid.addEventListener("timeupdate", () => { if (vid.duration && isFinite(vid.duration)) bar.style.width = (vid.currentTime / vid.duration) * 100 + "%"; });
  snd.addEventListener("click", () => { vid.muted = !vid.muted; snd.textContent = vid.muted ? "Sound off" : "Sound on"; });

  const cap = $("caption"), h = $("handle");
  cap.addEventListener("input", () => { $("cc").textContent = cap.value.length; $("pv-c").textContent = cap.value || "What's happening?"; });
  h.addEventListener("input", () => { const v = h.value.replace(/[^a-zA-Z0-9._]/g, "").slice(0, 24); if (v !== h.value) h.value = v; $("pv-h").textContent = "@" + (v || "yourname"); });

  // camera recording (stays on this device)
  const canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  if (!canRec) { recBtn.disabled = true; recBtn.title = "Recording isn't supported in this browser"; }
  function stopCam() { if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; } live.srcObject = null; live.style.display = "none"; recUI.hidden = true; recBtn.textContent = "Record with camera"; recBtn.dataset.state = ""; clearInterval(tick); }
  function pickType() { return ["video/mp4;codecs=avc1", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm", "video/mp4"].find((t) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || ""; }
  recBtn.addEventListener("click", async () => {
    const st = recBtn.dataset.state;
    if (st === "recording") { rec.stop(); return; }
    if (st === "ready") {
      chunks = []; const type = pickType();
      rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const tStart = Date.now();
      rec.onstop = () => { recDur = (Date.now() - tStart) / 1000; const b = new Blob(chunks, { type: rec.mimeType || "video/webm" }); stopCam(); show(b, "humansocial-recording"); toast("Clip recorded"); };
      rec.start(250); recBtn.dataset.state = "recording"; recBtn.textContent = "Stop"; recUI.hidden = false;
      const t0 = Date.now(); tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); recTime.textContent = "0:" + String(s).padStart(2, "0"); if (s >= MAX_SEC) rec.stop(); }, 250);
      return;
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 720 }, height: { ideal: 1280 } }, audio: true });
      live.srcObject = stream; live.style.display = "block"; vid.style.display = "none"; empty.style.display = "none";
      live.play().catch(() => {});
      recBtn.dataset.state = "ready"; recBtn.textContent = "Start recording"; recTime.textContent = "0:00";
    } catch (e) { toast(e && e.name === "NotAllowedError" ? "Camera permission was blocked" : "Couldn't open the camera"); }
  });
  addEventListener("pagehide", stopCam);

  let busy = false;
  dlBtn.addEventListener("click", async () => {
    if (!blob || busy) return; busy = true; dlBtn.disabled = true;
    try {
      const b = await bake(blob), u = b === blob ? url : URL.createObjectURL(b);
      const a = document.createElement("a"); a.href = u;
      a.download = (dlBtn.dataset.name || "humansocial-clip") + (b.type.includes("mp4") ? ".mp4" : b.type.includes("quicktime") ? ".mov" : ".webm");
      document.body.appendChild(a); a.click(); a.remove();
      if (u !== url) setTimeout(() => URL.revokeObjectURL(u), 30000);
    } finally { busy = false; dlBtn.disabled = false; }
  });
  saveBtn.addEventListener("click", async () => {
    if (!blob || !window.LocalClips || busy) return;
    saveBtn.disabled = true; busy = true;
    try {
      const b = await bake(blob);
      await LocalClips.save({ blob: b, type: b.type, cap: cap.value.trim(), who: (h.value || "you").trim() });
      saveBtn.textContent = "Saved to your feed";
      $("saved").hidden = false;
    } catch (e) { saveBtn.disabled = false; toast("Couldn't save here. Your browser may be in private mode."); }
    finally { busy = false; }
  });
  [cap, h].forEach((el) => el.addEventListener("input", () => { if (saveBtn.textContent !== "Save to my feed" && blob) { saveBtn.textContent = "Save to my feed"; saveBtn.disabled = false; } }));
})();
