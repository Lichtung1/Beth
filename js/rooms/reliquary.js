/* 03 RELIQUARY: the shrine under the church. A nave between two rows of piers under a coffered ceiling, one well
   of daylight over the crossing, and at the far end a stepped altar of dead screens round one big CRT. Every cable
   in the room runs to it: a trunk hanging out of the light well, feeds from boxes on the piers, a floor feed from the switchboard.
   Candles along the left aisle, the mains on the right wall, a stepped portal to the hall behind the shrine.
   CHECKPOINT, worked from the MAINS panel: five switches each add load; bring the needle exactly to the red mark,
   then pull the main lever. Too much trips it, too little and the screen dies. When it holds, every screen wakes
   and the shutter to the hall rises. Lit candles choose the channel; on SITE.channel it shows the mark. */
BETH_ROOM(2, function (K) {
  const { scene, S, R, V3, C3 } = K, mesh = BABYLON.MeshBuilder;
  const relC = K.mat("relC", { tex: K.panels(59, { bands: 4, streaks: 12 }), color: new C3(0.72, 0.8, 1), spec: new C3(0.1, 0.11, 0.14), pow: 26 });
  const relMass = K.mat("relMass", { tex: K.panels(61, { bands: 2, streaks: 5 }), color: new C3(0.4, 0.45, 0.58), spec: new C3(0.3, 0.33, 0.4), pow: 46 });   // piers, beams, the shrine: darker, smoother
  K.part("rel", relC); K.part("relMass", relMass); 
  K.propLight(2, { amb: [0.2, 0.24, 0.35], sun: { d: [0, -1, 0.15], c: [0.2, 0.23, 0.3] }, pts: [{ x: -8, y: -53, z: 33, c: [0.5, 0.33, 0.16], r: 6 }, { x: 0, y: -53.6, z: 35.6, c: [0.5, 0.36, 0.2], r: 5 }, { x: 0, y: -53.4, z: 37, c: [0.06, 0.3, 0.16], r: 7 }] });
  const F = -55.6, CEIL = -41;
  const slab = (...a) => K.slab("rel", ...a), mass = (...a) => K.slab("relMass", ...a);
  const GREEN = new C3(0.35, 1, 0.6);

  // ---------------- the shell ----------------
  slab(-9, 9, F - 1, F, 21, 44);
  slab(-10, -9, -58, -40, 21, 44); slab(9, 10, -58, -40, 21, 44);
  slab(-10, -1.6, CEIL, -40, 21, 44); slab(1.6, 10, CEIL, -40, 21, 44); slab(-1.6, 1.6, CEIL, -40, 21, 31.4); slab(-1.6, 1.6, CEIL, -40, 34.6, 44);
  slab(-10, -3, -58, -40, 44, 45); slab(3, 10, -58, -40, 44, 45); slab(-3, 3, -50, -40, 44, 45);
  slab(-3, 3, -51, -50.6, 21, 21.4);
  // Removed switchgear on either side of the surviving mains. Four anchor
  // holes and rust trails interrupt the pale rectangles sheltered from grime.
  function mountingScars(wall) {
    const p=wall.getVerticesData("position"), n=wall.getVerticesData("normal"), uv=[];
    for(let i=0;i<p.length;i+=3) {
      if(Math.abs(p[i]-9)<.01 && Math.abs(n[i])>.9)
        uv.push((p[i+2]-20)/25,(p[i+1]-F)/6.25);
      else uv.push(.01,.01);
    }
    wall.setVerticesData("uv2",uv);
    const c=TEX.canvas(512,128), g=c.getContext("2d");
    g.fillStyle="#fff"; g.fillRect(0,0,512,128);
    for (const [z,w,h] of [[30.3,25,39],[34.55,19,30]]) {
      const x=Math.round((z-20)*512/25-w/2), y=97-Math.floor(h/2);
      g.fillStyle="#999899"; g.fillRect(x-1,y-1,w+2,h+2);
      g.fillStyle="#e7e7e4"; g.fillRect(x,y,w,h);
      for(const dx of [3,w-4]) for(const dy of [3,h-4]){
        g.fillStyle="#975e45"; g.fillRect(x+dx,y+dy,1,4+(dx+dy)%9);
        g.fillStyle="#323035"; g.fillRect(x+dx-1,y+dy-1,3,3);
      }
    }
    relC.lightmapTexture=K.dyn(c,false);
    relC.lightmapTexture.coordinatesIndex=1;
    relC.useLightmapAsShadowmap=true;
  }
  // the light well over the crossing
  slab(-1.6, -1.5, -40, -20, 31.4, 34.6); slab(1.5, 1.6, -40, -20, 31.4, 34.6);
  slab(-1.6, 1.6, -40, -20, 31.3, 31.4); slab(-1.6, 1.6, -40, -20, 34.6, 34.7);
  const wellSky = mesh.CreatePlane("wellSky", { size: 3 }, scene);
  wellSky.position.set(0, -21, 33); wellSky.rotation.x = -Math.PI / 2; wellSky.material = K.glow("wellM", new C3(0.85, 0.88, 0.92));
  [0, Math.PI / 2].forEach((ry) => { const h = K.halo(new C3(0.16, 0.19, 0.26), 1); h.scaling.set(4.2, 15, 1); h.position.set(0, -48.3, 33); h.rotation.y = ry; });   // the shaft of light under it

  // the light well's daylight as a shaft down onto the crossing, dust in it
  K.motes([K.shaft({ name: "wellShaft", p: new V3(0, -40.2, 33), u: new V3(1.45, 0, 0), v: new V3(0, 0, 1.45), d: new V3(0.15, -15.2, 0.35), spread: 1.35, k: 0.18 })], 90);

  // ---------------- piers, lintels, coffers ----------------
  const PZ = [23.6, 27.6, 38.4, 42.4];                           // two piers close together, a wide bay at the crossing, two more
  const pierHoles = [];
  [-1, 1].forEach((sx) => {
    const X = (a, b) => (sx < 0 ? [-b, -a] : [a, b]);
    PZ.forEach((z) => { mass(...X(5.6, 6.5), F, -46, z - 0.45, z + 0.45); mass(...X(5.45, 6.65), F, F + 0.5, z - 0.6, z + 0.6); pierHoles.push({ x0: sx * 6.05 - 0.75, x1: sx * 6.05 + 0.75, z0: z - 0.75, z1: z + 0.75 }); });
    mass(...X(5.5, 6.6), -46, -45, 21, 44);                      // the lintel on the piers
    slab(...X(5.8, 6.3), -45, CEIL, 21, 21.6); slab(...X(5.8, 6.3), -45, CEIL, 43.4, 44);
    PZ.forEach((z) => slab(...X(5.8, 6.3), -45, CEIL, z - 0.25, z + 0.25));          // posts from lintel to ceiling
    mass(...X(2.0, 2.6), -42.3, CEIL, 21, 44);                   // long beams either side of the well
    mass(...X(3.0, 3.6), F, -49.4, 43.3, 44); mass(...X(3.6, 4.2), F, -48.8, 43.6, 44);   // the portal to the hall, stepped back twice
  });
  PZ.concat([31, 35]).forEach((z) => mass(-9, 9, -42.3, CEIL, z - 0.3, z + 0.3));     // cross beams: the ceiling reads as coffers
  mass(-3.6, 3.6, -50, -49.4, 43.3, 44); mass(-4.2, 4.2, -49.4, -48.8, 43.6, 44);

  // ---------------- the shrine: a stepped altar, one big CRT, dead screens round it ----------------
  mass(-3.0, 3.0, F, F + 0.35, 36.3, 39.9); mass(-2.3, 2.3, F + 0.35, F + 0.7, 36.7, 39.6); mass(-1.1, 1.1, F + 0.7, F + 1.1, 37, 39.2);
  const crtPos = new V3(0, F + 1.1 + 0.47 * 1.3, 38.1);
  const crtC = TEX.canvas(128, 96), crtT = new BABYLON.DynamicTexture("crtT", crtC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  const crtM = K.glow("crtM", C3.Black()); crtM.emissiveTexture = crtT; crtM.backFaceCulling = false;
  const miniC = TEX.canvas(32, 24), miniT = new BABYLON.DynamicTexture("miniT", miniC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  const miniM = K.glow("miniM", C3.Black()); miniM.emissiveTexture = miniT; miniM.backFaceCulling = false;
  const receiver = K.receiver || K.mat("receiver enamel", {color:new C3(.31,.34,.4),spec:new C3(.21,.24,.27)});
  const hasKit = K.kit && K.kit.crt && K.kit.crt.crt_body && K.kit.crt.crt_glass, bodies = [];
  if (hasKit) [crtT, miniT].forEach((t) => { t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; t.vScale = -1; });
  function mkCRT(pos, sc, ry, glassM, tap) {
    let body, glass;
    if (hasKit) {
      body = K.kit.crt.crt_body.clone("crtBody"); glass = K.kit.crt.crt_glass.clone("crtGlass");
      [body, glass].forEach((m) => { m.setEnabled(true); m.rotationQuaternion = null; m.position.copyFrom(pos); m.scaling.setAll(sc); m.rotation.y = ry; });
    } else {
      body = K.box(null, 1.23 * sc, 0.94 * sc, 1.0 * sc, pos.x, pos.y, pos.z, ry);
      glass = mesh.CreatePlane("crtGlass", { width: 1.0 * sc, height: 0.73 * sc }, scene); glass.parent = body; glass.position.set(0, 0, -0.51 * sc);
    }
    body.material = receiver; glass.material = glassM; bodies.push(body);
    if (tap) { const live = { live: () => power }; K.tap(body, "crt", live); K.tap(glass, "crt", live); }
    else body.isPickable = glass.isPickable = false;
    return body;
  }
  const crtBody = mkCRT(crtPos, 1.3, 0, crtM, true);
  [-1, 1].forEach((sx) => {
    mkCRT(new V3(sx * 1.72, F + 0.7 + 0.47 * 0.8, 37.56), 0.8, sx * 0.085, miniM);
    mkCRT(new V3(sx * 1.72, F + 1.50 + 0.47 * 0.5, 37.48), 0.5, sx * -0.10, miniM);
    mkCRT(new V3(sx * 2.71, F + 0.35 + 0.47 * 0.5, 36.96), 0.5, sx * 0.12, miniM);
  });
  for(const s of [-1,1]){
    mkCRT(new V3(s*1.71,F+2.69+.47*.65,37.59),.65,s*.16,miniM);
    mkCRT(new V3(s*2.71,F+.805+.47*.43,36.99),.43,-s*.13,miniM);
  }
  const crtH = K.halo(new C3(0.07, 0.3, 0.16), 1, true); crtH.scaling.set(7, 5, 1); crtH.position.set(0, crtPos.y, 37.2); crtH.visibility = 0;



  // ---------------- candles on a ledge along the left aisle ----------------
  slab(-9, -7.9, -54.2, -53.9, 24, 42);
  const candles = [], flameM = K.glow("flame", new C3(1, 0.78, 0.42));
  for (let i = 0; i < 9; i++) {
    const z = 25 + i * 2, h = 0.25 + R() * 0.3;
    const c = mesh.CreateCylinder("candle", { height: h, diameter: 0.16, tessellation: 8 }, scene);
    c.position.set(-8.4, -53.9 + h / 2, z); c.material = K.stone; K.tap(c, "candle", { i });
    if (K.hasProp("candle")) { c.visibility = 0; K.prop(2, "candle", -8.4, -53.9, z, { s: h / 0.29, ry: i * 1.7 }); }      // the candle you see is the model; the cylinder is only what you touch
    const f = mesh.CreatePlane("fl", { width: 0.1, height: 0.2 }, scene);
    f.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y; f.position.set(-8.4, -53.9 + h + 0.1, z); f.material = flameM; f.setEnabled(false);
    candles.push({ c, f, lit: false, z0: z, catchIn: null });
  }
  const litCount = () => candles.filter((c) => c.lit).length;
  // THE OFFERINGS. Round the foot of the shrine, what people brought her: candles burnt down on every step, boards
  // leaned against the risers like icons, drives stacked, cards, phones laid in a row, a deck with its tape in.
  // The candles here are not yours to light: they catch with the rest when the power holds (three clusters, one
  // after another), and they stay.
  const VR = TEX.rng(733), votive = [[], [], []];
  const vc = (x, y, z, sc, g) => { K.prop(2, "candle", x, y, z, { s: sc, ry: VR() * 6 }); votive[g].push([x, y + 0.285 * sc, z, 0.8 + VR() * 0.5]); };
  for (let x = 0.85; x < 2.9; x += 0.3 + VR() * 0.16) [-1, 1].forEach((sx) => { if (VR() < 0.86) vc(sx * x, F + 0.35, 36.4 + VR() * 0.22, 0.5 + VR() * 0.8, sx < 0 ? 0 : 1); });
  for (let x = 0.75; x < 1.35; x += 0.26) [-1, 1].forEach((sx) => vc(sx * x, F + 0.7, 36.8 + VR() * 0.12, 0.45 + VR() * 0.6, 2));
  [[-3.35, 36.15], [-3.6, 36.5], [-3.3, 36.75], [3.4, 36.2], [3.65, 36.6], [-0.5, 35.95], [0.42, 35.9], [0.1, 35.75], [-0.12, 36.05]].forEach(([x, z], i) => vc(x, F, z, 0.6 + VR() * 0.9, i < 3 ? 0 : i < 5 ? 1 : 2));
  // RAM, everywhere: stood in rows along the steps like tapers, leaned on the risers, spilled across the floor
  for (let k = 0; k < 7; k++) K.prop(2, "ram", -0.9 + k * 0.09, F + 0.35, 36.45, { rx: 1.57, ry: 1.3 + VR() * 0.5 });
  [-1, 1].forEach((sx) => { for (let k = 0; k < 9; k++) K.prop(2, "ram", sx * (1.25 + k * 0.17), F + 0.35, 36.62 + VR() * 0.05, { rx: 1.57, ry: 1.45 + VR() * 0.25 }); for (let k = 0; k < 5; k++) K.prop(2, "ram", sx * (0.5 + k * 0.13), F + 0.7, 36.98, { rx: 1.57, ry: 1.5 + VR() * 0.2 }); });
  for (let k = 0; k < 26; k++) { const a = VR() * 6.3; K.prop(2, "ram", (VR() - 0.5) * 7.4, F + 0.004, 34.2 + VR() * 2.0, { ry: a, }); }
  for (let k = 0; k < 8; k++) K.prop(2, "ram", -8.42 + VR() * 0.3, -53.9, 24.6 + k * 2.2 + VR() * 0.6, { ry: VR() * 6.3, });
  const vFlames = votive.map((pts) => { const m = K.flames(pts, 0.095); m.setEnabled(false); return m; });
  const vHalo = [[-2.2, 36.5], [2.2, 36.5], [0, 36.4]].map(([x, z]) => { const h = K.halo(new C3(0.3, 0.19, 0.08), 1, true); h.scaling.set(3.4, 1.8, 1); h.position.set(x, F + 0.9, z - 0.2); h.visibility = 0; return h; });
  let vT = -1, wellFlick = 0;
  K.lens({ when: (x, y, z) => y < -50 && z > 21 && z < 30, f: 1.06 });                              // a little wide as you come in under the coffers
  K.lens({ when: (x, y, z) => y < -50 && z >= 30 && z < 36.2 && Math.abs(x) < 4, f: 0.86 });        // long on the shrine: it stacks up in front of you
  // THE CANDLES LIGHT THEMSELVES. They are dark when you come in (you can still light or pinch out any of them by
  // hand). When the power holds, the unlit ones catch one at a time, a second or so apart, each with a thread of
  // smoke; then the shutter rising lets the hall's air in: the flames lie over and gutter, and the ones nearest the
  // shutter blow out, leaving SITE.channel alight (so the big screen comes to rest on the mark).
  let candleL = null, draught = 0, blown = false, riseT = -1;
  function setLit(c, on) { c.lit = on; c.f.setEnabled(on); if (candleL) candleL.intensity = 0.25 * litCount(); }
  const puffQ = [];
  const puff = (c, n) => puffQ.push({ p: c.f.position, n });
  const smoke = new BABYLON.ParticleSystem("smoke", 90, scene);
  { const st = new BABYLON.DynamicTexture("smokeT", TEX.halo(false, 1.4), scene, false); st.hasAlpha = true; st.update(); smoke.particleTexture = st; }
  smoke.emitter = new V3(0, 0, 0);
  smoke.startPositionFunction = (wm, pos) => {
    let src = null;
    if (puffQ.length) { src = puffQ[0].p; if (--puffQ[0].n <= 0) puffQ.shift(); }
    else { const lit = candles.filter((c) => c.lit); if (lit.length) src = lit[(Math.random() * lit.length) | 0].f.position; }
    if (src) pos.set(src.x + (Math.random() - 0.5) * 0.03, src.y + 0.1, src.z + (Math.random() - 0.5) * 0.03); else pos.set(0, -999, 0);
  };
  smoke.color1 = new BABYLON.Color4(0.62, 0.68, 0.8, 0.3); smoke.color2 = new BABYLON.Color4(0.5, 0.56, 0.68, 0.2); smoke.colorDead = new BABYLON.Color4(0.4, 0.45, 0.55, 0);
  smoke.minSize = 0.05; smoke.maxSize = 0.09; smoke.addSizeGradient(0, 0.6); smoke.addSizeGradient(1, 4.5);
  smoke.minLifeTime = 1.6; smoke.maxLifeTime = 3.0; smoke.emitRate = 0; smoke.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD;
  smoke.direction1 = new V3(-0.06, 1, -0.06); smoke.direction2 = new V3(0.06, 1, 0.06); smoke.minEmitPower = 0.18; smoke.maxEmitPower = 0.36; smoke.gravity = new V3(0, 0.04, 0); smoke.updateSpeed = 0.016; smoke.start();
  function candleStep(dt, t, here) {
    // one by one they catch
    candles.forEach((c) => { if (c.catchIn == null) return; c.catchIn -= dt; if (c.catchIn > 0) return; c.catchIn = null; if (!c.lit) { setLit(c, true); puff(c, 3); if (here) K.sfx("match"); if (power) drawCRT(t); } });
    // the draught while the shutter rises, dying away after
    if (riseT >= 0) {
      riseT += dt; draught = riseT < 5.2 ? Math.min(1, Math.max(0, (riseT - 1.3) / 1.2)) : Math.max(0, 1 - (riseT - 5.2) / 3);
      // The mains panel closes at 1.4 s. Cue the route once the view clears.
      if (riseT >= 1.65 && !passage.isEnabled()) {
        passage.setEnabled(true);
        if (here) {
          K.sfx("click");
          if (S.lines?.power) K.say(S.lines.power);
        }
      }
      thresholdAir();
      if (!blown && riseT > 3.4) {                                                      // the nearest to the shutter go out
        blown = true; const keep = Math.max(0, Math.min(candles.length, S.channel == null ? candles.length - 2 : S.channel));
        let out = litCount() - keep;
        for (let i = candles.length - 1; i >= 0 && out > 0; i--) if (candles[i].lit) { const c = candles[i]; out--; setTimeout(() => { if (!c.lit) return; setLit(c, false); puff(c, 12); K.sfx("snuff"); if (power) drawCRT(performance.now() / 1000); }, (candles.length - 1 - i) * 420); }
      }
      if (riseT > 8.5) { riseT = -1; draught = 0; }
    }
    candles.forEach((c) => {
      if (!c.lit) return;
      const g = draught * (0.6 + 0.4 * Math.sin(t * 13 + c.z0));                         // lying over toward the nave, and shaking
      c.f.scaling.y = (0.8 + Math.random() * 0.4) * (1 - g * 0.45); c.f.scaling.x = 1 + g * (0.5 + Math.random() * 0.8); c.f.position.z = c.z0 - g * 0.05;
    });
    const burst = puffQ.reduce((n, q) => n + q.n, 0);
    smoke.manualEmitCount = burst > 0 ? Math.min(burst, 30) : -1; smoke.emitRate = here ? litCount() * 1.1 : 0; smoke.gravity.z = -0.5 * draught;
    if (candleL && draught > 0) candleL.intensity = 0.25 * litCount() * (1 - draught * (0.3 + Math.random() * 0.3));
  }

  // ---------------- the mains: switch panel, gauge, breaker with the main lever ----------------
  const LOADS = [5, 8, 3, 9, 6], TARGET = 17, GMAX = 30;        // 17 = 8 + 9, or 5 + 3 + 9, or 8 + 3 + 6: never just the first two
  // ONE object: a steel cabinet on the right wall whose face IS the panel drawing (mains.draw, below), the same
  // trick as the chapel terminal. The five caps and breaker project from the painted slots.
  const MZ = 32.4, MW = 0.92, MY = F + 1.48;
  // The chamfered pan carries the vents and fasteners. Run one uninterrupted
  // enamel face across the housing, keeping the controls at their original pitch.
  const unit = MW / 176, lip = 6;
  const faceC = TEX.canvas(176 + 2*lip, 272 + 2*lip);
  const width = faceC.width * unit, height = faceC.height * unit;
  const mBox = (...args) => K.tap(K.box(null, ...args), "mains");
  // Fold the four edges into the foundry pan, just inside its vent strips.
  // The return overlaps the pan by 2 mm to close the seam at grazing angles.
  const panX = 8.827, faceX = panX - .037;
  function rim(x, flare) {
    const w = width/2 + flare, h = height/2 + flare;
    return [new V3(x,-h,-w), new V3(x,h,-w), new V3(x,h,w), new V3(x,-h,w)];
  }
  const housing = mesh.CreateRibbon("mainsEnamel", {
    pathArray: [rim(faceX, 0), rim(panX + .002, .026)],
    closePath: true, sideOrientation: BABYLON.Mesh.DOUBLESIDE
  }, scene);
  housing.position.set(0, MY, MZ);
  housing.material = K.glow("mainsEnamel", new C3(.115,.14,.18));
  K.tap(housing, "mains");
  const faceT = K.dyn(faceC), faceM = K.glow("mainsFace", C3.Black());
  faceM.emissiveTexture = faceT;
  const mFace = mesh.CreatePlane("mainsFace", { width, height }, scene);
  mFace.position.set(faceX, MY, MZ); mFace.rotation.y = Math.PI / 2;
  mFace.material = faceM; K.tap(mFace, "mains");
  // THE BREAKER: one handle, the same in the room and in the close-up. It hinges on the face, in the MAIN well at
  // the bottom of the panel: two silver rods out of the face and a grip across their ends. Up = open; pulled, it
  // swings down through the front of the cabinet. If the power holds it stays down; if not it springs back up.
  // In the room it is real geometry (leverPivot); in the close-up mains.draw draws the same thing seen from the
  // front, from the same angle levA. The face drawn on the wall leaves it out (drawFace), so there is only one.
  const swRect = (i) => ({ x: 15 + i * 30, y: 112, w: 26, h: 66 });
  const LEV = { hy:226, len:36*unit, rod:29*unit, up:.7, down:-.87 };
  const rowY = row => MY + (136-row)*unit;
  const capRow = (i,on) => swRect(i).y + (on ? 11 : 32);

  // One tiny sheet for the close-up and the outward faces of the moving parts.
  const trim = TEX.canvas(128,32), ink = trim.getContext("2d");
  ink.fillStyle = "#1b222d"; ink.fillRect(0,0,128,32);
  for (const x of [2,26]) {
    PANEL.key(ink,x,16,20,13,false);
    ink.fillStyle = x === 2 ? "#77849a" : "#dfe8f6"; ink.fillRect(x+5,21,10,2);
  }
  ink.fillStyle = "#8d99ad"; ink.fillRect(0,0,80,10);
  ink.fillStyle = "#dfe8f6"; ink.fillRect(0,0,80,1);
  ink.fillStyle = "#4a5568"; ink.fillRect(0,8,80,2);
  for (let x=9; x<73; x+=12) {
    ink.fillStyle = "#465164"; ink.fillRect(x,2,2,6);
    ink.fillStyle = "#acb8cb"; ink.fillRect(x+2,2,1,6);
  }
  ink.fillStyle = "#2a3341"; ink.fillRect(50,16,76,9);
  ink.fillStyle = "#465164"; ink.fillRect(50,16,76,1);
  ink.fillStyle = "#aeb9ca"; ink.fillRect(84,0,5,5);
  ink.fillStyle = "#dfe8f6"; ink.fillRect(84,0,1,5);
  const controlM = K.glow("controlTrim", C3.Black());
  controlM.emissiveTexture = K.dyn(trim);
  function control(part, left, top, w, h, rod = false, texW = w, texH = h) {
    const p = part.getVerticesData("position"), n = part.getVerticesData("normal"), uv = [];
    for (let j=0; j<p.length; j+=3) {
      const u = .5-p[j+2]/(w*unit), v = .5-p[j+1]/(h*unit);
      if (rod || n[j] < -.9) uv.push((left+.5+u*(texW-1))/128,1-(top+.5+v*(texH-1))/32);
      else uv.push(.9,.5);
    }
    part.setVerticesData("uv",uv);
    part.material = controlM;
  }
  let levA = LEV.up;
  const leverPivot = new BABYLON.TransformNode("leverP", scene);
  leverPivot.position.set(faceX - .038, rowY(LEV.hy), MZ);
  control(mBox(.064, 9*unit, 76*unit, faceX - .028, leverPivot.position.y, MZ),50,16,76,9);
  for (const sg of [-1,1]) {
    const rod = mBox(LEV.len,5*unit,5*unit,-LEV.len/2,0,sg*LEV.rod);
    rod.parent = leverPivot;
    control(rod,84,0,5,5,true);
  }
  const grip = mBox(10*unit,10*unit,80*unit,-LEV.len,0,0);
  grip.parent = leverPivot;
  control(grip,0,0,80,10);
  const setLev = a => { levA = a; leverPivot.rotation.z = -a; grip.rotation.z = a; };
  setLev(LEV.up);
  const switches = LOADS.map((v,i) => {
    const cap = mBox(.055,13*unit,20*unit,faceX - .026,MY,MZ+(88-swRect(i).x-13)*unit);
    cap.name = "mainsSwitch"+(i+1);
    return { v, i, cap, on:false, row:capRow(i,false) };
  });
  // Raised steel guides flank each switch. The meter lip and guides share one draw.
  const trimParts = [];
  function rail(x, y, w, h, depth) {
    const part = mesh.CreateBox("rail", {width: depth, height: h*unit, depth: w*unit}, scene);
    part.position.set(faceX-depth/2, rowY(y+h/2), MZ+(88-x-w/2)*unit);
    // Map only the brushed hinge strip, irrespective of the rail length.
    control(part, 50, 16, w, h, false, 76, 9);
    trimParts.push(part);
  }
  for (const sw of switches) {
    const { x, y } = swRect(sw.i);
    for (const dx of [1, 23]) rail(x+dx, y+9, 2, 40, .012);
  }
  for (const x of [10, 164]) rail(x, 23, 2, 82, .028);
  for (const y of [23, 103]) rail(12, y, 152, 2, .028);
  const guides = BABYLON.Mesh.MergeMeshes(trimParts, true, true);
  guides.name = "mainsGuides";
  K.tap(guides, "mains");

  // The pivot points along +Z at zero load, then swings up towards the target.
  const meterPivot = new BABYLON.TransformNode("meterPivot", scene);
  meterPivot.position.set(faceX-.013, rowY(94), MZ);
  const hand = K.tap(mesh.CreateBox("meterNeedle", {width:.008, height:2.4*unit, depth:60*unit}, scene), "mains");
  hand.position.z = 23.6*unit;
  hand.parent = meterPivot;
  hand.material = K.glow("needleIvory", new C3(.93,.95,.98));
  const hub = K.tap(mesh.CreateBox("meterHub", {width:.025, height:6.4*unit, depth:6.4*unit}, scene), "mains");
  hub.position.set(faceX-.012, rowY(94), MZ);
  hub.material = K.glow("needleHub", new C3(.56,.62,.71));
  let faceDirty = true;
  // Crop off the close-up bezel and bake the shadow under the upper vent once.
  const enamel = TEX.canvas(faceC.width, faceC.height);
  const coat = enamel.getContext("2d");
  coat.translate(-16, -16);
  PANEL.plate(coat, enamel.width + 32, enamel.height + 32);
  coat.resetTransform();
  const shade = coat.createLinearGradient(0, 0, 0, enamel.height);
  shade.addColorStop(0, "rgba(0,0,0,.55)");
  shade.addColorStop(.045, "rgba(103,113,124,.38)");
  shade.addColorStop(1, "rgba(55,64,76,.32)");
  coat.fillStyle = shade;
  coat.fillRect(0, 0, enamel.width, enamel.height);
  const faceInk = faceC.getContext("2d");
  faceInk.translate(lip, lip);
  function drawFace() {
    mains.draw(faceInk, 0, true);
    faceT.update(); faceDirty = false;
  }
  let needle = 0;
  const needleAngle = () => Math.min(GMAX + .8, needle) * Math.PI / GMAX;
  function drawDial(g, cx, cy, R0, s, onWall) {       // the gauge, at any size (s = pixel scale): silver ticks, one red mark, a pale needle
    const ang = (v) => Math.PI + (v / GMAX) * Math.PI, big = s >= 1.5;
    g.strokeStyle = "#222b39"; g.lineWidth = s; g.beginPath(); g.arc(cx, cy, R0 + 2 * s, Math.PI, Math.PI * 2); g.stroke();
    for (let v = 0; v <= GMAX; v++) {
      const hit = v === TARGET, ten = v % 10 === 0, five = v % 5 === 0;
      if (!big && !five && !hit) continue;
      const a = ang(v), l = (hit ? 10 : ten ? 8 : five ? 5 : 3) * s;
      g.strokeStyle = hit ? "#ff3a22" : ten ? "#dfe8f6" : five ? "#aeb9ca" : "#55627a"; g.lineWidth = (hit ? 2 : 1) * s;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * R0, cy + Math.sin(a) * R0); g.lineTo(cx + Math.cos(a) * (R0 - l), cy + Math.sin(a) * (R0 - l)); g.stroke();
    }
    if (big) { const a = ang(TARGET); g.fillStyle = "#ff3a22"; g.fillRect(Math.round(cx + Math.cos(a) * (R0 + 5 * s)) - 2, Math.round(cy + Math.sin(a) * (R0 + 5 * s)) - 2, 4, 4); }
    if (onWall) return;
    const a = Math.PI + needleAngle();
    g.strokeStyle = "#eef3fa"; g.lineWidth = 1.5 * s; g.beginPath(); g.moveTo(cx - Math.cos(a) * 4 * s, cy - Math.sin(a) * 4 * s); g.lineTo(cx + Math.cos(a) * (R0 - 3 * s), cy + Math.sin(a) * (R0 - 3 * s)); g.stroke();
    g.fillStyle = "#aeb9ca"; g.fillRect(cx - 2 * s, cy - 2 * s, 4 * s, 4 * s); g.fillStyle = "#04060a"; g.fillRect(cx - s / 2, cy - s / 2, s, s);
  }
  const load = () => switches.reduce((a, s) => a + (s.on ? s.v : 0), 0);
  function setSwitch(sw, on) {
    sw.on = on;
    sw.cap.position.y = rowY(sw.row + 6.5);
    control(sw.cap,on ? 26 : 2,16,20,13);
    faceDirty = true;
  }
  switches.forEach(sw => setSwitch(sw,false));
  const shutterY0 = -54, shutterY1 = -45.6;
  const shutter = K.box(null, 6, 8, 0.6, 0, shutterY0, 45, 0, 4); shutter.material = relMass;

  // The shutter is hidden by the shrine from the front. Spill light along
  // both clear aisles and leave the reveals lit after the draught dies.
  const passage = new BABYLON.TransformNode("Hall approach", scene);
  passage.setEnabled(false);
  const silver = K.glow("threshold lamps", new C3(.74,.83,.94));
  // Close the illuminated frame across the lintel, clear of the moving shutter.
  const lintel = K.box(null, 6.38, .14, .09, 0, F+5.495, 43.24);
  lintel.material = silver;
  lintel.isPickable = false;
  lintel.parent = passage;
  const headerWash = K.halo(new C3(.32,.39,.5), 1);
  headerWash.parent = passage;
  headerWash.position.set(0, F+5.495, 43.17);
  headerWash.scaling.set(8, 2.3, 1);
  K.hallOpen = () => power;
  const mist = [], still = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  for (const side of [-1,1]) {
    const lamp = K.box(null, .14, 5.25, .09, side*3.12, F+2.8, 43.24);
    lamp.material = silver;
    lamp.isPickable = false;
    lamp.parent = passage;
    const wash = K.halo(new C3(.32,.39,.5), 1);
    wash.parent = passage;
    wash.position.set(side*3.12, F+2.8, 43.17);
    wash.scaling.set(2.3, 7, 1);
    for (const [x,z,width,length,angle] of [[2.65,42,3.6,6,-.6],[4.25,38,2.8,9,0]]) {
      const pool = K.halo(new C3(.21,.26,.34), 1);
      pool.parent = passage;
      pool.position.set(side*x, F+.024, z);
      pool.rotation.set(Math.PI/2, side*angle, 0);
      pool.scaling.set(width,length,1);
    }
    if (!still) for (let i=0; i<3; i++) {
      const veil = K.halo(new C3(.25,.3,.38), 1, true);
      veil.parent = passage;
      veil.scaling.set(3.6+i*.4, .65+i*.22, 1);
      veil.setEnabled(false);
      mist.push({veil,side,i});
    }
  }
  function thresholdAir() {
    for (const {veil,side,i} of mist) {
      const k = (riseT - 1.9 - i*.52) / 5.4;
      const visible = k > 0 && k < 1;
      veil.setEnabled(visible);
      if (!visible) continue;
      const x = 1.65 + 2.55*K.ease(Math.min(1,k*3.6)) + .22*Math.sin(7*k+i);
      veil.position.set(side*x, F+.18+i*.055, 43.6-10*k);
      veil.visibility = .84*Math.sin(Math.PI*k);
    }
  }

  let power = false;
  const floor = K.W(-7.6, 7.8, 21.2, 43.7, F);
  K.hole(floor, { x0: -3.2, x1: 3.2, z0: 36.1, z1: 40.1 });
  pierHoles.forEach((h) => K.hole(floor, h));
  [-1, 1].forEach((sx) => K.hole(floor, { x0: sx < 0 ? -4.4 : 2.9, x1: sx < 0 ? -2.9 : 4.4, z0: 43.1, z1: 44 }));
  K.W(-2.4, 2.4, 43.7, 47.5, F, -56.3, "z", () => power);
  // THE THRESHOLD: four broad steps down through the doorway into the hall's water, on the walk slope above, so
  // there is floor under you between the two rooms (there was a pit). Solid down to the hall floor.
  const treads = [0, 1, 2, 3].map((i) => {
    const z0 = 43.7 + i * 0.95, top = F - 0.7 * (i + 0.6) / 4 + 0.04;
    const m = K.box(null, 6.2, top - (-57.3), 0.95, 0, (top - 57.3) / 2, z0 + 0.475); m.material = relMass; m.isPickable = false; return m;
  });
  K.gate({ x0: -3, x1: 3, z0: 43, z1: 46, y0: -57, y1: -54, line: () => S.locked && S.locked[2], open: () => power });
  K.look({ x: 0, y: crtPos.y, z: 38, r: 15, when: (x, y, z) => y < -50 && z > 21 && z < 36 });
  K.look({ x: faceX, y: MY, z: MZ, r: 5, when: (x, y, z) => y < -50 && z > 21 });

  // ---------------- the CRT: dead until the power holds; then the candles choose the channel ----------------
  const chanByCount = ["static", "name", "line", "figure", "bars", "wave", "static", "figure", "line", "bars"];
  chanByCount[Math.max(0, Math.min(9, S.channel | 0))] = "freq";
  let crtFlash = 0, crtAcc = 0;
  function drawMini(t) {            // the small screens: dead glass, or green snow and a slow bar once the power holds
    const g = miniC.getContext("2d");
    g.fillStyle = "#070a0f"; g.fillRect(0, 0, 32, 24);
    if (power || crtFlash > 0) {
      for (let k = 0; k < 150; k++) { g.fillStyle = `rgba(90,255,160,${0.15 + Math.random() * 0.5})`; g.fillRect((Math.random() * 32) | 0, (Math.random() * 24) | 0, 1 + ((Math.random() * 3) | 0), 1); }
      g.fillStyle = "rgba(140,255,190,0.35)"; g.fillRect(0, ((t * 9) % 30) - 3, 32, 3);
    } else {                         // unpowered they still carry the nave camera, the one the big screen in the descent shows: she watches the church
      const cx = 16 + (Math.random() < 0.06 ? 1 : 0), br = 0.75 + Math.sin(t * 7) * 0.04 + (Math.random() < 0.05 ? -0.2 : 0);
      g.fillStyle = "rgba(150,172,215,0.08)"; g.beginPath(); g.moveTo(cx - 1, 15); g.lineTo(cx + 1, 15); g.lineTo(cx + 6, 24); g.lineTo(cx - 6, 24); g.fill();
      g.fillStyle = "#141926"; for (let r = 0; r < 3; r++) { g.fillRect(cx - 4 - r * 2 - 5 - r, 17 + r * 2, 5 + r, 1); g.fillRect(cx + 4 + r * 2, 17 + r * 2, 5 + r, 1); }
      g.fillStyle = `rgba(215,226,250,${br})`; g.fillRect(cx - 1, 2, 2, 13); g.fillRect(cx - 4, 10, 8, 1);
      for (let k = 0; k < 26; k++) { g.fillStyle = Math.random() < 0.3 ? "#56607a" : "#232a3a"; g.fillRect((Math.random() * 32) | 0, (Math.random() * 24) | 0, 1, 1); }
      if ((t * 1.2 | 0) % 2) { g.fillStyle = "#aab6d0"; g.fillRect(28, 2, 2, 2); }
    }
    miniT.update();
  }
  function drawCRT(t) {
    const g = crtC.getContext("2d"), w = 128, h = 96;
    drawMini(t);
    if (!power && crtFlash <= 0) {
      g.fillStyle = "#101a26"; g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(150,170,195,0.18)"; g.beginPath(); g.moveTo(75,4); g.lineTo(106,4); g.lineTo(68,14); g.lineTo(55,14); g.fill();
      crtT.update(); return;
    }
    const n = litCount(), kind = crtFlash > 0 ? "static" : chanByCount[n];
    g.fillStyle = "#0a0d12"; g.fillRect(0, 0, w, h);
    if (kind === "static") { const im = g.createImageData(w, h); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 200; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }
    if (kind === "name") PX.text(g, S.name, 64, 48, { size: 27, color: "#dfe6ef", align: "center" });
    if (kind === "line") PX.text(g, (S.crt && S.crt[Math.floor(t / 4) % S.crt.length]) || "", 64, 48, { size: 9, color: "#cfd8e4", align: "center" });
    if (kind === "figure") { const y = 22 + Math.sin(t) * 1.5; g.fillStyle = "#8a93a3"; g.beginPath(); g.ellipse(64, y + 10, 9, 11, 0, 0, 7); g.fill(); g.fillRect(50, y + 18, 28, 60); }
    if (kind === "bars") { ["#c0c0c0", "#c0c000", "#00c0c0", "#00c000", "#c000c0", "#c00000", "#0000c0"].forEach((c, i) => { g.fillStyle = c; g.fillRect(i * 18.3, 0, 18.3, 70); }); g.fillStyle = "#111"; g.fillRect(0, 70, w, 26); }
    if (kind === "wave") { g.strokeStyle = "#cfe0ff"; g.beginPath(); for (let x = 0; x < w; x++) { const y = 48 + Math.sin(x * 0.12 + t * 4) * 16 * Math.sin(t * 0.7); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    if (kind === "freq") {
      const j = Math.random() < 0.08 ? (Math.random() - 0.5) * 5 : 0;
      PANEL.cross(g, 52 + j, 14, 8, "#b6ffd6");
    }
    if (crtFlash <= 0) PX.text(g, "CH " + String(n).padStart(2, "0"), 6, 10, { font: PX.LABEL, size: 10, color: "#7dff8a" });
    g.fillStyle = "rgba(0,0,0,0.3)"; for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
    crtT.update();
  }
  drawCRT(0);

  const wellPower = 3.85;
  let wellL, h3, crtL;
  // The twin feeds above the cabinet come into view as the close-up drops away.
  const feedPulse = K.halo(new C3(.25,.76,.54), 1);
  feedPulse.setEnabled(false);
  feedPulse.scaling.set(.84,1.45,1);
  feedPulse.rotation.y = Math.PI/2;
  function energizeFeeds() {
    K.tween(1.45, () => {}, () => {
      feedPulse.setEnabled(true);
      K.tween(1.8, k => {
        feedPulse.position.set(8.79,F+2.67+(still ? 0 : 11.5*k),MZ);
        feedPulse.visibility = .65*Math.sin(Math.PI*k);
      }, () => feedPulse.setEnabled(false));
    });
  }
  function powerOn(instant) {
    if (!instant) energizeFeeds();
    if (K.wakeDial) K.wakeDial(instant);
    power = true; faceDirty = true; crtH.visibility = 1; if (crtL) crtL.intensity = 1.5;
    vT = instant ? 9 : 0; if (instant) setLev(LEV.down);           // coming back: the breaker is as it was left, down
    passage.setEnabled(!!instant);
    if (instant) {                    // coming back: as it was left, SITE.channel candles burning
      const keep = Math.max(0, Math.min(candles.length, S.channel == null ? candles.length - 2 : S.channel));
      candles.forEach((c, i) => setLit(c, i < keep)); blown = true; drawCRT(0);
      riseT = -1; draught = 0; thresholdAir();
      shutter.position.y = shutterY1; return;
    }
    drawCRT(0);
    [...candles.keys()].filter((i) => !candles[i].lit).sort(() => Math.random() - 0.5).forEach((i, n) => (candles[i].catchIn = 0.5 + n * 0.3 + Math.random() * 0.25));
    riseT = 0; blown = false;
    setTimeout(() => K.sfx("stone"), 900);
    K.tween(4.5, (k) => (shutter.position.y = shutterY0 + (shutterY1 - shutterY0) * K.ease(Math.max(0, k * 1.25 - 0.25))), () => K.solved(2));
  }
  let pullId = 0;
  function pullMain() {
    // A retry can arrive during either stroke or the delayed spring return.
    const id = ++pullId, a0 = levA, v = load();
    K.tween(.3, k => {
      if (id === pullId) setLev(a0 + (LEV.down - a0) * k * k);
    }, () => {
      if (id !== pullId) return;
      K.sfx("clank");
      if (power) return;
      setTimeout(() => {
        if (id !== pullId || power) return;
        K.tween(.5, k => {
          if (id === pullId && !power) setLev(LEV.down + (LEV.up - LEV.down) * K.ease(k));
        });
      }, 450);
    });
    const surge = () => { if (still) return; const base = [wellL.intensity, h3.intensity]; K.tween(1.4, (k) => { const f = Math.random() < 0.5 ? 0.1 : 1; wellL.intensity = base[0] * f; h3.intensity = base[1] * f; if (k >= 1) { wellL.intensity = base[0]; h3.intensity = base[1]; } }); };
    if (power) { surge(); crtFlash = 0.4; return { sfx: "surge" }; }
    if (v === TARGET) { surge(); powerOn(false); return { sfx: "power", close: 1.4 }; }
    if (v > TARGET) {
      surge(); needle = GMAX + 2;
      setTimeout(() => { if (!power) { switches.forEach(s => setSwitch(s, false)); K.sfx("click"); } }, 700);
      return { sfx: "surge", glitch: true, line: S.lines && S.lines.tooMuch };
    }
    crtFlash = 0.35;
    return { sfx: "hum", line: S.lines && S.lines.notEnough };
  }

  // ---------------- panels ----------------
  const flip = (i) => { setSwitch(switches[i], !switches[i].on); return { sfx: "click" }; };
  const mains = {
    title: "MAINS", w: 176, h: 272,
    draw(g, t, onWall) {
      g.drawImage(enamel, -lip, -lip);
      const legend = { size: 16, color: PANEL.steel };
      PANEL.label(g, "MAINS", 14, 15, legend); PANEL.led(g, 155, 12, power, PANEL.green);
      if (power) PANEL.label(g, "HALL", 108, 15, { size: 16, color: "#cedfeb" });
      PANEL.well(g, 14, 26, 148, 76); drawDial(g, 88, 94, 58, 1.6, onWall);
      switches.forEach((s, i) => {
        const r = swRect(i);
        PANEL.led(g, r.x + 10, r.y, s.on, PANEL.red);
        g.fillStyle = "#04060a"; g.fillRect(r.x + 5, r.y + 9, 16, 40); g.fillStyle = "#0b0f15"; g.fillRect(r.x + 6, r.y + 10, 14, 38);
        g.fillStyle = "#222b39"; g.fillRect(r.x + 12, r.y + 12, 2, 34);
        if (!onWall) {
          for (const dx of [1, 23]) g.drawImage(trim, 50, 16, 76, 9, r.x+dx, r.y+9, 2, 40);
          g.drawImage(trim,s.on ? 26 : 2,16,20,13,r.x+3,Math.round(s.row),20,13);
        }
        PANEL.glyphs(g, i + 1, r.x + 10, r.y + 56, 2, PANEL.steel);
      });
      // the breaker (see THE BREAKER): its well, the hinge, and, in the close-up only, the handle from the front
      PANEL.label(g, "MAIN", 30, 188, legend); PANEL.led(g, 141, 187, power, PANEL.green);
      PANEL.well(g, 30, 198, 116, 58);
      for (let j = 0; j < 7; j++) { g.fillStyle = "#1b222d"; g.fillRect(34, 202 + j * 8, 8, 3); g.fillRect(134, 202 + j * 8, 8, 3); }
      if (!onWall) {
        const hy = LEV.hy, gy = Math.round(hy-Math.sin(levA)*LEV.len/unit);
        g.drawImage(trim,50,16,76,9,50,hy-4,76,9);
        for (const sign of [-1,1]) {
          const x = 88+sign*Math.round(LEV.rod/unit)-2;
          g.fillStyle = "#aeb9ca"; g.fillRect(x,Math.min(gy,hy),5,Math.abs(gy-hy));
          g.fillStyle = "#dfe8f6"; g.fillRect(x,Math.min(gy,hy),1,Math.abs(gy-hy));
        }
        g.drawImage(trim,0,0,80,10,48,gy-5,80,10);
      }
    },
    tap(x, y) {
      const i = switches.findIndex((s, i) => { const r = swRect(i); return x >= r.x - 2 && x <= r.x + r.w + 2 && y >= r.y - 6 && y <= r.y + r.h + 4; });
      if (i >= 0) return flip(i);
      if (x >= 26 && x <= 150 && y >= 192 && y <= 262) return pullMain();
      return null;
    },
    key(k) { if (k >= "1" && k <= "5" && k.length === 1) return flip(+k - 1); if (k === "Enter" || k === " ") return pullMain(); return null; },
  };
  const crt = {
    title: "", w: 150, h: 128, finePixels: true,
    draw(g) {
      PANEL.plate(g, 150, 128);
      g.fillStyle = "#020304"; g.fillRect(8, 9, 134, 102); g.fillStyle = "#2b3546"; g.fillRect(8, 111, 134, 1);
      g.drawImage(crtC, 11, 12, 128, 96);
      PANEL.glass(g, 11, 12, 128, 96);
      PANEL.label(g, "CH " + String(litCount()).padStart(2, "0"), 140, 120, { align: "right" }); PANEL.led(g, 12, 117, power, PANEL.green);
    },
    tap() { crtFlash = 0.15; drawCRT(performance.now() / 1000); return { sfx: "static" }; },
  };

  return {
    spawn: { x: 0, y: F, z: 22.6, a: 0 },
    kinds: {
      crt: () => (power ? { panel: "crt", sfx: "static" } : { sfx: "click", line: S.lines && S.lines.dead }),
      mains: () => ({ panel: "mains" }),
      candle: (m) => {
        const c = candles[m.metadata.i]; setLit(c, !c.lit); c.catchIn = null;
        const n = litCount();
        if (power) drawCRT(performance.now() / 1000);
        if (!c.lit) { puff(c, 10); return { sfx: "snuff" }; }
        puff(c, 3);
        try { localStorage.setItem("beth.candles", String((+localStorage.getItem("beth.candles") || 0) + 1)); } catch (e) {}
        return { sfx: "match", line: n === candles.length ? (S.lines && S.lines.candles) : null };
      },
    },
    panels: { mains, crt },
    lights(merged) {
      // Shelter under the paired lintels. Leave the mains and candle bay
      // in the open crossing between the two pairs of piers.
      K.shelter(merged.rel, (x,y,z) => {
        const dz = Math.min(...PZ.map(v=>Math.abs(z-v)));
        const under = Math.max(0,1-dz/2.2)*Math.max(0,Math.min(1,(x-4)/2));
        return 1-.61*under;
      });
      mountingScars(merged.rel);
      const capitals = scene.getMeshByName("Choir • corbels");
      if (capitals) {
        const concrete = relMass.clone("pier returns");
        concrete.backFaceCulling = false;
        concrete.twoSidedLighting = true;
        capitals.material = concrete;
      }
      const meshes = [merged.rel, merged.relMass, merged.relPartition, capitals, ...candles.map((c) => c.c), shutter, ...treads, ...bodies].filter(Boolean);
      h3 = K.hemi("h3", new C3(0.24, 0.3, 0.46), new C3(0.055, 0.075, 0.12), .97, meshes);
      wellL = new BABYLON.SpotLight("well", new V3(0, -39, 33), new V3(0, -1, 0.16), 1.08, 2, scene);
      wellL.intensity = wellPower; wellL.range = 30; wellL.diffuse = new C3(0.8, 0.88, 1); wellL.specular = new C3(0.8, 0.88, 1); wellL.includedOnlyMeshes = meshes;
      candleL = new BABYLON.PointLight("candleL", new V3(-7, -53, 33), scene);
      candleL.diffuse = new C3(1, 0.7, 0.4); candleL.intensity = 0; candleL.range = 14; candleL.includedOnlyMeshes = meshes;
      crtL = new BABYLON.PointLight("crtL", new V3(0, crtPos.y + 0.3, 36.2), scene);       // the screens' green, once they wake
      crtL.diffuse = GREEN; crtL.specular = GREEN; crtL.intensity = power ? 1.5 : 0; crtL.range = 16; crtL.includedOnlyMeshes = meshes;
      drawFace();
    },
    update(dt, t, ctx) {
      candleStep(dt, t, ctx.room === 2);
      if (vT >= 0) {                              // the offering candles catch, a cluster at a time, and then burn
        vT += dt;
        vFlames.forEach((m, g) => { const on = vT > 1.6 + g * 0.9; if (on && !m.isEnabled()) { m.setEnabled(true); if (ctx.room === 2 && vT < 8) K.sfx("match"); } if (on) vHalo[g].visibility = 0.8 + Math.random() * 0.2; });
      }
      crtFlash -= dt;
      if (ctx.room !== 2) return;
      // as you come to the crossing, before the power: a groan overhead, the light in the well stutters, dust comes down the shaft
      K.once("r_groan", !power && ctx.eye.z > 29.6, () => { wellFlick = 1.4; K.fx.shake = 0.35; K.sfx("low"); K.sfx("stone"); K.dustFall(0, -44.5, 33, 50, 1.3, -3); });
      if (wellFlick > 0 && wellL) { wellFlick -= dt; wellL.intensity = wellFlick > 0 ? wellPower * (Math.random() < 0.5 ? 0.15 : 1) : wellPower; }
      crtAcc += dt; if (crtAcc > 0.1) { crtAcc = 0; drawCRT(t); }
      if (power && crtL) { const k = 0.9 + Math.sin(t * 6) * 0.05 + (Math.random() < 0.03 ? -0.25 : 0); crtL.intensity = 1.5 * k; crtH.visibility = k; }
      // Both views follow the same slider travel, even when reversed mid-stroke.
      for (const sw of switches) {
        const end = capRow(sw.i, sw.on);
        if (sw.row === end) continue;
        const step = dt * 175;
        sw.row = still ? end : sw.row + Math.max(-step, Math.min(step, end - sw.row));
        sw.cap.position.y = rowY(sw.row + 6.5);
      }
      const target = load();
      if (needle > GMAX + 1 && target <= GMAX) needle -= dt * 9; else needle += (target - needle) * Math.min(1, dt * 3);
      meterPivot.rotation.x = -needleAngle();
      if (faceDirty) drawFace();
    },
    solve: powerOn,
    answers: { setSwitch: (i, on) => setSwitch(switches[i], on), pullMain, loads: LOADS, target: TARGET },
  };
});
