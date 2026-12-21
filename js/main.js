/* BETH: walk the chambers (touch controls or keys), drag to look, tap things.
   Puzzles open as 2D panels with the world blurred behind them.
   PS1 look (low-res render, point-sampled textures, dithered 15-bit colour). */
(function () {
  const S = window.SITE, V3 = BABYLON.Vector3, C3 = BABYLON.Color3;
  const $ = (q) => document.querySelector(q);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const params = new URLSearchParams(location.search);
  const mobile = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 600;
  const canvas = $("#scene");
  const iphone = /iPhone/i.test(navigator.userAgent) || navigator.platform === "iPhone";
  if (!BABYLON.Engine.isSupported()) { $("#nogl").hidden = false; $("#boot").remove(); return; }

  // ---------------- engine + PS1 ----------------
  const engine = new BABYLON.Engine(canvas, false, { stencil: false, preserveDrawingBuffer: !!params.get("shot"), antialias: false }, false);
  const scene = new BABYLON.Scene(engine);
  const ps1 = window.installPS1(scene, engine);
  if (params.has("hd")) PS1.enabled = false;
  function sizeRender() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (PS1.enabled) { const [rw] = window.ps1Size(w / h); engine.setHardwareScalingLevel(w / rw); }
    else engine.setHardwareScalingLevel(1 / Math.min(devicePixelRatio, 2));
    engine.resize();
    ps1.setRenderSize(engine.getRenderWidth(), engine.getRenderHeight());
  }
  scene.clearColor = new BABYLON.Color4(0.2, 0.16, 0.18, 1);
  scene.ambientColor = new C3(0.03, 0.028, 0.03);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2; scene.fogColor = new C3(0.2, 0.16, 0.18); scene.fogDensity = 0.008;
  scene.skipPointerMovePicking = true;
  const camera = new BABYLON.FreeCamera("cam", new V3(0, 2, -20), scene);
  camera.minZ = 0.08; camera.maxZ = 260;
  let baseFov = 1;
  const setFov = () => (baseFov = camera.fov = innerHeight > innerWidth ? 1.12 : 0.85);
  setFov(); sizeRender();
  // render height: SHARP 300 lines, FAST 240. AUTO starts sharp and steps down (300 > 240 > 200) if the first seconds run slow.
  const LINES = [300, 240, 200]; let lineI = 0, perfT = 0, perfN = 0;
  function setLines(n) { if (PS1.lines === n) return; PS1.lines = n; sizeRender(); }
  function applyRender(mode) { lineI = mode === "fast" ? 1 : 0; perfT = perfN = 0; setLines(LINES[lineI]); }
  function perfWatch(dtRaw) {          // called every frame once you are in: 4 s windows, the first second of each ignored
    if (cfgRender() !== "auto" || lineI >= LINES.length - 1 || document.hidden) return;
    perfT += dtRaw; if (perfT < 1) return; perfN++;
    if (perfT < 5) return;
    const fps = perfN / (perfT - 1); perfT = perfN = 0;
    if (fps < 23) { lineI++; setLines(LINES[lineI]); dbg.note("AUTO picture -> " + LINES[lineI] + " lines (ran " + fps.toFixed(0) + " fps)"); }
  }

  // ---------------- rooms ----------------
  // fog: [r, g, b, density]. sky (optional, outdoors): the fog fades to the sky behind it. `top` overhead, the fog
  // colour at the horizon, `glow` added low toward compass direction `dir` (x, z); `fall` = how thin the glow band is;
  // `haze` < 1 keeps far shapes a little darker than the sky. Rooms without `sky` get plain fog.
  const ROOMS = [
    // outside: snow, flat pale daylight. inside: the nave keeps its own dark air (used when you are through the door)
    { label: "01 · CHAPEL", pace: 1.12, fog: [0.66, 0.695, 0.74, 0.016], sky: { top: [0.52, 0.56, 0.62], glow: [0.37, 0.39, 0.41], dir: [0, 1], fall: 3.6, haze: 0.89 }, inside: { fog: [0.37, 0.43, 0.45, 0.002] } },   // cool air under the loft
    { label: "02 · THE DESCENT", fog: [0.075, 0.115, 0.18, 0.023] },
    { label: "03 · RELIQUARY", fog: [0.16, 0.20, 0.29, 0.034] },
    { label: "04 · HALL",      fog: [0.61, 0.645, 0.70, 0.0195], pace: 1.7, redFog: [0.61, 0.435, 0.46] },   // pace: you walk this much faster here (a long room); redFog: the air once the red has opened
  ];
  const EYE = 1.65, AUTOLOOK = true;
  const P = { x: 0, y: 0, z: 0, a: 0, pitch: 0 };          // you: feet position, heading, look up/down
  let world, booted = false, entered = false, room = 0, glide = null, panel = null, pace = 1, cut = null;
  const st = { shake: 0, glitch: 0, focus: null, fp: null, fk: 0, force: null };
  ROOMS[0].inside.sky = ROOMS[0].sky;                      // the same daylight through the door; only the air is clearer
  const fog = ROOMS[0].fog.slice();
  // the sky eases between rooms like the fog does: [top rgb, glow rgb, dir x z, fall, haze]
  const skyOf = (r) => { const k = r.sky, f = r.fog; return k ? [...k.top, ...k.glow, ...k.dir, k.fall, k.haze] : [f[0], f[1], f[2], 0, 0, 0, 0, 1, 5, 1]; };
  const sky = skyOf(ROOMS[0]);

  // ---------------- progress: each room's puzzle opens the way to the next ----------------
  // Puzzle progress belongs to this run. Ignore the old saved room count.
  if (params.has("reset")) {
    try { localStorage.removeItem("beth.been"); } catch {}
    try { sessionStorage.removeItem("beth.again"); } catch {}
    // Consume once so future visits can still have B-SIDE return effects.
    for (const key of ["reset", "open", "room", "node", "skip"]) params.delete(key);
    const clean = new URL(location.href);
    clean.search = params.toString();
    try { history.replaceState(history.state, "", clean); } catch {}
  }
  // options kept between visits (MENU > OPTIONS): control layout, the CRT overlay, render height
  const opt = { get(k, d) { try { const v = localStorage.getItem("beth." + k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem("beth." + k, v); } catch (e) {} } };
  const courtControls = [
    ["mist", "Mist", 35, 170, 170],
    ["concrete", "Concrete light", 45, 160, 160],
    ["shadow", "Shadow depth", 0, 100, 68]
  ];
  for (const [key,,min,max,base] of courtControls) {
    const saved = Number(opt.get("court." + key, base));
    PS1.court[key] = Number.isInteger(saved) && saved >= min && saved <= max ? saved : base;
  }
  const cfg = { stick: params.get("stick") || opt.get("stick", mobile ? "split" : "right"), crt: opt.get("crt", "on"), render: opt.get("render", "auto"), dither: +opt.get("dither", 0), damt: +opt.get("damt", 1), bits: +opt.get("bits", 5), weather: opt.get("weather", "snow"), her: params.get("her") || opt.get("her", "wire") };
  const DITHERS = ["FINE", "COARSE", "NOISE", "FAT"], DAMTS = [0, 0.5, 1, 2, 4], BITS = [5, 4, 3, 6, 8];
  function applyCfg() {
    document.body.classList.toggle("split", cfg.stick === "split");
    document.body.classList.toggle("stick-l", cfg.stick === "left"); document.body.classList.toggle("stick-r", cfg.stick !== "left");
    document.body.classList.toggle("crt-off", cfg.crt !== "on");
    PS1.ditherType = cfg.dither; PS1.dither = cfg.damt; PS1.colorBits = cfg.bits;
  }
  applyCfg();
  const cfgRender = () => cfg.render;
  // Only the reload requested by B-SIDE carries a one-use return ticket.
  // Browsers expose both normal and cache-bypassing refreshes as "reload".
  let again = false; try { again = sessionStorage.getItem("beth.again") === "1"; sessionStorage.removeItem("beth.again"); } catch (e) {}
  const manualReload = !again && performance.getEntriesByType("navigation")[0]?.type === "reload";
  if (manualReload) { try { localStorage.removeItem("beth.been"); } catch {} }
  let returning = false;
  try { returning = !manualReload && localStorage.getItem("beth.been") === "1"; } catch {}
  const startRoom = Math.max(0, Math.min(3, +(params.get("room") || params.get("node") || 0)));
  let solved = params.has("open") ? 4 : startRoom;
  function onSolve(i, line) {
    solved = Math.max(solved, i + 1);
    if (line) say(line, 4);
    if (navigator.vibrate) navigator.vibrate([10, 60, 10, 60, 30]);
  }

  // Before you can enter, the camera quietly draws a few real frames from where each place starts, looking four ways,
  // behind the loading bar: every shader you will meet on the way is compiled then, not on first sight (a stall of a
  // frame or several: the hitch walking into a room). Drawn frames, not material.forceCompilation: compiling ahead
  // that way upsets the PS1 sky (ps1.js) and the sky goes black. The frame loop puts the camera back where you are.
  async function warmUp(progress) {
    const cam = scene.activeCamera, sp = (world.spawns || []).filter(Boolean), total = sp.length * 4; let n = 0;
    // v41: things that are hidden until later (world.warm: [material, mesh]) are shown for these frames, so their
    // shaders are ready too (her binary fire was compiled the moment she broke: a 77 ms hitch on a phone)
    const later = (world.warm || []).map(([, m]) => m).filter((m) => m && !m.isEnabled()); later.forEach((m) => m.setEnabled(true));
    for (const p of sp) for (let k = 0; k < 4; k++) {
      cam.position.set(p.x, p.y + EYE, p.z); cam.rotation.set(0.12, (p.a || 0) + k * Math.PI / 2, 0);
      try { scene.render(); } catch (e) {}
      progress(++n / total); await new Promise((r) => setTimeout(r, 0));
    }
    later.forEach((m) => m.setEnabled(false));
  }
  async function start() {
    const B = window.BOOT;
    B.set(0.82, "starting");
    try {
      if (document.fonts && document.fonts.load) await Promise.race([
        Promise.all([document.fonts.load('18px "Jacquarda Bastarda 9"'), document.fonts.load('10px "Tiny5"'), document.fonts.load('300 40px "Cormorant Garamond"'), document.fonts.load('12px "IBM Plex Mono"')]),
        new Promise(resolve => setTimeout(resolve, 2000))
      ]);
    } catch (e) { console.warn("Using fallback fonts", e); }
    B.set(0.83, "loading models");
    let kit = null;
    if (!params.has("nokit") && window.loadKit) { try { kit = await window.loadKit(scene); } catch (e) { console.warn(e); } }
    B.set(0.87, "building rooms");
    world = window.buildWorld(scene, S, { exportMode: params.has("export"), mobile, kit, solved, returning, onSolve, say: (l) => say(l, 3.5), onSecret: () => openSecret() });
    placeAt(startRoom);
    setupDust(); setupBreath(); buildIndex(); applyRender(cfg.render);
    B.set(0.9, "preparing");
    try { if (!params.has("nowarm")) await warmUp((k) => B.set(0.9 + 0.1 * k, "preparing")); } catch (e) { console.warn("warm-up skipped", e); }      // never let it keep the door shut
    B.set(0.99, "first frame");
    frame();
    engine.runRenderLoop(frame);
    booted = true; $("#go").hidden = false;
    if (world.setNight) say(S.lines && S.lines.night, 4);
    B.done();
    if (params.get("skip")) enter(false); else if (!again) openIntro();          // straight after the reset: just the title's enter
  }
  Promise.resolve().then(start).catch(window.BOOT.fail);
  function placeAt(i) {
    const s = world.spawns[i]; P.x = s.x; P.y = s.y; P.z = s.z; P.a = s.a; P.pitch = s.pitch || 0;
    st.force = world.fx.look = null;
    room = i; lastPassage = world.passageAt(P.x, P.z, P.y); slopeY = slopeD = 0;
    ROOMS[i].fog.forEach((v, k) => (fog[k] = v)); skyOf(ROOMS[i]).forEach((v, k) => (sky[k] = v));
  }

  // ---------------- dust / snow ----------------
  let dust;
  function setupDust() {
    dust = new BABYLON.ParticleSystem("dust", mobile ? 900 : 2600, scene);
    const t = new BABYLON.DynamicTexture("dot", TEX.dot(), scene, false); t.hasAlpha = true; t.update();
    dust.particleTexture = t; dust.emitter = camera.position;
    dust.minEmitBox = new V3(-12, -4, -12); dust.maxEmitBox = new V3(12, 12, 12);
    dust.color1 = new BABYLON.Color4(0.95, 0.97, 1, 0.95); dust.color2 = new BABYLON.Color4(0.8, 0.85, 0.92, 0.6); dust.colorDead = new BABYLON.Color4(0.7, 0.75, 0.82, 0);
    dust.minSize = 0.03; dust.maxSize = 0.08; dust.minLifeTime = 6; dust.maxLifeTime = 11;
    dust.emitRate = mobile ? 60 : 150; dust.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD;
    dust.gravity = new V3(0.05, -0.5, 0.02);
    dust.direction1 = new V3(-0.2, -0.3, -0.1); dust.direction2 = new V3(0.2, -0.1, 0.1);
    dust.minEmitPower = 0.2; dust.maxEmitPower = 0.6; dust.updateSpeed = 0.015;
    dust.preWarmCycles = 300; dust.preWarmStepOffset = 4; dust.start();
  }

  // breath: outside, in the cold, a small pale cloud leaves you every few seconds and drifts off ahead
  let breath, breathT = 2.5;
  function setupBreath() {
    breath = new BABYLON.ParticleSystem("breath", 48, scene);
    const t = new BABYLON.DynamicTexture("puff", TEX.halo(false, 1.4), scene, false); t.hasAlpha = true; t.update();
    breath.particleTexture = t; breath.emitter = new V3(0, 0, 0);
    breath.minEmitBox = new V3(-0.03, -0.02, -0.03); breath.maxEmitBox = new V3(0.03, 0.02, 0.03);
    breath.color1 = new BABYLON.Color4(1, 1, 1, 0.4); breath.color2 = new BABYLON.Color4(0.93, 0.97, 0.98, 0.28); breath.colorDead = new BABYLON.Color4(0.8, 0.86, 0.9, 0);
    breath.minSize = 0.1; breath.maxSize = 0.2; breath.minLifeTime = 1.1; breath.maxLifeTime = 2.0;
    breath.addSizeGradient(0, 0.4); breath.addSizeGradient(1, 2.3);
    breath.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD; breath.gravity = new V3(0, 0.12, 0);
    breath.minEmitPower = 0.25; breath.maxEmitPower = 0.6; breath.updateSpeed = 0.016; breath.manualEmitCount = 0; breath.start();
  }
  function breathe(dt, outside, dir) {
    if (!breath) return;
    breathT -= dt * (1 + Math.min(1, Math.abs(gait.v) / MOVE.walk) * 0.5);          // a little quicker when you walk
    if (!outside || !entered || panel || breathT > 0) return;
    breathT = 3.4 + Math.random() * 1.2;
    const f = new V3(dir.x, 0, dir.z).normalize();
    breath.emitter.set(camera.position.x + f.x * 0.62, camera.position.y - 0.3, camera.position.z + f.z * 0.62);
    breath.direction1.set(f.x * 0.9 - 0.12, -0.04, f.z * 0.9 - 0.12); breath.direction2.set(f.x * 0.9 + 0.12, 0.16, f.z * 0.9 + 0.12);
    breath.manualEmitCount = 8;
  }

  // ---------------- controls: one joystick (up/down walk, left/right turn), drag to look, keys ----------------
  const MOVE = { walk: mobile ? 3.2 : 3.4, turn: 1.36, curve: 1.3 };
  const joy = { x: 0, y: 0, id: null }, keys = new Set();
  // The pad floats: it centres itself under your thumb wherever you put it down inside its corner of the screen,
  // and goes home when you let go. Which corner is an option (MENU > OPTIONS; body.stick-l / .stick-r).
  const joyEl = $("#joy"), pad = joyEl.querySelector(".pad"), stick = $("#stick");
  function setJoy(x, y) {
    const r = 46, d = Math.hypot(x, y), k = d > r ? r / d : 1;      // v42: a longer throw (was 34 px): finer control
    joy.x = x * k / r; joy.y = y * k / r;
    stick.style.transform = `translate(${Math.round(x * k)}px, ${Math.round(y * k)}px)`;
  }
  function joyDown(e) {
    const z = joyEl.getBoundingClientRect(), half = pad.offsetWidth / 2, cl = (v, a, b) => Math.max(a, Math.min(b, v));
    joy.ox = cl(e.clientX, z.left + half, z.right - half); joy.oy = cl(e.clientY, z.top + half, z.bottom - half);
    pad.style.transform = `translate(${Math.round(joy.ox - (z.left + z.width / 2))}px, ${Math.round(joy.oy - (z.top + z.height / 2))}px)`;
    joyEl.classList.add("held"); joyAt(e);
  }
  function joyAt(e) { setJoy(e.clientX - joy.ox, e.clientY - joy.oy); }
  // Each thumb owns one axis. The inner edge creeps, the outer edge goes
  // full speed. Crossing the dividing line reverses without lifting a thumb.
  // Keep both hit zones live when the arrows fade. A held thumb reveals its own axis.
  const drive = $("#drive");
  function dismissArrows(e) {
    if (e.pointerType === "touch" && entered && cfg.stick === "split")
      drive.classList.add("used");
  }
  canvas.addEventListener("pointerdown", dismissArrows);
  function rocker(el, vertical) {
    const axis = { id:null, value:0 };
    let start, size;
    function move(e) {
      if (axis.id !== e.pointerId) return;
      const offset = ((vertical ? e.clientY : e.clientX)-start)/size*2-1;
      const sign = offset < 0 ? -1 : 1;
      // Reach a comfortable pace at the arrow, with room to creep at the seam.
      axis.value = sign*Math.min(1,.24+Math.abs(offset)*(vertical ? 1.18 : .97));
      el.dataset.side = sign < 0 ? "first" : "last";
    }
    axis.reset = () => {
      if (axis.id !== null) {
        if (vertical) gait.v = 0;
        else gait.turn = 0;
      }
      axis.id = null; axis.value = 0; delete el.dataset.side;
    };
    el.addEventListener("pointerdown", e => {
      if (axis.id !== null || !entered || cut || glide || panel || !sheet.hidden) return;
      e.preventDefault();
      dismissArrows(e);
      const r = el.getBoundingClientRect();
      start = vertical ? r.top : r.left;
      size = vertical ? r.height : r.width;
      axis.id = e.pointerId;
      el.setPointerCapture(e.pointerId);
      letGo(); hideHint(); move(e);
    });
    el.addEventListener("pointermove", move);
    for (const event of ["pointerup","pointercancel","lostpointercapture"])
      el.addEventListener(event,e => { if (axis.id === e.pointerId) axis.reset(); });
    return axis;
  }
  const walkPad = rocker($("#walk"),true), turnPad = rocker($("#steer"),false);
  function joyUp() { walkPad.reset(); turnPad.reset(); joy.id = null; setJoy(0, 0); pad.style.transform = ""; joyEl.classList.remove("held"); }
  joyEl.addEventListener("pointerdown", (e) => { e.preventDefault(); if (joy.id !== null) return; joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyDown(e); letGo(); hideHint(); });
  joyEl.addEventListener("pointermove", (e) => { if (e.pointerId === joy.id) joyAt(e); });
  ["pointerup", "pointercancel", "lostpointercapture"].forEach((ev) => joyEl.addEventListener(ev, (e) => { if (e.pointerId === joy.id) joyUp(); }));

  let down = null, lookT = 0;        // lookT: when you last looked round by hand; auto-look waits 1.5 s after it
  // Safari can interrupt a drag without sending pointerup. Never let a stale
  // pointer block the next drag. Keep page zoom available outside the game.
  for (const event of ["pointercancel", "lostpointercapture"]) {
    canvas.addEventListener(event, e => { if (down?.id === e.pointerId) down = null; });
  }
  if (iphone) {
    // Picking runs on pointerup. Suppress Safari's secondary gesture on this canvas only.
    for (const event of ["gesturestart", "dblclick", "touchend"]) {
      canvas.addEventListener(event, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    }
  }
  canvas.addEventListener("pointerdown", (e) => { if (down) return; down = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), lx: e.clientX, ly: e.clientY, moved: 0 }; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", (e) => {
    if (!down || e.pointerId !== down.id || !entered || glide) return;
    const dx = e.clientX - down.lx, dy = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY;
    down.moved += Math.abs(dx) + Math.abs(dy);
    if (down.moved > 12) letGo();
    P.a += dx / innerWidth * (e.pointerType === "touch" ? 2.2 : 2.6); lookT = performance.now();
    P.pitch = Math.max(-1.1, Math.min(1.1, P.pitch + dy / innerHeight * 1.8));
  });
  canvas.addEventListener("pointerup", (e) => {
    if (!down || e.pointerId !== down.id) return;
    if (entered && !glide && down.moved < 12 && performance.now() - down.t < 500) tapAt(e.clientX, e.clientY);
    down = null;
  });
  addEventListener("keydown", (e) => {
    if (!sheet.hidden && e.key !== "Escape" && sheet.contains(e.target)) return;
    if (menuTab === "court" && !sheet.hidden) {
      if (e.key === "Escape" && sheet.classList.contains("on")) finishCourt();
      return;
    }
    if (!entered) { if (booted && (e.key === "Enter" || e.key === " ")) enter(false); return; }
    if (e.key === "Escape") { closePanel(); closeSheet(); if (!cut || cut.stage === 3) closeSecret(); return; }
    if ((e.key === "e" || e.key === "E" || e.key === "Enter") && sheet.hidden && !panel && !cut && !glide) { const h = centrePick(); if (h) { react(h); return; } }      // v37: E (or Enter) works what the ring is on
    if (panel) {               // an open panel takes the keyboard: digits, Backspace, Enter, arrows
      if (panel.key && !e.metaKey && !e.ctrlKey && !e.altKey) { const res = panel.key(e.key); if (res) { e.preventDefault(); act(res); } if (panel) drawPanel(performance.now() / 1000); }
      return;
    }
    keys.add(e.key.toLowerCase()); if (/^(arrow|[wasd])/.test(e.key.toLowerCase())) { e.preventDefault(); letGo(); hideHint(); }
  });
  addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
  function resetFocus() {
    st.focus = st.fp = null;
    st.fk = 0;
  }
  function releaseInput() {
    resetFocus();
    down = null;
    keys.clear();
    joyUp();
  }
  addEventListener("blur", releaseInput);
  addEventListener("pageshow", releaseInput);
  addEventListener("orientationchange", releaseInput);
  document.addEventListener("visibilitychange", releaseInput);
  addEventListener("resize", () => { setFov(); sizeRender(); if (panel) fitPanel(); });

  const letGo = () => (st.focus = null);       // any movement lets go of whatever you leaned in to

  function tapAt(x, y) {
    const r = canvas.getBoundingClientRect();
    const hit = scene.pick(x - r.left, y - r.top, (m) => (m.layerMask & camera.layerMask) && m.isPickable && m.metadata && m.metadata.tap && (!m.metadata.live || m.metadata.live()) && m.isEnabled());
    react(hit && hit.hit ? hit : null);
  }
  function react(hit) {
    const res = world.handle(hit, { room, eye: camera.position });
    if (!res) { letGo(); return; }
    act(res);
  }
  function act(res) {
    if (res.sfx) SOUND.sfx(res.sfx);
    if (navigator.vibrate) navigator.vibrate(res.glitch ? [20, 40, 30] : 8);
    if (res.line) say(res.line, 3.5);
    if (res.glitch) { st.glitch = 0.8; st.shake = 0.5; }
    if (res.secret) openSecret();
    if (res.credit) openCredit();
    if (res.panel) openPanel(res.panel);
    if (res.close != null) setTimeout(() => { closePanel(); if (res.focus) lean(res.focus); }, res.close * 1000);
    else if (res.focus) lean(res.focus);
  }
  function lean(f) {          // turn toward it and narrow the view until it fits
    if (iphone) return;
    if (st.focus && st.focus.key === f.key) { st.focus = null; return; }
    const eye = camera.position, dist = Math.max(0.5, V3.Distance(eye, f.p)), half = Math.atan(f.r / dist), aspect = innerWidth / innerHeight;
    const vf = 2 * (aspect < 1 ? Math.atan(Math.tan(half) / aspect) : half);
    st.focus = { key: f.key, p: f.p, fov: Math.min(baseFov, vf * 1.08) }; st.fp = st.focus;
  }

  // ---------------- walking ----------------
  let lastPassage = null, gateT = 0, lastRoom = -1;
  // how you move over each kind of ground: `up` = how far the eye rises and falls with each step (m), `sway` = side to
  // side, `rate` = how quick the steps come. Snow is deeper and slower, wading slow and rolling.
  const BOB = { foot: { up: 0.034, sway: 0.011, rate: 1 }, snow: { up: 0.052, sway: 0.018, rate: 0.86 }, wade: { up: 0.024, sway: 0.03, rate: 0.78 } };
  const gait = { v: 0, turn: 0, phase: 0, s: 0, surf: "foot", up: BOB.foot.up, sway: BOB.foot.sway, rate: 1 };
  let fogK = 1, stepOff = 0, eyeY0 = 0, eyeX0 = 0, eyeZ0 = 0, warpK = 0, slopeY = 0, slopeD = 0, lensK = 1;
  const calm = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);   // no leaning, flipping or negative flashes
  function walkStep(dt) {
    let f = -walkPad.value, turn = turnPad.value;
    // v42 TIGHTER STICK: a dead zone in the middle; turning only once the thumb is clearly off to the side (pushing
    // mostly forward, within ~22 degrees, walks dead straight: the drift of a thumb no longer steers you, so you don't
    // weave correcting it); and a softer curve, so small movements turn gently and only a full push turns fast.
    if (joy.id !== null) {
      const shape = (v, dz, c) => { const a = Math.abs(v); return a < dz ? 0 : Math.sign(v) * Math.pow((a - dz) / (1 - dz), c); };
      f = -shape(joy.y, 0.12, MOVE.curve);
      turn = Math.abs(joy.x) < Math.abs(joy.y) * 0.4 ? 0 : shape(joy.x, 0.2, 1.9);
    }
    if (keys.has("w") || keys.has("arrowup")) f = 1;
    if (keys.has("s") || keys.has("arrowdown")) f = -0.7;
    if (keys.has("a") || keys.has("arrowleft")) turn = -1;
    if (keys.has("d") || keys.has("arrowright")) turn = 1;
    // momentum: ease into a walk and out of it, and into turns
    const tv = f * MOVE.walk * pace, acc = Math.abs(tv) > Math.abs(gait.v) ? 7 : 10;
    gait.v += Math.max(-acc * dt, Math.min(acc * dt, tv - gait.v));
    // Ease into a turn, but never coast past the point the player chose.
    if (turnPad.id !== null) gait.turn = turn;
    else {
      if (turn * gait.turn <= 0) gait.turn = 0;
      if (Math.abs(turn) < Math.abs(gait.turn)) gait.turn = turn;
      else gait.turn += (turn - gait.turn) * (1 - Math.exp(-10 * dt));
    }
    P.a += gait.turn * MOVE.turn * dt;
    if (Math.abs(gait.v) < 0.02) { gait.v = 0; return; }
    const sp = gait.v * dt, dx = Math.sin(P.a) * sp, dz = Math.cos(P.a) * sp;
    let moved = false; const py0 = P.y;
    // blocked straight ahead? slide along whatever you grazed, and keep most of your pace while you do
    const keep = Math.abs(sp) * 0.62, tries = [[dx, dz]];
    const sx = Math.abs(dx) > Math.abs(sp) * 0.1 ? [Math.sign(dx) * Math.max(Math.abs(dx), keep), 0] : null;
    const sz = Math.abs(dz) > Math.abs(sp) * 0.1 ? [0, Math.sign(dz) * Math.max(Math.abs(dz), keep)] : null;
    (Math.abs(dx) > Math.abs(dz) ? [sx, sz] : [sz, sx]).forEach((c) => c && tries.push(c));
    for (const [mx, mz] of tries) {
      const y = world.floorAt(P.x + mx, P.z + mz, P.y);
      if (y != null) { P.x += mx; P.z += mz; P.y = y; moved = true; break; }
    }
    if (!moved) {
      gait.v *= 1 - Math.min(1, dt * 7);       // only when truly stopped (a wall dead ahead), and gently
      gateT -= dt;
      const line = world.gateLine(P.x + dx * 8, P.z + dz * 8, P.y);
      if (line && gateT <= 0) { say(line, 3); gateT = 4; SOUND.sfx("thump"); }
    }
    // auto-look (set AUTOLOOK false to switch off): walking tips the view along the slope, or toward something worth seeing
    if (AUTOLOOK && moved && performance.now() - lookT > 1500) {
      // the slope is taken over the last metre or so you walked, not over one frame: a flight of treads then reads as
      // the same slope at any frame rate (it used to kick the view up on every tread when the frames were slow).
      // Going down, the view tips down to where you tread. Going up, it stays level: you look at where you are going.
      const poi = world.lookPitch(P.x, P.y + EYE, P.z, P.a), sl = Math.atan2(slopeY, Math.max(0.25, slopeD)), slope = sl > 0 ? sl * 0.55 : 0;
      P.pitch += (Math.max(-0.6, Math.min(0.6, poi == null ? slope : poi)) - P.pitch) * Math.min(1, dt * 1.8);
    }
    { const keepS = Math.exp(-Math.abs(sp) / 0.9); slopeY = slopeY * keepS + (moved ? py0 - P.y : 0); slopeD = slopeD * keepS + Math.abs(sp); }
    if (moved) {            // a step every ~0.7 m (longer strides where the room's pace is quicker): a crunch in snow, a scuff on stone, a ring in water
      gait.surf = world.surface(P.x, P.z, P.y); if (gait.surf === "snow" && cfg.weather !== "snow") gait.surf = "foot";
      const before = Math.floor(gait.phase / Math.PI); gait.phase += Math.abs(sp) * 4.4 * gait.rate / Math.pow(pace, 0.75);
      if (Math.floor(gait.phase / Math.PI) !== before) { const fs = world.footstep(P.x, P.z, P.y); SOUND.sfx(fs === "snow" && cfg.weather !== "snow" ? "foot" : fs); }
    }
    // stepping into a passage: the shaft
    const pa = world.passageAt(P.x, P.z, P.y);
    if (pa && pa !== lastPassage) {
      if (pa.open()) startGlide(pa);
      else if (pa.line) { const l = pa.line(); if (l) say(l, 3); SOUND.sfx("clank"); P.x -= dx * 10; P.z -= dz * 10; }
    }
    lastPassage = pa;
  }
  // a glide is one or more legs; between legs the screen goes black (a fall into the dark)
  function startGlide(pa) {
    const legs = pa.legs || [{ path: pa.path, dur: pa.dur }];
    glide = { pa, legs, leg: -1, to: pa.to, face: pa.face, a0: P.a };
    nextLeg(new V3(P.x, P.y + EYE, P.z));
    SOUND.sfx(pa.land ? "fall" : "step"); st.focus = null; letGo();
  }
  function nextLeg(from) {
    const g = glide; g.leg++;
    const L = g.legs[g.leg], pts = L.path.map((p) => new V3(...p));
    if (from) pts.unshift(from);
    g.curve = BABYLON.Curve3.CreateCatmullRomSpline(pts, 24, false).getPoints();
    g.t = 0; g.dur = L.dur; g.ease = L.ease;
    if (g.leg > 0) setTimeout(() => $("#fade").classList.remove("on"), 60);
  }
  function glideStep(dt) {
    const g = glide; g.t = Math.min(1, g.t + dt / g.dur);
    const k = g.ease === "in" ? g.t * g.t : g.ease === "out" ? 1 - (1 - g.t) * (1 - g.t) : g.t < 0.5 ? 2 * g.t * g.t : 1 - Math.pow(-2 * g.t + 2, 2) / 2;
    const n = g.curve.length - 1, f = k * n, i = Math.min(n - 1, Math.floor(f)), e = V3.Lerp(g.curve[i], g.curve[i + 1], f - i);
    P.x = e.x; P.z = e.z; P.y = e.y - EYE;
    const more = g.leg < g.legs.length - 1;
    if (more && g.t > 0.55) $("#fade").classList.add("on");
    if (g.t < 1) return;
    if (more) return nextLeg(null);
    const s = world.spawns[g.to];
    P.y = world.floorAt(P.x, P.z, P.y) ?? s.y;
    if (g.face != null) P.a = g.face;
    P.pitch = s.pitch || 0;
    if (g.pa.land) { st.shake = 0.45; gait.v = 0; SOUND.sfx("land"); if (navigator.vibrate) navigator.vibrate([40, 30, 20]); }
    lastPassage = world.passageAt(P.x, P.z, P.y); glide = null;
  }

  // ---------------- puzzle panels ----------------
  const panelEl = $("#panel"), pc = $("#panel-canvas"), pg = pc.getContext("2d", { willReadFrequently: true });
  let panelScale = 1, panelAcc = 0;
  function openPanel(name) {
    const def = world.panels[name]; if (!def) return;
    panel = def; keys.clear(); joyUp();
    pc.width = def.w; pc.height = def.h; $("#panel-title").textContent = def.title || "";
    panelEl.hidden = false; document.body.classList.add("panel-open"); SOUND.sfx("panelOpen");
    fitPanel(); drawPanel(0);
    requestAnimationFrame(() => panelEl.classList.add("on"));
  }
  function fitPanel() {
    // whole device pixels per panel pixel, and the panel placed on a whole device pixel: anything else stretches
    // some rows of its pixel art and not others (letters lose or double a line)
    const dpr = devicePixelRatio || 1, fit = Math.min(innerWidth * 0.94 / panel.w, innerHeight * 0.66 / panel.h);
    panelScale = Math.max(1, Math.floor(fit * dpr)) / dpr;
    pc.style.filter = PS1.enabled && panel.finePixels ? `blur(${panelScale * .33}px)` : "none";
    pc.style.width = panel.w * panelScale + "px"; pc.style.height = panel.h * panelScale + "px";
    const fr = pc.parentElement, snap = (v) => Math.round(v * dpr) / dpr;
    fr.style.left = snap((innerWidth - panel.w * panelScale) / 2) + "px";
    fr.style.top = snap((innerHeight - fr.offsetHeight) / 2 - innerHeight * 0.04) + "px";
  }
  function closePanel() {
    if (!panel) return;
    resetFocus();
    panel = null; panelEl.classList.remove("on"); document.body.classList.remove("panel-open"); SOUND.sfx("panelClose");
    setTimeout(() => { if (!panel) panelEl.hidden = true; }, 300);
  }
  let flash = null;
  function drawPanel(t) {
    pg.imageSmoothingEnabled = false; panel.draw(pg, t);
    PANEL.finish(pg, panel.finePixels);
    if (flash) {               // a small square ring where you touched, fading
      const k = (performance.now() - flash.t) / 260;
      if (k >= 1) flash = null;
      else { const r = 3 + k * 6; pg.strokeStyle = `rgba(233,236,240,${1 - k})`; pg.lineWidth = 1; pg.strokeRect(Math.round(flash.x - r) + 0.5, Math.round(flash.y - r) + 0.5, Math.round(r * 2), Math.round(r * 2)); }
    }
  }
  pc.addEventListener("pointerdown", (e) => {
    e.preventDefault(); if (!panel) return;
    const r = pc.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * panel.w, y = (e.clientY - r.top) / r.height * panel.h;
    flash = { x, y, t: performance.now() };
    const res = panel.tap(x, y); if (res) act(res); drawPanel(performance.now() / 1000);
  });
  $("#panel-close").addEventListener("click", closePanel);
  panelEl.addEventListener("pointerdown", (e) => { if (e.target === panelEl) closePanel(); });

  // ---------------- HUD ----------------
  const hud = $("#hud"), lab = $("#node"), frag = $("#frag"), hint = $("#hint");
  let sayT = 0, sayText = "", sayN = 0;
  function say(text, secs) { if (!text) return; sayText = String(text); sayN = 0; frag.textContent = ""; frag.classList.add("on"); sayT = (secs || 3) + sayText.length / 30; }
  function hideHint() { hint.classList.add("gone"); }
  hint.innerHTML = mobile ? "<b>hold to walk</b><span>drag to look</span>" : "<b>w a s d to walk</b><span>drag to look</span>";
  // the CRT overlay's grain: one small tile of noise, slid about by CSS (hud.css #crt). No per-frame cost.
  (function () {
    const c = TEX.canvas(128), g = c.getContext("2d"), im = g.createImageData(128, 128), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = v * 0.9; d[i + 1] = v; d[i + 2] = v * 0.95; d[i + 3] = Math.random() < 0.5 ? 0 : 70 + Math.random() * 120; }
    g.putImageData(im, 0, 0); const el = document.querySelector("#crt i"); if (el) el.style.backgroundImage = `url(${c.toDataURL()})`;
  })();
  $("#sound").addEventListener("click", () => { SOUND.setDrone(!SOUND.on); soundLabel(); });
  function soundLabel() { const b = $("#sound"); b.textContent = SOUND.on ? "SOUND ON" : "SOUND OFF"; b.classList.toggle("on", SOUND.on); }
  $("#go").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) enter(b.dataset.sound === "1"); });
  function enter(withSound) {
    if (entered || !booted) return;
    entered = true; leaveIntro();
    if (returning && room === 0) world.loop();
    if (withSound) SOUND.setDrone(true);
    soundLabel();
    $("#boot").classList.add("gone"); setTimeout(() => $("#boot").remove(), 1600);
    hud.classList.add("on"); setTimeout(() => chapter(room), 900);
    setTimeout(() => showHint(true), 5000);         // on entering, always: this is where the menu lives
  }
  // the chapter title, once a minute at most for the same place
  const chapEl = $("#chapter"), chapAt = []; let chapT = 0;
  function chapter(i) {
    const c = S.chapters && S.chapters[i], now = performance.now(); if (!c || !chapEl || now - (chapAt[i] || -1e9) < 60000) return;
    chapAt[i] = now; chapEl.children[0].textContent = c[0]; chapEl.children[0].style.fontSize = Math.min(190, innerHeight * 0.26, innerWidth * 0.92 / (c[0].length * 0.68)) + "px"; chapEl.children[1].textContent = c[1] || "";
    chapEl.classList.add("on"); clearTimeout(chapT); chapT = setTimeout(() => chapEl.classList.remove("on"), 4600);
    if (i > 0) setTimeout(() => showHint(), 5200);
  }

  // the MENU: BAND (about, the record, shows, releases, links: all from content.js), ROOMS (with a way
  // round the checkpoints) and OPTIONS (sound, the CRT overlay, which side the stick is on, render height)
  let menuTab = "band";
  let courtView = 0;
  function finishCourt() {
    if (entered) closeSheet();
    else {
      menuTab = "band";
      buildIndex();
      $('#sheet [data-tab="court"]').focus();
    }
  }
  function courtPanel() {
    return `<section class="court-panel" aria-label="Courtyard lighting">
      <div class="court-bar"><strong>COURTYARD</strong><button type="button" data-defaults>RESET</button><button type="button" data-done>DONE</button></div>
      ${courtControls.map(([key,label,min,max]) => `<label>${label}
        <input type="range" data-court="${key}" min="${min}" max="${max}" value="${PS1.court[key]}">
        <span aria-hidden="true">${PS1.court[key]}%</span></label>`).join("")}
      <div class="court-views" role="group" aria-label="Preview direction">
      ${[[-1,"LEFT"],[0,"FRONT"],[1,"RIGHT"]].map(([dir,label]) => `<button type="button" data-view="${dir}" aria-pressed="${dir===courtView}">${label}</button>`).join("")}</div>
    </section>`;
  }
  $("#sheet-body").addEventListener("input", ({target}) => {
    const key = target.dataset.court;
    if (!key) return;
    PS1.court[key] = target.valueAsNumber;
    target.nextElementSibling.textContent = target.value + "%";
    opt.set("court." + key, target.value);
  });
  const OPTS = [
    ["sound", "Sound", () => (SOUND.on ? "ON" : "OFF")],
    ["crt", "Screen", () => (cfg.crt === "on" ? "CRT" : "CLEAN")],
    ["stick", "Controls", () => cfg.stick === "split" ? "SPLIT" : "STICK " + cfg.stick.toUpperCase()],
    ["render", "Picture", () => ({ auto: "AUTO", sharp: "SHARP", fast: "FAST" }[cfg.render] || "AUTO")],
    ["weather", "Outside", () => (cfg.weather === "snow" ? "SNOW" : "FOG")],
    ["her", "Her", () => ({ holo: "HOLOGRAM", stone: "STONE", wire: "WIREFRAME" }[cfg.her] || "WIREFRAME")],
    ["dither", "Dither", () => DITHERS[cfg.dither] || "FINE"],
    ["damt", "Dither amount", () => (cfg.damt ? "x" + cfg.damt : "OFF")],
    ["bits", "Colour depth", () => (cfg.bits >= 8 ? "FULL" : cfg.bits + " BIT")],
    ["debug", "Debug", () => (dbg.on ? "ON" : "OFF")],
  ];
  function setOpt(k) {
    if (k === "sound") { SOUND.setDrone(!SOUND.on); soundLabel(); }
    if (k === "crt") { cfg.crt = cfg.crt === "on" ? "off" : "on"; opt.set("crt", cfg.crt); }
    if (k === "stick") { releaseInput(); drive.classList.remove("used"); cfg.stick = {split:"right", right:"left", left:"split"}[cfg.stick] || "split"; opt.set("stick", cfg.stick); }
    if (k === "render") { cfg.render = { auto: "sharp", sharp: "fast", fast: "auto" }[cfg.render] || "auto"; opt.set("render", cfg.render); applyRender(cfg.render); }
    const next = (list, v) => list[(list.indexOf(v) + 1) % list.length];
    if (k === "weather") { cfg.weather = cfg.weather === "snow" ? "fog" : "snow"; opt.set("weather", cfg.weather); }
    if (k === "her") { cfg.her = next(["holo", "stone", "wire"], cfg.her); opt.set("her", cfg.her); }
    if (k === "dither") { cfg.dither = (cfg.dither + 1) % DITHERS.length; opt.set("dither", cfg.dither); }
    if (k === "damt") { cfg.damt = next(DAMTS, cfg.damt); opt.set("damt", cfg.damt); }
    if (k === "bits") { cfg.bits = next(BITS, cfg.bits); opt.set("bits", cfg.bits); }
    if (k === "debug") { dbg.set(!dbg.on); opt.set("debug", dbg.on ? 1 : 0); }
    applyCfg(); buildIndex();
  }
  function buildIndex() {
    document.body.classList.toggle("tune-court", menuTab === "court");
    if (menuTab === "court") {
      $("#sheet-body").innerHTML = courtPanel();
      sheet.scrollTop = 0;
      $("#sheet input").focus({preventScroll:true});
      return;
    }
    const r = S.release, A = S.about || {};
    const tabs = `<nav class="tabs">${[["band", "BAND"], ["rooms", "ROOMS"], ["options", "OPTIONS"], ...(room===0 && P.z<9.6 && !glide ? [["court","COURT"]] : [])].map(([k, l]) => `<button type="button" data-tab="${k}"${k === menuTab ? ' class="on"' : ""}>${l}</button>`).join("")}</nav>`;
    const rooms = ROOMS.map((n, i) => {
      if (i <= solved) return `<li><button type="button" data-room="${i}">${esc(n.label)}</button><span>${i === room ? "here" : ""}</span></li>`;
      if (i === solved + 1) return `<li class="skip"><button type="button" data-skip="${i}">${esc((S.skip && S.skip[i - 1]) || "go round")}</button><span>${esc(n.label)}</span></li>`;
      return `<li class="far"><span>— — —</span></li>`;
    }).join("");
    const link = (l) => (!l.url || l.url === "#" ? `<a class="tbc">${esc(l.label)}</a>` : `<a href="${esc(l.url)}"${/^(mailto:|#)/.test(l.url) ? "" : ' target="_blank" rel="noopener"'}>${esc(l.label)}</a>`);      // v41: a placeholder ("#") is not a link yet
    const band = `
      ${r ? `<a class="rel" href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.title)} <small>${esc(r.note || "")}</small></a>` : ""}
      ${A.text && A.text.length ? `<h2>About</h2><div class="about">${A.text.map((p) => `<p>${esc(p)}</p>`).join("")}</div>` : ""}
      ${A.members && A.members.length ? `<ul>${A.members.map((m) => `<li>${esc(m.name)}<span>${esc(m.role)}</span></li>`).join("")}</ul>` : ""}
      ${S.shows && S.shows.length ? `<h2>Shows</h2><ul>${S.shows.map((s) => `<li>${esc(s.date)} ${esc(s.place)}<span>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.venue)}</a>` : esc(s.venue)}</span></li>`).join("")}</ul>` : ""}
      ${S.releases && S.releases.length ? `<h2>Releases</h2><ul>${S.releases.map((t) => `<li><a href="${esc(t.url)}" target="_blank" rel="noopener">${esc(t.title)}</a><span>${esc(t.format)} · ${esc(t.year)}</span></li>`).join("")}</ul>` : ""}
      ${A.contact && A.contact.length ? `<h2>Contact</h2><ul>${A.contact.map((c) => `<li>${esc(c.label)}<span>${link({ label: c.value, url: c.url })}</span></li>`).join("")}</ul>` : ""}
      <div class="links">${S.links.map(link).join("")}</div>
      ${A.credit ? `<p class="credit">${esc(A.credit)}</p>` : ""}
      ${S.maker ? `<p class="credit maker" id="maker">site by <a href="${esc(S.maker.site)}" target="_blank" rel="noopener">${esc(S.maker.name)}</a> · <a href="${esc(S.maker.ig)}" target="_blank" rel="noopener">${esc(S.maker.handle)}</a></p>` : ""}`;
    const options = `
      <ul class="opts">${OPTS.map(([k, l, v]) => `<li><button type="button" data-opt="${k}">${esc(l)}</button><button type="button" data-opt="${k}" class="val">${v()}</button></li>`).join("")}</ul>
      <h2>How to move</h2>
      <div class="about"><p>${cfg.stick === "split" ? "Left thumb walks. Right thumb turns. Slide towards the outer ends for speed. Drag the view to look around. Tap to interact." : mobile ? "Hold the stick to walk and turn. Drag anywhere else to look round. Tap things." : "W A S D or the arrow keys to walk and turn. Drag to look round. Click things."}</p></div>`;
    $("#sheet-body").innerHTML = `<div class="name">${esc(S.name)}</div>${tabs}
      <div class="leaf">${menuTab === "band" ? band : menuTab === "rooms" ? `<ul class="rooms">${rooms}<li><button type="button" data-reset>Reset progress</button></li></ul>` : options}</div>`;
  }
  $("#sheet-body").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-done")) { finishCourt(); return; }
    if (b.hasAttribute("data-defaults")) {
      for (const [key,,,,base] of courtControls) {
        const slider = sheet.querySelector('[data-court="' + key + '"]');
        slider.value = base;
        slider.dispatchEvent(new Event("input", {bubbles:true}));
      }
      return;
    }
    if (b.dataset.view != null) {
      courtView = Number(b.dataset.view);
      for (const item of sheet.querySelectorAll("[data-view]")) item.setAttribute("aria-pressed", String(item === b));
      return;
    }
    if (b.hasAttribute("data-reset")) {
      if (!window.confirm("Start over in the snow? This clears puzzle progress and B-SIDE return effects. Your settings will stay the same.")) return;
      const restart = new URL(location.href);
      restart.searchParams.set("reset", "1");
      location.replace(restart);
      return;
    }
    if (b.dataset.tab) { courtView = 0; menuTab = b.dataset.tab; buildIndex(); SOUND.sfx("click"); return; }
    if (b.dataset.opt) { setOpt(b.dataset.opt); SOUND.sfx("click"); return; }
    if (!entered && (b.dataset.room != null || b.dataset.skip != null)) enter(true);      // picking a room from the start menu goes in
    if (b.dataset.room != null) travel(+b.dataset.room);
    if (b.dataset.skip != null) {           // go round the puzzle: the world is left as if it were solved
      const i = +b.dataset.skip;
      solved = Math.max(solved, i);
      world.restore(i); travel(i);
    }
  });
  function travel(i) {
    closeSheet(); closePanel(); glide = null; st.focus = null;
    const f = $("#fade"); f.classList.add("on");
    setTimeout(() => { placeAt(i); lastRoom = -1; f.classList.remove("on"); }, 500);
  }
  const sheet = $("#sheet");
  // the pointer to MENU: shown a few seconds after you enter, until the menu has been opened once (remembered)
  const menuHint = $("#menuhint"), hintSeen = () => { try { return localStorage.getItem("beth.menuSeen") === "1"; } catch (e) { return false; } };
  let hintT = 0;
  const showHint = (force) => { return;      // v40: gone (the start menu shows where the menu is)
    if (!menuHint || (!force && hintSeen())) return; menuHint.classList.add("on"); clearTimeout(hintT); hintT = setTimeout(() => menuHint.classList.remove("on"), 16000); };   // and again with each new place (chapter)
  $("#index").addEventListener("click", () => { if (menuHint) menuHint.classList.remove("on"); try { localStorage.setItem("beth.menuSeen", "1"); } catch (e) {} });
  function openCredit() {           // the easter egg's second tap: the menu, at the maker's credit, lit for a moment
    menuTab = "band"; buildIndex(); sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add("on"));
    const m = $("#maker"); if (m) { m.classList.add("lit"); setTimeout(() => m.scrollIntoView({ block: "center", behavior: "smooth" }), 120); setTimeout(() => m.classList.remove("lit"), 4000); }
  }
  $("#index").addEventListener("click", () => { releaseInput(); menuTab = "band"; buildIndex(); sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add("on")); SOUND.sfx("click"); });
  function closeSheet() { document.body.classList.remove("tune-court"); leaveIntro(); sheet.classList.remove("on"); setTimeout(() => (sheet.hidden = true), 400); }
  // v37 THE START: when it has loaded the menu is open on BAND, over the title, with ENTER beside it (#start). ENTER
  // (or Enter on a keyboard, or picking a room) goes in; CLOSE leaves the title's own enter buttons.
  function openIntro() { menuTab = "band"; buildIndex(); sheet.classList.add("intro"); document.body.classList.add("intro"); $("#start").hidden = false; sheet.hidden = false; requestAnimationFrame(() => sheet.classList.add("on")); }
  function leaveIntro() { if (!sheet.classList.contains("intro")) return; sheet.classList.remove("intro", "on"); document.body.classList.remove("intro"); $("#start").hidden = true; setTimeout(() => (sheet.hidden = true), 400); }
  $("#start").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { SOUND.sfx("click"); enter(b.dataset.sound === "1"); } });
  $("#sheet-close").addEventListener("click", closeSheet);
  // Into the red. The view floods red and breaks up, cuts to black, "B." stands alone for a moment, then the
  // B-SIDE sheet opens on the black. Closing it puts you back at the door of the hall, looking down it at her.
  const secretEl = $("#secret"), floodEl = $("#flood"), bEl = $("#btitle");
  function openSecret() {
    const s = S.secret; if (!s || cut) return;
    $("#secret-title").textContent = s.title; $("#secret-body").textContent = s.body;
    const a = $("#secret-link"); a.textContent = s.link.label; a.href = s.link.url;
    cut = { t: 0, stage: 0, noise: 0 }; closePanel(); letGo(); keys.clear(); joyUp(); gait.v = 0;
    SOUND.sfx("surge"); if (navigator.vibrate) navigator.vibrate([30, 40, 80]);
  }
  function cutStep(dt) {
    const c = cut; c.t += dt;
    if (c.stage === 0) { floodEl.style.opacity = Math.min(1, c.t / 0.9); c.noise = Math.min(1, c.t / 0.5); st.shake = 0.2; if (c.t > 1.15) { c.stage = 1; $("#fade").classList.add("on"); SOUND.sfx("static"); SOUND.fadeOut(1.6); } }      // v39: the sound goes with the picture, and stays gone
    else if (c.stage === 1) { c.noise = Math.max(0, c.noise - dt * 4); if (c.t > 1.75) { c.stage = 2; floodEl.style.opacity = 0; c.noise = 0; bEl.classList.add("on"); SOUND.sfx("low"); } }
    else if (c.stage === 2 && c.t > 3.7) { c.stage = 3; bEl.classList.remove("on"); secretEl.classList.add("black"); secretEl.hidden = false; }
  }
  function closeSecret() {
    if (secretEl.hidden && !cut) return;
    secretEl.hidden = true; secretEl.classList.remove("black"); bEl.classList.remove("on"); floodEl.style.opacity = 0;
    // v39 THE RESET. Everything is put back as it was the first time: the page starts again from nothing (progress
    // cleared), straight to the title. Later visits have prints in the court and a single answering rack.
    if (cut) {
      cut = null;
      try { localStorage.setItem("beth.been", "1"); sessionStorage.setItem("beth.again", "1"); } catch (e) {}
      const u = new URL(location.href); ["room", "node", "open", "skip"].forEach((k) => u.searchParams.delete(k)); u.hash = "";
      // v41: replace the address (dropping any "#", e.g. from a placeholder link in the menu, which turned
      // location.replace into a jump within the page: nothing reset and the sound stayed gone), then really reload
      setTimeout(() => { try { history.replaceState(null, "", u.toString()); } catch (e) {} location.reload(); }, 300);
      setTimeout(() => { location.href = u.toString(); }, 4000);           // if a reload was somehow refused
    }
  }
  $("#secret-close").addEventListener("click", closeSecret);

  // the signal: static laid over the whole view, and the picture tearing sideways, by how strong it is (0..1).
  // A small canvas of noise stretched over the screen in fat pixels; costs almost nothing.
  const noiseEl = $("#noise"), ng = noiseEl.getContext("2d"), sceneEl = canvas;
  let sigK = 0, sigAcc = 0, sigSnd = 0, torn = false, wasNeg = false;
  function signal(k, dt) {
    sigK = k < sigK ? k : sigK + (k - sigK) * Math.min(1, dt * 4);          // builds slowly, cuts at once
    sigSnd += dt; if (sigSnd > 0.1) { sigSnd = 0; SOUND.setSignal(sigK); }
    if (sigK < 0.01) { if (noiseEl.style.display !== "none") { noiseEl.style.display = "none"; sceneEl.style.transform = ""; sceneEl.style.filter = ""; torn = wasNeg = false; } return; }
    sigAcc += dt; if (sigAcc < 0.066) return; sigAcc = 0;
    const w = 72, h = Math.max(48, Math.min(180, Math.round(72 * innerHeight / innerWidth)));
    if (noiseEl.width !== w || noiseEl.height !== h) { noiseEl.width = w; noiseEl.height = h; }
    const im = ng.createImageData(w, h), d = im.data, dens = 0.1 + sigK * 0.5;
    for (let i = 0; i < d.length; i += 4) { if (Math.random() > dens) continue; const v = 90 + Math.random() * 165; d[i] = v * 0.9; d[i + 1] = v * 0.95; d[i + 2] = v; d[i + 3] = 60 + Math.random() * 195; }
    for (let b = 0, n = Math.floor(sigK * 3 + Math.random()); b < n; b++) {     // bright bands rolling through
      const y0 = (Math.random() * h) | 0, bh = 1 + ((Math.random() * 3) | 0);
      for (let y = y0; y < Math.min(h, y0 + bh); y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, v = 150 + Math.random() * 105; d[i] = v * 0.9; d[i + 1] = v * 0.95; d[i + 2] = v; d[i + 3] = 140 + Math.random() * 115; }
    }
    if (sigK > 0.4 && Math.random() < sigK * 0.07) {                             // for one frame, the mark stands in the static
      const cx = w >> 1, y0 = (h * 0.2) | 0, y1 = (h * 0.8) | 0, ya = (h * 0.6) | 0, put = (x, y) => { const i = (y * w + x) * 4; d[i] = 235; d[i + 1] = 240; d[i + 2] = 255; d[i + 3] = 235; };
      for (let y = y0; y < y1; y++) for (let x = cx - 2; x < cx + 2; x++) put(x, y);
      for (let y = ya; y < ya + 4; y++) for (let x = cx - 13; x < cx + 13; x++) put(x, y);
    }
    ng.putImageData(im, 0, 0);
    noiseEl.style.display = "block"; noiseEl.style.opacity = Math.min(0.8, 0.1 + sigK * 0.55);
    const tear = sigK > 0.4 && Math.random() < (sigK - 0.3) * 0.5;               // the whole picture jumps sideways for a moment
    // deep in it the picture also flips left for right, or goes to negative, for a frame
    const flip = !calm && tear && sigK > 0.55 && Math.random() < 0.22, neg = !calm && sigK > 0.7 && Math.random() < 0.035;
    if (tear || torn) { sceneEl.style.transform = tear ? `translate(${((Math.random() - 0.5) * 26 * sigK) | 0}px, ${Math.random() < 0.2 ? ((Math.random() - 0.5) * 10) | 0 : 0}px)` + (flip ? " scaleX(-1)" : "") : ""; torn = tear; }
    if (neg !== wasNeg) { sceneEl.style.filter = neg ? "invert(1)" : ""; wasNeg = neg; }
  }

  // the dot in the middle: a ring when you're looking at something you can touch
  const reticle = $("#reticle");
  const actEl = $("#act"); if (actEl) actEl.textContent = mobile ? "TAP TO INTERACT" : "CLICK  ·  OR PRESS E";
  function centrePick() {
    // v38: scene.pick takes CSS pixels (it scales them to the render itself); this used the render size, so with the
    // PS1 picture it looked at a point up and left of the dot and the ring and its label hardly ever came on
    const hit = scene.pick(canvas.clientWidth / 2, canvas.clientHeight / 2, (m) => (m.layerMask & camera.layerMask) && m.isPickable && m.metadata && m.metadata.tap && m.metadata.tap !== "water" && (!m.metadata.live || m.metadata.live()) && m.isEnabled());
    return hit && hit.hit && hit.distance < 16 ? hit : null;
  }
  function reticleCheck() {
    if (!entered || panel || glide || cut || world.fx.pull) { reticle.classList.remove("on"); if (actEl) actEl.classList.remove("on"); return; }
    const on = !!centrePick();
    reticle.classList.toggle("on", on); if (actEl) actEl.classList.toggle("on", on);       // v37: and says so, under it
  }

  // little markers that show what can be touched, for a moment, when you arrive in a room
  const marks = $("#marks");
  function showMarks() {
    marks.innerHTML = "";
    const vp = camera.viewport.toGlobal(innerWidth, innerHeight), out = new V3(), seen = new Set();
    scene.meshes.forEach((m) => {
      if (!(m.layerMask & camera.layerMask) || !m.isPickable || !m.metadata || !m.metadata.tap || !m.isEnabled() || m.metadata.tap === "water") return;
      const key = m.metadata.tap + (m.metadata.tap === "unit" ? m.uniqueId % 2 : "");
      if (seen.has(key)) return;
      const c = m.getBoundingInfo().boundingSphere.centerWorld;
      if (V3.Distance(c, camera.position) > 60) return;
      V3.ProjectToRef(c, BABYLON.Matrix.Identity(), scene.getTransformMatrix(), vp, out);
      if (out.z < 0 || out.z > 1 || out.x < 20 || out.x > innerWidth - 20 || out.y < 60 || out.y > innerHeight - 160) return;
      seen.add(key);
      const el = document.createElement("i"); el.style.left = out.x + "px"; el.style.top = out.y + "px";
      el.style.animationDelay = (seen.size * 0.15) + "s"; marks.appendChild(el);
    });
  }

  // v38: a room can draw you somewhere (world.fx.pull = { x, z, v, pitch }): your own walking is taken from you, you
  // drift there at v m/s, turning to it and looking down at it (her ring)
  function pullStep(dt) {
    const q = world.fx.pull, dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz);
    gait.v *= 1 - Math.min(1, dt * 4);
    if (d > 0.02) {
      const s = Math.min(d, (q.v || 1) * dt * Math.min(1, 0.3 + d)), nx = P.x + dx / d * s, nz = P.z + dz / d * s, y = world.floorAt(nx, nz, P.y);
      P.x = nx; P.z = nz; if (y != null) P.y = y;
      if (d > 0.8) { const da = Math.atan2(Math.sin(Math.atan2(dx, dz) - P.a), Math.cos(Math.atan2(dx, dz) - P.a)); P.a += da * Math.min(1, dt * 0.9); }
    }
    if (performance.now() - lookT > 1500) P.pitch += ((q.pitch == null ? 0.4 : q.pitch) - P.pitch) * Math.min(1, dt * 0.8);
  }

  // ---------------- DEBUG (OPTIONS > Debug, or ?debug) ----------------
  // For finding where the frames go on a phone or a laptop. Top left: frames a second; the average and the worst
  // frame of the last 2 s; hitches (frames over 50 ms) in the last 10 s; how long this frame's own work took (logic =
  // walking, camera, fog and the rest of main.js; world = the rooms' update; pick = the tap ring's check; render =
  // handing the scene to the GPU). The GPU's own time shows only as the gap between frames, "gpu/wait": if that is the
  // big number the picture is too heavy (try RES or PS1); if work is, it is the code. Draw calls, meshes, triangles;
  // the picture size; where you are. A graph of the last 120 frames (lines at 60 and 30 fps; red = a hitch). Then the
  // last hitches, newest first, with where you were and which part was slow. The buttons switch the costly things off
  // one at a time to find which it is; COPY puts the whole report on the clipboard to send.
  const dbg = (function () {
    const el = document.createElement("div"); el.id = "dbg"; el.hidden = true;
    el.innerHTML = `<pre></pre><canvas width="240" height="60"></canvas><div class="b"><button data-d="ps1">PS1</button><button data-d="crt">CRT</button><button data-d="dust">DUST</button><button data-d="res">RES</button><button data-d="copy">COPY</button><button data-d="x">CLOSE</button></div><pre class="h"></pre>`;
    document.body.appendChild(el);
    const pre = el.querySelector("pre"), hpre = el.querySelector("pre.h"), cv = el.querySelector("canvas"), g = cv.getContext("2d");
    const N = 120, ft = new Float32Array(N); let fi = 0;
    const log = [], hist = [];
    let inst = null, f0 = 0, marks = {}, parts = {}, lastParts = {}, lastWork = 0, uiN = 0;
    const startT = performance.now();
    const clock = () => { const s = ((performance.now() - startT) / 1000) | 0; return ((s / 60) | 0) + ":" + String(s % 60).padStart(2, "0"); };
    const D = {
      on: false,
      set(v) {
        D.on = v; el.hidden = !v; const f = document.querySelector("#fps"); if (f && v) f.hidden = true;
        if (v && !inst) { try { inst = new BABYLON.SceneInstrumentation(scene); } catch (e) { inst = null; } }
      },
      note(s) { log.unshift(clock() + "  " + s); if (log.length > 8) log.length = 8; },
      begin(now, dtRaw) {
        const ms = dtRaw * 1000; ft[fi] = ms; fi = (fi + 1) % N; hist.push([now, ms]); while (hist.length && now - hist[0][0] > 10000) hist.shift();
        if (ms > 50 && now - startT > 3000 && !document.hidden) {
          const slow = Object.entries(lastParts).sort((a, b) => b[1] - a[1])[0];
          D.note(ms.toFixed(0) + "ms " + (ROOMS[room] ? ROOMS[room].label.replace(/^\d+ · /, "") : "") + " z" + P.z.toFixed(0) + " work " + lastWork.toFixed(0) + (slow ? " (" + slow[0] + " " + slow[1].toFixed(0) + ")" : "") + " gpu/wait " + Math.max(0, ms - lastWork).toFixed(0));
        }
        f0 = now; marks = {}; parts = {};
      },
      mark(k, end) {
        const n = performance.now();
        if (end) { parts[k] = n - marks[k]; return; }
        marks[k] = n; if (k === "render") parts.logic = n - f0 - (parts.world || 0) - (parts.pick || 0);
      },
      end() {
        const n = performance.now(); parts.render = n - (marks.render || n); lastWork = n - f0; lastParts = parts;
        if (++uiN % 15) return;
        let sum = 0, cnt = 0, worst = 0;
        for (let i = 0; i < N; i++) { const v = ft[i]; if (v > 0) { sum += v; cnt++; worst = Math.max(worst, v); } }
        const avg = sum / Math.max(1, cnt), hitches = hist.filter((h) => h[1] > 50).length;
        const dc = inst ? inst.drawCallsCounter.current : "?", tris = (scene.getActiveIndices() / 3) | 0, mem = performance.memory ? (performance.memory.usedJSHeapSize / 1048576).toFixed(0) + "MB" : "n/a";
        const f1 = (v) => (v || 0).toFixed(1);
        pre.textContent =
          `${(1000 / avg).toFixed(0)} FPS  avg ${f1(avg)}ms  worst ${worst.toFixed(0)}ms\n` +
          `hitches >50ms in 10s: ${hitches}\n` +
          `work ${f1(lastWork)}ms = logic ${f1(parts.logic)} world ${f1(parts.world)} pick ${f1(parts.pick)} render ${f1(parts.render)}\n` +
          `gpu/wait ~${f1(Math.max(0, avg - lastWork))}ms\n` +
          `draws ${dc}  meshes ${scene.getActiveMeshes().length}  tris ${tris}\n` +
          `picture ${engine.getRenderWidth()}x${engine.getRenderHeight()} ${PS1.enabled ? PS1.lines + " lines" : "full res"} ${cfg.render.toUpperCase()} dpr ${devicePixelRatio}\n` +
          `${ROOMS[room] ? ROOMS[room].label : ""}  x${P.x.toFixed(1)} y${P.y.toFixed(1)} z${P.z.toFixed(1)}  heap ${mem}`;
        hpre.textContent = log.join("\n");
        g.clearRect(0, 0, 240, 60);
        for (let i = 0; i < N; i++) { const v = ft[(fi + i) % N], h = Math.min(60, v * 0.9); g.fillStyle = v > 50 ? "#ff5040" : v > 34 ? "#ffc040" : "#6dffb0"; g.fillRect(i * 2, 60 - h, 2, h); }
        g.fillStyle = "rgba(255,255,255,0.4)"; g.fillRect(0, 60 - 16.7 * 0.9, 240, 1); g.fillRect(0, 60 - 33.3 * 0.9, 240, 1);
      },
      report() { return pre.textContent + "\n--- hitches ---\n" + log.join("\n") + "\n--- " + navigator.userAgent + "  " + innerWidth + "x" + innerHeight; },
    };
    el.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return; e.stopPropagation(); const k = b.dataset.d;
      if (k === "ps1") { PS1.enabled = !PS1.enabled; sizeRender(); b.classList.toggle("off", !PS1.enabled); D.note("PS1 look " + (PS1.enabled ? "on" : "off")); }
      if (k === "crt") { setOpt("crt"); b.classList.toggle("off", cfg.crt !== "on"); D.note("CRT overlay " + cfg.crt); }
      if (k === "dust" && dust) { const on = !dust.isStarted(); if (on) dust.start(); else dust.stop(); b.classList.toggle("off", !on); D.note("dust/snow " + (on ? "on" : "off")); }
      if (k === "res") { lineI = (lineI + 1) % LINES.length; PS1.lines = 0; setLines(LINES[lineI]); b.textContent = "RES " + LINES[lineI]; D.note("picture " + LINES[lineI] + " lines"); }
      if (k === "copy") {
        const r = D.report(); console.log(r);
        const done = (t) => { b.textContent = t; setTimeout(() => (b.textContent = "COPY"), 1500); };
        if (navigator.clipboard) navigator.clipboard.writeText(r).then(() => done("COPIED"), () => done("IN CONSOLE")); else done("IN CONSOLE");
      }
      if (k === "x") { D.set(false); opt.set("debug", 0); buildIndex(); }
    });
    ["pointerdown", "pointerup", "pointermove"].forEach((ev) => el.addEventListener(ev, (e) => e.stopPropagation()));
    return D;
  })();

  // ---------------- frame ----------------
  let lastT = performance.now(), labAcc = 0;
  const seenRoom = {};
  const fpsEl = params.has("fps") ? $("#fps") : null; let fpsN = 0, fpsT = 0; if (fpsEl) fpsEl.hidden = false;
  if (params.has("debug") || +opt.get("debug", 0)) dbg.set(true);
  function frame() {
    const now = performance.now(), dtRaw = (now - lastT) / 1000, dt = Math.min(0.05, dtRaw); lastT = now;
    if (dbg.on) dbg.begin(now, dtRaw);
    const t = now / 1000;
    if (entered && !panel && sheet.hidden) perfWatch(dtRaw);
    if (fpsEl) { fpsN++; fpsT += dtRaw; if (fpsT > 0.5) { fpsEl.textContent = Math.round(fpsN / fpsT) + " FPS · " + (ROOMS[room] ? ROOMS[room].label : "") + " · " + PS1.lines + " LINES · z " + P.z.toFixed(0); fpsN = 0; fpsT = 0; } }
    if (entered && !panel && !cut) {
      if (glide) glideStep(dt);
      // Tracking the falling drum changes the view only. Keep walking until the ring takes over.
      else if (world.fx.pull) pullStep(dt);
      else walkStep(dt);
    }
    room = world.roomAt(P.x, P.y, P.z);
    if (room !== lastRoom) {
      lastRoom = room;
      if (entered && !glide) { const line = S.rooms && S.rooms[room]; if (line) say(line, 3.5); chapter(room); }
      if (!seenRoom[room] && entered && !glide) { seenRoom[room] = 1; setTimeout(showMarks, 600); }
    }
    // camera: at your eyes, looking where you face (or along the glide)
    st.shake = Math.max(0, st.shake - dt);
    const ENV = room === 0 && P.z > 9.6 ? ROOMS[0].inside : ROOMS[room];
    pace += ((ENV.pace || 1) * (world ? world.fx.pace : 1) - pace) * Math.min(1, dt * 1.6);      // each room has its own walking pace, eased in over about a second
    const stride = Math.min(1, Math.abs(gait.v) / (MOVE.walk * pace));
    // head-bob: one smooth rise and fall per step (no bounce at the bottom), a little side to side, both eased in
    // and out with your speed and eased between floors
    const B = BOB[gait.surf] || BOB.foot, bk = Math.min(1, dt * 3);
    gait.s += (stride - gait.s) * Math.min(1, dt * 5); gait.up += (B.up - gait.up) * bk; gait.sway += (B.sway - gait.sway) * bk; gait.rate += (B.rate - gait.rate) * bk;
    const sh = st.shake * 0.15, bob = glide ? 0 : Math.sin(t * 0.7) * 0.015 - Math.cos(gait.phase * 2) * 0.5 * gait.up * gait.s, sway = glide ? 0 : Math.sin(gait.phase) * gait.sway * gait.s;
    // real treads (not ramps) move your feet in jumps; the eye takes them up over a moment instead of jolting
    const jump = P.y - eyeY0, went = Math.hypot(P.x - eyeX0, P.z - eyeZ0); eyeY0 = P.y; eyeX0 = P.x; eyeZ0 = P.z;
    if (!glide && Math.abs(jump) > went * 1.3 + 0.04 && Math.abs(jump) < 1.2) stepOff -= jump;
    stepOff *= Math.exp(-dt * 8); if (glide || Math.abs(stepOff) < 0.002) stepOff = 0;
    camera.position.set(P.x + Math.cos(P.a) * sway + (Math.random() - 0.5) * sh, P.y + EYE + stepOff + bob + (Math.random() - 0.5) * sh, P.z - Math.sin(P.a) * sway);
    let dir;
    if (glide) {
      const g = glide, n = g.curve.length - 1, i = Math.min(n, Math.floor(g.t * n) + 6);
      const ahead = g.curve[i].subtract(camera.position); ahead.y *= 0.2;
      const end = new V3(Math.sin(g.face ?? g.a0), -0.25, Math.cos(g.face ?? g.a0));
      dir = ahead.lengthSquared() > 0.01 ? V3.Lerp(ahead.normalize(), end, g.t * g.t) : end;
      P.a = Math.atan2(dir.x, dir.z); P.pitch *= 0.95;
    } else {
      const cp = Math.cos(-P.pitch);
      dir = new V3(Math.sin(P.a) * cp, Math.sin(-P.pitch), Math.cos(P.a) * cp);
    }
    // a room can make you look (world.fx.look = { p: point, t: seconds }): the view swings there and holds, and your own
    // heading goes with it, so when it lets go you are still looking at it (her shattering, hall.js)
    if (world.fx.look) { const L = world.fx.look; world.fx.look = null; st.force = { p: L.p.clone(), follow: L.follow || null, t0: t, dur: L.t || 2.5 }; }      // follow(): a point that moves (the drum coming down)
    if (st.force) {
      const k = (t - st.force.t0) / st.force.dur;
      if (k >= 1) st.force = null;
      else {
        if (st.force.follow) { const q = st.force.follow(); if (q) st.force.p.addInPlace(q.subtract(st.force.p).scale(Math.min(1, dt * 3))); }      // v38: eased, never a jump
        const to = st.force.p.subtract(camera.position).normalize(), w = Math.min(1, k * 5), e = w * w * (3 - 2 * w);
        dir = V3.Lerp(dir.normalize(), to, e);
        const ta = Math.atan2(to.x, to.z), da = Math.atan2(Math.sin(ta - P.a), Math.cos(ta - P.a)), f = Math.min(1, dt * 2.4);
        P.a += da * f; P.pitch += (-Math.asin(Math.max(-1, Math.min(1, to.y))) - P.pitch) * f;
      }
    }
    st.fk = st.focus ? Math.min(1, st.fk + dt * 2.2) : Math.max(0, st.fk - dt * 2.6);
    if (st.fk > 0 && st.fp) {
      const e = st.fk * st.fk * (3 - 2 * st.fk);
      dir = V3.Lerp(dir.normalize(), st.fp.p.subtract(camera.position).normalize(), e);
      camera.fov = baseFov + (st.fp.fov - baseFov) * e;
    } else camera.fov = baseFov;
    // the lens: each place has its own focal length (world.js K.lens), eased over a second or two, so the picture
    // tightens in a doorway or a tunnel, opens when a room opens, and draws in on her
    { const approach = room === 0 && innerHeight > innerWidth ? 1 + .18 * Math.min(1, Math.max(0, (-P.z - 5) / 13)) : 1; const want = cut || glide ? 1 : approach * world.lensAt(P.x, P.y + EYE, P.z) * (world.fx.lens || 1); lensK += (want - lensK) * Math.min(1, dt * 0.9); if (!st.focus) camera.fov *= lensK; }
    // Preview the towers without turning the player or changing the walking heading.
    if (menuTab === "court" && sheet.classList.contains("on") && !glide && !cut) {
      const yaw = courtView * 1.16;
      dir = new V3(Math.sin(yaw), courtView ? .38 : .205, Math.cos(yaw));
    }
    camera.setTarget(camera.position.add(dir.normalize().scale(10)));
    // the warp (a room asks for it: world.fx.warp): the lens widens, so what you walk toward falls away from you and the
    // room draws out long, and the horizon leans slowly from side to side. It lets go at once when the room drops it.
    { const w = cut ? 0 : world.fx.warp; warpK += (w - warpK) * Math.min(1, dt * (w < warpK ? 14 : 1.5)); if (warpK < 0.002) warpK = 0;
      if (warpK) { camera.fov *= 1 + warpK * (0.36 + 0.07 * Math.sin(t * 0.83)); camera.rotation.z = calm ? 0 : warpK * (Math.sin(t * 0.41) * 0.1 + Math.sin(t * 1.9) * 0.018); } }

    // fog eases toward the room you're in
    const FX = world.fx, RF = ROOMS[room].redFog, rk = RF ? FX.red : 0;
    let F = rk > 0 ? ENV.fog.map((v, i) => (i < 3 ? v + (RF[i] - v) * rk : v)) : ENV.fog;
    // through the shutter from the reliquary into the hall the air changes over a few metres (z 41..55), not at
    // the room line: otherwise the hall is black from the doorway and turns pale in one step as you cross it
    if ((room === 2 || room === 3) && P.z > 37 && P.z < 46) {      // v40: by the hall door it is all hall air (was z 41..55: it fogged up only once you were in)
      const k0 = (P.z - 37) / 9, k = k0 * k0 * (3 - 2 * k0), A = ROOMS[2].fog, B = room === 3 ? F : ROOMS[3].fog;
      F = A.map((v, i) => v + (B[i] - v) * k);
    }
    const nightBoost = world.setNight && room === 3 ? 1.25 : 1, fk = Math.min(1, dt * 1.6);
    for (let i = 0; i < 4; i++) fog[i] += (F[i] - fog[i]) * fk;
    scene.fogColor.set(fog[0], fog[1], fog[2]); world.fx.snow = cfg.weather === "snow"; world.fx.her = cfg.her; fogK += ((ENV === ROOMS[0] ? 1.04 : 1) - fogK) * fk;      // v40: snow too (was fog only): thick outside, so the nave is blown out until you are in
    scene.fogDensity = fog[3] * nightBoost * fogK;
    scene.clearColor.set(fog[0], fog[1], fog[2], 1);
    const SK = skyOf(ENV), ps = PS1.sky;
    for (let i = 0; i < 10; i++) if (i !== 6 && i !== 7) sky[i] += (SK[i] - sky[i]) * fk;
    if (ENV.sky) { sky[6] = SK[6]; sky[7] = SK[7]; }             // the glow keeps its bearing while it fades
    ps.hor[0] = fog[0]; ps.hor[1] = fog[1]; ps.hor[2] = fog[2];
    ps.top[0] = sky[0]; ps.top[1] = sky[1]; ps.top[2] = sky[2]; ps.glow[0] = sky[3]; ps.glow[1] = sky[4]; ps.glow[2] = sky[5];
    ps.dir[0] = sky[6] || 0; ps.dir[1] = sky[7] || 1; ps.fall = sky[8]; ps.haze = sky[9];
    breathe(dt, ENV === ROOMS[0] && room === 0, dir);
    if (dust) {       // snow outside, a little pale dust everywhere else
      const out = ENV === ROOMS[0] && cfg.weather === "snow", c = dust.color1;       // OPTIONS > Outside: SNOW, or FOG (nothing falling, thicker air, bare wet ground)
      dust.gravity.y = out ? -1.6 : -0.08; dust.emitRate = (mobile ? 60 : 150) * (out ? 3 : 1); dust.minSize = out ? 0.05 : 0.03; dust.maxSize = out ? 0.13 : 0.08;
      if (out) c.set(0.94, 0.98, 0.98, 0.95); else c.set(0.6, 0.66, 0.78, 0.3);
    }

    if (st.glitch > 0) { st.glitch -= dt; PS1.colorBits = st.glitch > 0 ? 3 : cfg.bits; PS1.wobble = st.glitch > 0 ? 1 : 0; ps1.setRenderSize(engine.getRenderWidth(), engine.getRenderHeight()); }

    if (dbg.on) dbg.mark("world");
    world.update(dt, t, camera.position, room, camera);
    if (dbg.on) dbg.mark("world", 1);
    if (SOUND.on) {
      SOUND.setDepth(Math.min(1, -P.y / 56));
      SOUND.setMill(FX.mill);
    }
    if (FX.kick > 0) { st.glitch = Math.max(st.glitch, FX.kick); FX.kick = 0; }
    if (FX.shake > 0) { st.shake = Math.max(st.shake, FX.shake); FX.shake = 0; if (navigator.vibrate) navigator.vibrate([30, 20, 60]); }
    if (FX.hush > 0) { SOUND.hush(FX.hush); FX.hush = 0; }
    if (FX.shift) { P.z += FX.shift; eyeZ0 += FX.shift; FX.shift = 0; }      // the room has put you somewhere else (the hall's tape skips back)
    if (cut) cutStep(dt);
    signal(cut ? cut.noise : FX.noise, dt);
    if (panel) { panelAcc += dt; if (panelAcc > 0.04 || flash) { panelAcc = 0; drawPanel(t); } }

    if (sayT > 0) {
      sayT -= dt;
      if (sayN < sayText.length) { sayN = Math.min(sayText.length, sayN + dt * 30); frag.textContent = sayText.slice(0, Math.ceil(sayN)); }
      if (sayT <= 0) frag.classList.remove("on");
    }
    labAcc += dt;
    if (labAcc > 0.2) {
      labAcc = 0; const n = glide ? "" : ROOMS[room].label;
      if (lab.dataset.want !== n) { lab.dataset.want = n; lab.classList.add("swap"); setTimeout(() => { lab.textContent = lab.dataset.want; lab.classList.remove("swap"); }, 350); }
      if (dbg.on) dbg.mark("pick"); reticleCheck(); if (dbg.on) dbg.mark("pick", 1);
    }
    if (dbg.on) dbg.mark("render");
    scene.render();
    if (dbg.on) dbg.end();
  }

  window.__site = { P, st, scene, get world() { return world; }, get solved() { return solved; }, get room() { return room; }, get panel() { return panel; }, get glide() { return glide; }, enter, PS1, tapAt, react, openPanel, closePanel, placeAt, travel, keys, joy, get cut() { return cut; }, get pace() { return pace; }, closeSecret, cfg, setOpt, gait, get stepOff() { return stepOff; }, camera };
})();
