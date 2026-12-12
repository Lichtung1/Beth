/* THE LOADING SCREEN. Loads every script the site needs with a progress bar on the title (#load), then main.js
   carries the same bar on through building the rooms and preparing the shaders (window.BOOT.set).
   Online (GitHub Pages etc.) the files are fetched all at once and run in order; opened from disk (file://, where
   fetch is not allowed) they are added one after another as plain script tags. The bar is weighted by the files'
   sizes, kept in js/sizes.js (written by tools/embed_assets.py: run it after changing any file, or the bar is a
   little off, nothing worse). To add a script to the site, add it to FILES here, in the order it must run. */
(function () {
  const FILES = [
    "vendor/babylon.js", "vendor/babylon.glTF2FileLoader.min.js", "js/assets.js", "js/content.js", "js/pixel.js", "js/water.js",
    "js/panelkit.js", "js/textures.js", "js/ps1.js", "js/kit.js", "js/world.js", "js/rooms/church.js", "js/rooms/stairwell.js",
    "js/rooms/reliquary.js", "js/rooms/hall.js", "js/audio.js", "js/main.js",
  ];
  const SIZE = window.BETH_SIZES || {}, size = (f) => SIZE[f] || 50000, TOTAL = FILES.reduce((a, f) => a + size(f), 0);
  const bar = document.querySelector("#load i"), label = document.querySelector("#load span");
  let shown = 0;
  // the whole bar: 0..0.82 the files, 0.82..0.9 building the rooms, 0.9..1 the shaders (see main.js)
  window.BOOT = {
    set(p, text) { shown = Math.max(shown, Math.min(1, p)); if (bar) bar.style.width = (shown * 100).toFixed(1) + "%"; if (label && text) label.textContent = text; },
    done() { const el = document.querySelector("#load"); if (el) el.classList.add("done"); },
  };
  const DL = 0.82;
  const run = (src) => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.async = false; s.onload = ok; s.onerror = () => no(new Error(src)); document.body.appendChild(s); });

  async function viaFetch() {
    const got = FILES.map(() => 0), texts = await Promise.all(FILES.map(async (f, i) => {
      const r = await fetch(f); if (!r.ok || !r.body) throw new Error(f);
      const rd = r.body.getReader(), dec = new TextDecoder(), parts = [];
      for (;;) {
        const { done, value } = await rd.read(); if (done) break;
        parts.push(dec.decode(value, { stream: true })); got[i] += value.length;
        const sum = got.reduce((a, n, k) => a + Math.min(n, size(FILES[k])), 0);
        BOOT.set(DL * sum / TOTAL, "loading " + Math.round(100 * sum / TOTAL) + "%");
      }
      parts.push(dec.decode()); return parts.join("");
    }));
    BOOT.set(DL, "starting");
    for (let i = 0; i < FILES.length; i++) {             // in order: each one waits for the one before
      const url = URL.createObjectURL(new Blob([texts[i]], { type: "text/javascript" }));
      await run(url); URL.revokeObjectURL(url);
    }
  }
  async function viaTags() {
    let sum = 0;
    for (const f of FILES) { await run(f); sum += size(f); BOOT.set(DL * sum / TOTAL, "loading " + Math.round(100 * sum / TOTAL) + "%"); }
  }
  const online = /^https?:$/.test(location.protocol);
  BOOT.set(0.01, "loading");
  (online ? viaFetch().catch((e) => { console.warn("loader: falling back to script tags", e); return viaTags(); }) : viaTags())
    .catch((e) => { if (label) label.textContent = "could not load " + e.message; });
})();
