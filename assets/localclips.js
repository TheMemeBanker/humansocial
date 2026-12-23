/* Clips you record or pick are stored only in this browser (IndexedDB). Nothing is uploaded. */
(function () {
  const DB = "humansocial", STORE = "clips";
  function open() {
    return new Promise((res, rej) => {
      if (!("indexedDB" in window)) return rej(new Error("no idb"));
      const r = indexedDB.open(DB, 1);
      r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: "id" });
      r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
    });
  }
  async function tx(mode, fn) {
    const db = await open();
    return new Promise((res, rej) => { const t = db.transaction(STORE, mode); const out = fn(t.objectStore(STORE)); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); });
  }
  window.LocalClips = {
    async save(clip) { clip.id = clip.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 7); clip.ts = Date.now(); await tx("readwrite", (s) => s.put(clip)); return clip.id; },
    async all() { try { const r = await tx("readonly", (s) => s.getAll()); return (r || []).sort((a, b) => b.ts - a.ts); } catch { return []; } },
    async remove(id) { await tx("readwrite", (s) => s.delete(id)); },
    async count() { try { return await tx("readonly", (s) => s.count()); } catch { return 0; } },
  };
})();
