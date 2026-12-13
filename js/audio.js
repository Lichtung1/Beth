/* Sound: a generated drone for the space (no files needed), and a simple
   player for real tracks once their files are added in content.js. */
(function () {
  let ctx, master, filter, droneOn = false, built = false, sigG = null, sigHum = null, gone = false;
  // v41: phones dropped out under load. One shared noise buffer (no new buffers filled sample by sample per sound),
  // a cap on voices and on repeats of the same sound, a limiter on the effects bus, a bigger audio buffer and a
  // shorter reverb on phones.
  const PHONE = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 600;
  let millGain = null;
  let noiseBuf = null, bus = null, voices = 0;
  const lastAt = {}, MAXV = PHONE ? 9 : 16;
  const HEAVY = { drip: .38, low: 0.7, crash: 0.25, stone: 0.18, splash: 0.15, drain: 2, organ: 2, organFar: 2, surge: 0.3, power: 0.4, fall: 0.25, static: 0.08, thump: 0.2 };      // gone: faded out for good (the end), nothing more until the page reloads
  const player = new Audio();
  player.preload = "none";

  function impulse(c, seconds) {
    const len = c.sampleRate * seconds, buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    return buf;
  }

  function build() {
    if (built) return;

    const AC = window.AudioContext || window.webkitAudioContext;
    try { ctx = new AC({ latencyHint: PHONE ? "playback" : "interactive" }); } catch (e) { ctx = new AC(); }
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); { const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    bus = ctx.createDynamicsCompressor(); bus.threshold.value = -14; bus.knee.value = 10; bus.ratio.value = 8; bus.attack.value = 0.003; bus.release.value = 0.25; bus.connect(ctx.destination);
    master = ctx.createGain(); master.gain.value = 0;
    filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 380; filter.Q.value = 3;
    const verb = ctx.createConvolver(); verb.buffer = impulse(ctx, PHONE ? 2.5 : 5);
    const wet = ctx.createGain(); wet.gain.value = 0.7;
    const dry = ctx.createGain(); dry.gain.value = 0.5;
    filter.connect(dry); filter.connect(verb); verb.connect(wet);
    dry.connect(master); wet.connect(master); master.connect(ctx.destination);
    // Feed the existing 82 Hz drone and filtered tape noise into the same
    // master as the ambience. No extra sources or repeated motor starts.
    millGain = ctx.createGain(); millGain.gain.value = 0; millGain.connect(master);
    // a minor-ish cluster, slowly detuning against itself
    [[41.2, "sawtooth", 0.16], [41.5, "sawtooth", 0.15], [61.7, "triangle", 0.12], [82.4, "sine", 0.08], [98, "sine", 0.035]].forEach(([f, type, g]) => {
      const o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = type; o.frequency.value = f; gn.gain.value = g;
      const lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.03 + Math.random() * 0.07; lg.gain.value = g * 0.6;
      lfo.connect(lg); lg.connect(gn.gain); lfo.start();
      o.connect(gn); gn.connect(filter); o.start();
      if (f === 82.4) gn.connect(millGain);
    });
    // tape hiss
    const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), nd = nb.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const hiss = ctx.createBufferSource(); hiss.buffer = nb; hiss.loop = true;
    const hf = ctx.createBiquadFilter(); hf.type = "bandpass"; hf.frequency.value = 4200; hf.Q.value = 0.5;
    const hg = ctx.createGain(); hg.gain.value = 0.05;
    hiss.connect(hf); hf.connect(hg); hg.connect(master); hiss.start();
    const air = ctx.createBiquadFilter(); air.type = "bandpass";
    air.frequency.value = 235; air.Q.value = 1.6;
    hiss.connect(air); air.connect(millGain);
    // the signal: static and a mains hum, silent until a room asks for them (SOUND.setSignal)
    const sn = ctx.createBufferSource(); sn.buffer = nb; sn.loop = true; sn.playbackRate.value = 1.3;
    const sf = ctx.createBiquadFilter(); sf.type = "bandpass"; sf.frequency.value = 2600; sf.Q.value = 0.4;
    sigG = ctx.createGain(); sigG.gain.value = 0; sn.connect(sf); sf.connect(sigG); sigG.connect(ctx.destination); sn.start();
    const ho = ctx.createOscillator(); ho.type = "sawtooth"; ho.frequency.value = 50;
    const hl = ctx.createBiquadFilter(); hl.type = "lowpass"; hl.frequency.value = 240;
    sigHum = ctx.createGain(); sigHum.gain.value = 0; ho.connect(hl); hl.connect(sigHum); sigHum.connect(ctx.destination); ho.start();
    const sweep = ctx.createOscillator(), sg = ctx.createGain();
    sweep.frequency.value = 0.02; sg.gain.value = 160;
    sweep.connect(sg); sg.connect(filter.frequency); sweep.start();
    built = true;
  }

  window.SOUND = {
    get on() { return droneOn; },
    setDrone(on) {
      try {
        build();
        if (ctx.state === "suspended") ctx.resume().catch(e => {
          droneOn = false;
          console.warn("Audio resume failed", e);
          const button = document.getElementById("sound");
          if (button) button.textContent = "SOUND OFF";
        });
      } catch (e) {
        droneOn = false;
        if (ctx && !built) { ctx.close().catch(() => {}); ctx = null; }
        console.warn("Continuing without audio", e);
        return;
      }
      droneOn = on;
      const target = on && player.paused ? 0.22 : 0;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(target, ctx.currentTime, 0.8);
      if (!on && sigG) { sigG.gain.setTargetAtTime(0, ctx.currentTime, 0.05); sigHum.gain.setTargetAtTime(0, ctx.currentTime, 0.05); }
    },
    setMill(strength) {
      if (millGain && !gone) millGain.gain.setTargetAtTime(strength, ctx.currentTime, .24);
    },
    // static + hum, 0..1. Rises smoothly, cuts dead when it drops to 0.
    setSignal(k) {
      if (!ctx || !sigG || !droneOn || gone) return;
      const tc = k <= 0 ? 0.012 : 0.12;
      sigG.gain.setTargetAtTime(k * k * 0.1, ctx.currentTime, tc); sigHum.gain.setTargetAtTime(k * 0.045, ctx.currentTime, tc);
    },
    // everything stops for `secs`, then the drone comes back
    hush(secs) {
      if (!ctx || !droneOn || gone) return;
      const t = ctx.currentTime; master.gain.cancelScheduledValues(t); master.gain.setTargetAtTime(0, t, 0.03);
      if (player.paused) master.gain.setTargetAtTime(0.22, t + secs, 0.9);
    },
    // brighten the drone as you go deeper
    // darker the deeper you go
    setDepth(f) { if (filter) filter.frequency.setTargetAtTime(560 - f * 330, ctx.currentTime, 1.5); },
    blip() {
      if (!droneOn || !ctx) return;
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "square"; o.frequency.value = 1800 + Math.random() * 600;
      g.gain.value = 0.02; g.gain.setTargetAtTime(0, ctx.currentTime + 0.02, 0.02);
      o.connect(g); g.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.12);
    },
    // short synthesized sounds for touching things
    // v39: everything fades away over `secs` and stays gone (the fade to black at the end)
    fadeOut(secs) {
      gone = true; if (!ctx) return; const t = ctx.currentTime, tc = (secs || 1.5) / 3;
      [master, sigG, sigHum].forEach((g) => { if (g) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, tc); } });
      if (!player.paused) player.pause();
    },
    sfx(name, distance = 0) {
      if (!droneOn || gone) return;
      build(); const now = ctx.currentTime, gap = HEAVY[name] || 0.05;
      if (now - (lastAt[name] || -9) < gap || voices >= MAXV) return;          // v41: not the same sound on top of itself, and never too many at once
      lastAt[name] = now; voices++; setTimeout(() => voices--, 1500);
      const t0 = now, out = ctx.createGain(); out.connect(bus);
      const env = (g, a, d, peak) => { g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d); };
      const osc = (type, f, f2, a, d, peak) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + a + d); env(g, a, d, peak); o.connect(g); g.connect(out); o.start(t0); o.stop(t0 + a + d + 0.05); };
      const noise = (a, d, peak, type, freq, q) => { const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 0.7; const g = ctx.createGain(); env(g, a, d, peak); n.connect(f); f.connect(g); g.connect(out); n.start(t0, name === "drip" ? Math.random() * 1.8 : 0); n.stop(t0 + a + d + 0.1); };
      ({
        // Sparse building noises share the existing reverb and voice cap.
        settle: () => { noise(.018,.32,.035,"bandpass",920,2); noise(.09,2.1,.067,"lowpass",185); osc("sine",86,54,.025,1.6,.052); },
        winding: () => { osc("sine",100,99,.6,2.7,.041); osc("sine",201,198,.8,2.2,.017); noise(.45,1.8,.012,"bandpass",640,5); },
        strain: () => { osc("sine",72,39,.27,2.4,.085); noise(.17,1.8,.08,"bandpass",124,3); noise(.014,.36,.028,"bandpass",465,5); },
        step:   () => noise(0.01, 0.5, 0.08, "lowpass", 300),
        stone:  () => { osc("sine", 70, 40, 0.02, 1.2, 0.35); noise(0.05, 1.0, 0.12, "lowpass", 220); },
        creak:  () => { noise(0.04, 0.7, 0.05, "bandpass", 340, 7); osc("sawtooth", 88, 74, 0.06, 0.6, 0.012); noise(0.01, 0.12, 0.02, "bandpass", 1300, 3); },   // old wood taking a weight, far off
        relay:  () => { osc("square", 900 + Math.random() * 300, 0, 0.001, 0.02, 0.05); osc("sine", 96, 60, 0.002, 0.16, 0.2); noise(0.002, 0.07, 0.07, "bandpass", 1300, 2); osc("sine", 100, 0, 0.3, 1.4, 0.012); },   // a contactor closing somewhere overhead, and the hum it leaves
        crash:  () => { noise(0.004, 1.4, 0.3, "lowpass", 420); osc("sine", 48, 26, 0.004, 1.8, 0.5); noise(0.01, 0.5, 0.12, "bandpass", 1700, 0.8); setTimeout(() => { if (ctx) SOUND.sfx("stone"); }, 240); },   // something very heavy has come down
        splash: () => { noise(0.02, 1.3, 0.2, "lowpass", 900); noise(0.05, 0.8, 0.1, "bandpass", 2600, 0.7); osc("sine", 70, 38, 0.01, 0.9, 0.25); },
        snap:   () => { noise(0.001, 0.09, 0.25, "highpass", 2200); osc("sawtooth", 620, 90, 0.002, 0.35, 0.08); },   // a cable parting
        click:  () => { osc("square", 1400, 0, 0.001, 0.03, 0.05); osc("sine", 120, 0, 0.001, 0.08, 0.12); },
        drip: () => {
          // A small water strike in a concrete cistern. A diffuse tail carries
          // farther than the first splash. Reuse the effects noise buffer.
          const far = Math.min(1, Math.max(0, distance / 16));
          const k = .84 + Math.random() * .32;
          const direct = (1 - .84 * far) * (.78 + Math.random() * .22);
          noise(.004, .094, .087 * direct, "bandpass", (2450 - far * 1100)*k, 1.1);
          noise(.009, .22, .114 * direct, "bandpass", 740*k, 2.4);
          noise(.048, .87, .066 * (1-.63*far), "bandpass", 462*k, 4);
          noise(.115, 1.36, .059 * (1-.65*far), "lowpass", 282);
        },
        static: () => noise(0.005, 0.35, 0.12, "highpass", 1500),
        match:  () => { noise(0.01, 0.2, 0.15, "bandpass", 2500, 1.5); osc("sine", 300, 200, 0.05, 0.6, 0.03); },
        surge:  () => { osc("sawtooth", 50, 60, 0.05, 1.3, 0.12); noise(0.02, 1.2, 0.08, "bandpass", 120, 3); },
        thump:  () => { osc("sine", 55, 30, 0.01, 1.6, 0.5); noise(0.01, 0.4, 0.1, "lowpass", 150); },
        hum:    () => osc("sine", 110, 0, 0.05, 0.6, 0.06),
        organ:  () => { [[32.7, 0.5], [65.4, 0.2], [98.1, 0.06], [130.8, 0.05]].forEach(([f, p]) => { osc("sine", f, f * 0.995, 0.9, 6.5, p); osc("triangle", f * 1.004, 0, 1.2, 6, p * 0.35); }); noise(0.8, 5.5, 0.03, "bandpass", 240, 0.7); },   // the organ's one note: a low C, held
        organFar: () => { [[32.7, 0.14], [65.4, 0.05]].forEach(([f, p]) => osc("sine", f, f * 0.995, 1.5, 6, p)); noise(1, 5, 0.012, "lowpass", 160); },   // the same note, through the shut door
        mill: () => { noise(.65,5,.13,"bandpass",178,2); osc("sine",40,43,.85,5,.112); osc("sine",82,84,1.15,4,.034); },
        low:    () => { osc("sine", 41, 31, 0.5, 4.2, 0.5); osc("sine", 82, 62, 0.8, 3.6, 0.1); noise(0.6, 3, 0.05, "lowpass", 120); },
        clank:  () => { osc("square", 180, 90, 0.002, 0.5, 0.05); osc("sine", 62, 40, 0.01, 1.4, 0.3); noise(0.005, 0.6, 0.1, "bandpass", 700, 2); },
        drain:  () => { noise(0.8, 6.5, 0.12, "lowpass", 260); osc("sine", 48, 36, 1, 6, 0.12); for (let i = 0; i < 9; i++) setTimeout(() => SOUND.sfx("drip"), 400 + Math.random() * 6000); },
        wade:   () => { noise(0.01, 0.25, 0.05, "lowpass", 700 + Math.random() * 400); osc("sine", 300 + Math.random() * 200, 150, 0.01, 0.2, 0.015); },
        foot:   () => { const v = Math.random(); noise(0.003, 0.07 + v * 0.05, 0.028 + v * 0.014, "lowpass", 330 + Math.random() * 260); osc("sine", 62 + Math.random() * 30, 45, 0.002, 0.08, 0.03 + v * 0.015); if (v > 0.7) noise(0.002, 0.03, 0.012, "bandpass", 2200, 2); },   // concrete: a soft scuff, each one a little different, now and then a bit of grit
        snow:   () => { const f = 900 + Math.random() * 700; noise(0.012, 0.11, 0.05, "bandpass", f, 1.1); setTimeout(() => { if (ctx) { const o2 = SOUND._crunch; o2 && o2(f * 0.8); } }, 70 + Math.random() * 30); osc("sine", 58, 40, 0.004, 0.09, 0.02); },                              // snow: a creak, then the pack giving
        flap:   () => { noise(0.001, 0.035, 0.07, "bandpass", 1900 + Math.random() * 900, 2.5); osc("square", 240 + Math.random() * 60, 120, 0.001, 0.03, 0.02); },   // one leaf of the hymn board falling
        panelOpen:  () => { noise(0.004, 0.12, 0.06, "bandpass", 1800, 1.5); osc("square", 220, 140, 0.002, 0.06, 0.03); },
        panelClose: () => { noise(0.004, 0.1, 0.05, "bandpass", 1200, 1.5); osc("square", 160, 100, 0.002, 0.05, 0.03); },
        fall:   () => { noise(0.3, 1.6, 0.1, "bandpass", 500, 0.7); osc("sine", 90, 40, 0.2, 1.6, 0.08); },
        land:   () => { noise(0.002, 0.35, 0.22, "lowpass", 260); osc("sine", 55, 30, 0.002, 0.5, 0.35); setTimeout(() => SOUND.sfx("drip"), 500); },
        chain:  () => { for (let i = 0; i < 4; i++) setTimeout(() => osc("square", 2400 + Math.random() * 1200, 0, 0.001, 0.025, 0.02), i * 35); osc("sine", 180, 0, 0.002, 0.05, 0.05); },
        pour:   () => { noise(0.05, 1.1, 0.08, "bandpass", 900, 1.2); noise(0.2, 0.9, 0.05, "lowpass", 400); },
        snuff:  () => noise(0.005, 0.18, 0.08, "lowpass", 900),
        tune:   () => { noise(0.002, 0.12, 0.09, "bandpass", 2600, 1.2); osc("sine", 700 + Math.random() * 900, 0, 0.002, 0.08, 0.02); },
        power:  () => { osc("sawtooth", 50, 100, 0.3, 1.8, 0.1); osc("sine", 220, 0, 0.4, 2.2, 0.05); noise(0.01, 0.5, 0.08, "highpass", 3000); },
        wings:  () => { for (let i = 0; i < 6; i++) setTimeout(() => SOUND.sfx("_flap"), i * 70); },
        _flap:  () => noise(0.005, 0.08, 0.06, "bandpass", 900, 0.8),
      }[name] || (() => {}))();
    },
    // the second half of a step in snow
    _crunch(f) {
      if (!droneOn || !ctx) return;
      const t0 = ctx.currentTime, n = ctx.createBufferSource(), b = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate), c = b.getChannelData(0);
      for (let i = 0; i < c.length; i++) c[i] = (Math.random() * 2 - 1) * (Math.random() < 0.5 ? 1 : 0.2);
      n.buffer = b; const fl = ctx.createBiquadFilter(); fl.type = "bandpass"; fl.frequency.value = f; fl.Q.value = 0.9;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(0.04, t0 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16);
      n.connect(fl); fl.connect(g); g.connect(ctx.destination); n.start(t0);
    },
    player,
    play(src) {
      if (player.dataset.src !== src) { player.src = src; player.dataset.src = src; }
      player.play();
      if (master) master.gain.setTargetAtTime(0, ctx.currentTime, 0.4);
    },
    pause() {
      player.pause();
      if (droneOn && master) master.gain.setTargetAtTime(0.22, ctx.currentTime, 1.2);
    },
  };
})();
