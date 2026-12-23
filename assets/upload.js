(function () {
  const $ = (id) => document.getElementById(id);
  const drop = $("drop"), file = $("file"), vid = $("vid"), empty = $("empty"), bar = $("pv-bar"), snd = $("snd");
  let url = null;
  function load(f) {
    if (!f || !f.type.startsWith("video/")) { toast("Pick a video file"); return; }
    if (url) URL.revokeObjectURL(url);
    url = URL.createObjectURL(f); vid.src = url; vid.muted = true; vid.play().catch(() => {});
    empty.style.display = "none"; snd.disabled = false; snd.textContent = "Sound off";
    $("post").disabled = false;
  }
  file.addEventListener("change", () => load(file.files[0]));
  drop.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); file.click(); } });
  ["dragenter", "dragover"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add("over"); }));
  ["dragleave", "drop"].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove("over"); }));
  drop.addEventListener("drop", (e) => load(e.dataTransfer.files[0]));
  vid.addEventListener("timeupdate", () => { if (vid.duration) bar.style.width = (vid.currentTime / vid.duration) * 100 + "%"; });
  snd.addEventListener("click", () => { vid.muted = !vid.muted; snd.textContent = vid.muted ? "Sound off" : "Sound on"; });
  const cap = $("caption"), h = $("handle");
  cap.addEventListener("input", () => { $("cc").textContent = cap.value.length; $("pv-c").textContent = cap.value || "What's happening?"; });
  h.addEventListener("input", () => { const v = h.value.replace(/[^a-zA-Z0-9._]/g, "").slice(0, 24); if (v !== h.value) h.value = v; $("pv-h").textContent = "@" + (v || "yourname"); });
  $("post").addEventListener("click", () => toast("Posting opens with the HumanSocial app. Your clip stayed on your device."));
})();
