(function () {
  const $ = (id) => document.getElementById(id);
  const drop = $("drop"), file = $("file"), vid = $("vid"), empty = $("empty"), bar = $("pv-bar"), snd = $("snd");
  const recBtn = $("rec"), recUI = $("rec-ui"), recTime = $("rec-time"), live = $("live");
  const saveBtn = $("post"), dlBtn = $("dl");
  const MAX_MB = 300, MAX_SEC = 60;
  let url = null, blob = null, stream = null, rec = null, chunks = [], tick = 0;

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
    stopCam(); show(f, f.name.replace(/\.[^.]+$/, ""));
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
      rec.onstop = () => { const b = new Blob(chunks, { type: rec.mimeType || "video/webm" }); stopCam(); show(b, "humansocial-recording"); toast("Clip recorded"); };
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

  dlBtn.addEventListener("click", () => {
    if (!blob) return; const a = document.createElement("a"); a.href = url;
    a.download = (dlBtn.dataset.name || "humansocial-clip") + (blob.type.includes("mp4") ? ".mp4" : blob.type.includes("quicktime") ? ".mov" : ".webm");
    document.body.appendChild(a); a.click(); a.remove();
  });
  saveBtn.addEventListener("click", async () => {
    if (!blob || !window.LocalClips) return;
    saveBtn.disabled = true;
    try {
      await LocalClips.save({ blob, type: blob.type, cap: cap.value.trim(), who: (h.value || "you").trim() });
      saveBtn.textContent = "Saved to your feed";
      $("saved").hidden = false;
    } catch (e) { saveBtn.disabled = false; toast("Couldn't save here. Your browser may be in private mode."); }
  });
  [cap, h].forEach((el) => el.addEventListener("input", () => { if (saveBtn.textContent !== "Save to my feed" && blob) { saveBtn.textContent = "Save to my feed"; saveBtn.disabled = false; } }));
})();
