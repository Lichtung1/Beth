/* Preload scripts in parallel on HTTP, execute once in dependency order on both HTTP and disk.
   Progress is weighted by completed file size (tools/embed_assets.py). */
(function () {
  const FILES = [
    "vendor/babylon.js", "vendor/babylon.glTF2FileLoader.min.js", "js/assets.js", "js/content.js", "js/pixel.js", "js/water.js",
    "js/panelkit.js", "js/textures.js", "js/ps1.js", "js/kit.js", "js/casts.js", "js/foundry.js", "js/world.js", "js/rooms/church.js", "js/rooms/stairwell.js",
    "js/rooms/reliquary.js", "js/rooms/hall.js", "js/audio.js", "js/main.js",
  ];
  const SIZE = window.BETH_SIZES || {}, size = (f) => SIZE[f] || 50000, TOTAL = FILES.reduce((a, f) => a + size(f), 0);
  const bar = document.querySelector("#load i"), label = document.querySelector("#load span");
  let shown = 0, failed = false, stage = "starting";
  function fail(error) {
    if (failed) return;
    failed = true;
    console.error("BETH startup:", stage, error);
    label.textContent = "Could not start · " + stage;
    label.setAttribute("role", "alert");
    const retry = document.createElement("button");
    retry.id = "retry";
    retry.type = "button";
    retry.textContent = "RETRY";
    retry.onclick = () => location.reload();
    label.parentNode.appendChild(retry);
  }
  window.BOOT = {
    set(p, text) {
      if (failed) return;
      shown = Math.max(shown, Math.min(1, p));
      bar.style.width = (shown * 100).toFixed(1) + "%";
      if (text) stage = label.textContent = text;
    },
    fail,
    done() { document.querySelector("#load").classList.add("done"); },
  };

  function run(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      // A thrown exception in a classic script still fires its load event.
      const onError = e => {
        if (e.filename === script.src) reject(e.error || new Error(e.message));
      };
      window.addEventListener("error", onError);
      script.onload = () => { window.removeEventListener("error", onError); resolve(); };
      script.onerror = () => { window.removeEventListener("error", onError); reject(new Error(src)); };
      document.body.appendChild(script);
    });
  }

  async function load() {
    if (/^https?:$/.test(location.protocol)) for (const src of FILES) {
      const link = document.createElement("link");
      link.rel = "preload"; link.as = "script"; link.href = src;
      document.head.appendChild(link);
    }
    let sum = 0;
    for (const src of FILES) {
      BOOT.set(0.82 * sum / TOTAL, "loading " + Math.round(100 * sum / TOTAL) + "%");
      stage = src;
      await run(src);
      sum += size(src);
    }
  }
  load().catch(fail);
})();
