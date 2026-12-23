/* 01 CHAPEL: a concrete church alone in the snow, on a podium above a white forecourt; a broad stair up to it.
   Outside is pale, flat daylight and falling snow (ROOMS[0] in main.js); inside is the dark (ROOMS[0].inside).
   LOOK: the sky glows silver straight behind the building (ROOMS[0].sky in main.js), so the front is a
   dark mass with one cut in it: a luminous symbol. Inside, the same symbol is cut through the end wall and
   is the only real light; it lies down the floor toward you. Clerestory slits, bare benches, a block altar.
   CHECKPOINT: the hymn board by the symbol gives two numbers. Key them into the terminal on the altar and
   the floor behind the altar parts; under it a straight stair runs down, back under the nave, through the
   stairwell ceiling to its platform. You walk it both ways: no fall. Code: SITE.code.
   THE STAIR HEAD: the altar has NOT been moved (it sits where the symbol's light meets the dais; 2 m forward it
   would hang over the dais edge). Instead the far end of the opening widens into a small sunken landing with two
   steps down into it from both sides and from the back, so coming round the altar on either side you just step
   down and in: no squeezing behind and turning in a 1.2 m strip. Closed, the leaves draw a T on the floor. */
BETH_ROOM(0, function (K) {
  const { scene, S, V3, C3 } = K;
  const D = TEX.rng(77), CODE = String(S.code || "1995");
  const mesh = BABYLON.MeshBuilder;

  // ---------------- materials ----------------
  // board-marked concrete: TEX.wall gives the bands and tie holes; add the vertical panel joints
  function panels(seed, o) {
    const c = TEX.wall(seed, o), g = c.getContext("2d"), n = c.width;
    // Keep the three exterior pour joints readable in the lower mip levels.
    if (o.bands === 3) {
      g.fillStyle = "rgba(0,0,0,0.29)";
      for (let i = 0; i < 3; i++) g.fillRect(0, Math.round(i * n / 3), n, 1);
    }
    g.fillStyle = o.bands === 3 ? "rgba(0,0,0,0.27)" : "rgba(0,0,0,0.38)";
    g.fillRect(0, 0, 1, n); g.fillRect(n >> 1, 0, 1, n);
    g.fillStyle = "rgba(255,255,255,0.07)"; g.fillRect(1, 0, 1, n); g.fillRect((n >> 1) + 1, 0, 1, n);
    return fine(c, seed);
  }
  const fine = TEX.fine;                    // twice the resolution, with grain, pores, cracks and damp (textures.js)
  K.panels = panels;
  const shell = K.mat("churchC", { tex: panels(41, { bands: 4, streaks: 14 }), color: new C3(0.8, 0.86, 1), spec: new C3(0.06, 0.07, 0.09), pow: 18 });
  const inner = K.mat("naveC", { tex: panels(43, { bands: 4, streaks: 5 }), color: new C3(0.84, 0.9, 1), spec: new C3(0.1, 0.11, 0.13), pow: 24 });
  const pav = TEX.paving(5);
  const paving = K.mat("plaza", { tex: fine(pav.albedo, 5), color: new C3(0.8, 0.86, 1), spec: new C3(0.8, 0.85, 0.95), pow: 28 });
  paving.specularTexture = K.dyn(pav.gloss, true);
  // snow: near white, a little blue in the hollows, almost no shine
  const snowC = TEX.canvas(128), sng = snowC.getContext("2d"), sr = TEX.rng(9);
  sng.fillStyle = "#e6ecf0"; sng.fillRect(0, 0, 128, 128);
  for (let k = 0; k < 40; k++) { sng.fillStyle = `rgba(150,170,195,${0.04 + sr() * 0.06})`; sng.beginPath(); sng.ellipse(sr() * 128, sr() * 128, 6 + sr() * 22, 3 + sr() * 8, sr() * 3, 0, 7); sng.fill(); }
  for (let k = 0; k < 2600; k++) { sng.fillStyle = sr() < 0.5 ? `rgba(255,255,255,${0.2 + sr() * 0.5})` : `rgba(120,140,170,${0.05 + sr() * 0.12})`; sng.fillRect(sr() * 128 | 0, sr() * 128 | 0, 1, 1); }
  const snow = K.mat("snow", { tex: snowC, color: new C3(0.96, 0.98, 1), spec: new C3(0.05, 0.05, 0.06), pow: 8 });
  // ?props in the address lays every prop out in the snow by the start, to look at them (tools/build_props.py makes them)
  if (new URLSearchParams(location.search).has("props") && window.ASSETS && ASSETS.props) {
    K.propLight("test", { amb: [0.62, 0.66, 0.7], sun: { d: [0.3, -0.6, 0.7], c: [0.4, 0.42, 0.45] } });
    Object.keys(ASSETS.props.props).forEach((n, i) => { const big = Math.max(...K.propSize(n)) > 0.8, x = -4 + (i % 5) * 2, z = -28 + Math.floor(i / 5) * 2.2; K.prop("test", n, x, big ? -1.8 : -0.9, z, { ry: 0.5 }); if (!big) K.box("church", 0.5, 0.9, 0.5, x, -1.35, z); });
  }
  K.part("church", shell); K.part("nave", inner); K.part("plaza", snow); K.part("naveFloor", paving); K.part("pew", K.dark);
  const E = (...a) => K.slab("church", ...a), N = (...a) => K.slab("nave", ...a);
  const SILVER = new C3(0.86, 0.92, 1), GREEN = new C3(0.35, 1, 0.6);
  const lightM = (c, fog) => { const m = K.glow("lightM", c); m.backFaceCulling = false; m.fogEnabled = !!fog; return m; };
  const white = lightM(SILVER), halos = [];
  const glowPlane = (w, h, x, y, z, ry, m) => { const p = mesh.CreatePlane("glow", { width: w, height: h }, scene); p.position.set(x, y, z); p.rotation.y = ry || 0; p.material = m || white; p.isPickable = false; return p; };
  const halo = (c, sx, sy, x, y, z, bill) => { const h = K.halo(c, 1, bill); h.scaling.set(sx, sy, 1); h.position.set(x, y, z); halos.push(h); return h; };

  // ---------------- ground ----------------
  // the forecourt lies 1.8 m below the church; a retaining wall, and a broad stair cut into it
  const LOW = -1.8, SZ0 = -9, SZ1 = -2, SX = 14;
  // Bake shelter into snow vertices. Leave the walk down the centre pale.
  function snowField(level,rows){
    const cols=level===LOW ?
      [-140,-65,-49,-43,-31,-23,-19,-16,-13,-11,-8,-6,-4,-2,0,2,4,6,8,11,13,16,19,23,31,43,49,65,140] :
      [-140,-65,-49,-43,-31,-19,-12,-4,0,4,12,19,31,43,49,65,140];
    const pos=[],indices=[],uvs=[],colors=[],normals=[],N=cols.length;
    rows.forEach((z,j)=>cols.forEach((x,i)=>{
      const ax=Math.abs(x), t=j*N+i;
      // The collapsed panels settle into windpack behind the spawn.
      const ridge=level===LOW && z<-36 ? Math.min(1,(-36-z)/6) : 0;
      const bank=ridge*(3.18+.79*Math.sin(i*1.72)+.62*Math.cos(i*.65));
      pos.push(x,level+bank,z);uvs.push(x/6,z/6);
      const ramp=(a,b,t)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
      const edge=level===LOW ? .42*ramp(14,23,ax):.42*ramp(29,49,ax), back=.38*ramp(-36,-46,z);
      const porch=.65*ramp(1,7,z)*(1-ramp(12,19,ax)), wing=.29*ramp(0,9,z);
      const k=.97-Math.max(edge,back,porch,wing);
      colors.push(k*.96,k,Math.min(1,k+.054),1);
      if(i*j)indices.push(t-N-1,t-N,t,t-N-1,t,t-1);
    }));
    BABYLON.VertexData.ComputeNormals(pos,indices,normals);
    const m=new BABYLON.Mesh('snowfield',scene),v=new BABYLON.VertexData();
    Object.assign(v,{positions:pos,indices,normals,colors,uvs});v.applyToMesh(m);K.put('plaza',m);
  }
  snowField(LOW,[-115,-65,-54,-49,-45,-42,-40,-38,-37,-36,-31,-24,-18,-12,SZ0]);
  snowField(0,[SZ1,0,2,3.6,5,7,8.4,10]);
  K.slab("plaza", -140, -SX - 0.05, -3, 0, SZ0, SZ1); K.slab("plaza", SX + 0.05, 140, -3, 0, SZ0, SZ1);      /* clear of the retaining walls' faces */
  for (let i = 0; i < 10; i++) K.slab("plaza", -SX + 0.03, SX - 0.03, -3,      /* 3 cm in from the walls either side: flush, they flickered */ LOW + 0.18 * (i + 1), SZ0 + 0.7 * i, SZ0 + 0.7 * (i + 1));
  K.slab("church", -140, -SX, LOW - 0.2, 0.12, SZ0 - 0.2, SZ0); K.slab("church", SX, 140, LOW - 0.2, 0.12, SZ0 - 0.2, SZ0);
  [-1, 1].forEach((s) => { K.slab("church", s < 0 ? -SX - 0.6 : SX, s < 0 ? -SX : SX + 0.6, LOW - 0.2, 0.7, SZ0 - 0.8, SZ1 + 0.4); K.slab("plaza", s < 0 ? -SX - 0.6 : SX, s < 0 ? -SX : SX + 0.6, 0.7, 0.82, SZ0 - 0.8, SZ1 + 0.4); });
  // The new shell surrounds the original nave. Keep this backing entirely behind the symbol.
  const SN=TEX.rng(91);
  E(-12,-1.2,0,17,9.3,10); E(1.2,12,0,17,9.3,10); E(-1.2,1.2,5.56,17,9.3,10);
  E(-9,-8,0,18,10,46); E(8,9,0,18,10,46); E(-9,9,17,18,10,46);
  K.slab("plaza",-140,-9,-1,0,10,170); K.slab("plaza",9,140,-1,0,10,170);
  // SNOW BLOWN IN: one low tongue of drift through the doorway and a few metres down the nave. A single soft mound
  // (a displaced grid, not boxes), in the daylight with the rest of the snow, its vertex colours falling away from
  // white at the sill to almost nothing at its tip, so it is bright where the door's light lands and lost in the dark.
  {
    const Z_A = 8.6, LEN = 8.4, NX = 10, NZ = 16, pos = [], uv = [], col = [], idx = [];
    const halfW = (k) => (k < 0.26 ? 1.16 : 1.16 + Math.sin(Math.min(1, (k - 0.26) / 0.3) * Math.PI / 2) * 0.75) * (k > 0.55 ? 1 - Math.pow((k - 0.55) / 0.45, 1.6) * 0.86 : 1);
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const k = j / NZ, u = i / NX * 2 - 1, w = halfW(k), edge = 1 - u * u, lump = 0.75 + SN() * 0.5;
      const h = i === 0 || i === NX || j === NZ ? 0 : (k < 0.12 ? k / 0.12 : Math.pow(1 - (k - 0.12) / 0.88, 1.25)) * 0.2 * Math.pow(edge, 0.7) * lump;
      pos.push(u * w + (k > 0.3 ? Math.sin(k * 5) * 0.25 * (k - 0.3) : 0), h - 0.012 - .026*k*(1+Math.sin(i*4+j*.8)), Z_A + k * LEN); uv.push(u * w / 3, k * LEN / 3);
      const fade = Math.max(0,1-(k-.13)*1.21);
      const c = Math.min(1,.09+fade*fade*(.39+.59*edge)*lump); col.push(c, c, c * 1.02 > 1 ? 1 : c * 1.02, 1);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const p = j * (NX + 1) + i; idx.push(p, p + NX + 1, p + 1, p + 1, p + NX + 1, p + NX + 2); }
    const nrm = []; BABYLON.VertexData.ComputeNormals(pos, idx, nrm);
    if (nrm[1] < 0) { for (let q = 0; q < idx.length; q += 3) { const t = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = t; } BABYLON.VertexData.ComputeNormals(pos, idx, nrm); }
    const m = new BABYLON.Mesh("drift", scene), vd = new BABYLON.VertexData(); vd.positions = pos; vd.normals = nrm; vd.uvs = uv; vd.colors = col; vd.indices = idx; vd.applyToMesh(m);
    K.put("plaza", m);
  }

  // Recess the glass just behind the sloped front face.
  const glass = glowPlane(4.76,13.12*Math.hypot(1,.158),0,13.86,3.65+8.3*.158+.041);
  glass.rotation.x=Math.atan(.158);
  MARK.inlays(scene,"Court symbol",white,(x,y)=>[x,y,3.65+(y-5.56)*.158-.045]);
  const courtHalo=halo(new C3(.16,.19,.23),3.4,14,0,13.86,4.78);
  courtHalo.rotation.x=Math.atan(.158);
  MARK.only("cross",halo(new C3(.17,.19,.22),6.4,1.45,0,9.805,3.56));
  // low lamps up the approach
  const posts = [], lampRows = [];        // THE LAMPS KNOW YOU: each pair comes on as you reach it and goes out behind you (lampStep)
  [-11].forEach((z) => [-8.6, 8.6].forEach((x) => {
    let row = lampRows.find((q) => q.z === z); if (!row) lampRows.push(row = { z, m: lightM(SILVER.clone()), hs: [], k: 0, on: false, ft: 0 });
    K.box("church", 0.32, 0.9, 0.32, x, LOW + 0.45, z); glowPlane(0.24, 0.1, x, LOW + 0.78, z - 0.165, 0, row.m); K.box("plaza", 0.36, 0.08, 0.36, x, LOW + 0.94, z);
    row.hs.push(halo(new C3(0.2, 0.25, 0.36), 2.6, 2.2, x, LOW + 0.6, z - 0.3, true)); posts.push([x, z]);
  }));
  // THE NARTHEX, under the organ loft: you come in between two pairs of fins; a slot of cold light in the soffit either
  // side of the way; in each side bay a block basin, black water in it.
  [-1, 1].forEach((q) => {
    const X = (a0, b0) => (q < 0 ? [-b0, -a0] : [a0, b0]);
    N(...X(1.95, 2.3), 0, 6.8, 10.8, 12.7); N(...X(3.75, 4.1), 0, 6.8, 10.8, 12.3); N(...X(1.95, 4.1), 5.9, 6.8, 12.3, 12.7);
    N(...X(2.6, 3.45), 0, 0.92, 11.45, 12.25); K.box("pew", 0.62, 0.04, 0.6, q * 3.02, 0.93, 11.85);
    const sl = glowPlane(0.14, 1.5, q * 1.6, 6.77, 11.7, 0, lightM(new C3(0.29, 0.34, 0.43))); sl.rotation.x = Math.PI / 2; halo(new C3(0.06, 0.07, 0.1), 1.6, 5, q * 1.6, 4.4, 11.7);
  });

  // ---------------- the nave ----------------
  N(-8, -1.2, 0, 16, 10, 10.8); N(1.2, 8, 0, 16, 10, 10.8); N(-1.2, 1.2, 6, 16, 10, 10.8);     // inside of the front wall
  [-1, 1].forEach((s) => {
    const X = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    N(...X(7, 8), 0, 6, 10.8, 45); N(...X(6, 8), 6, 12.6, 10.8, 45); N(...X(6, 8), 13.8, 16, 10.8, 45);   // wall, the heavier wall leaning over it, the band above the slit
    for (let z = 16; z < 44; z += 6) N(...X(6, 8), 12.6, 13.8, z, z + 0.8);                               // piers across the slit
    glowPlane(28.2, 1.2, s * 6.25, 13.2, 30.9, Math.PI / 2, lightM(new C3(0.62, 0.68, 0.82)));
    halo(new C3(0.1, 0.12, 0.18), 3, 28, s * 5.9, 13.2, 30.9).rotation.set(Math.PI / 2, 0, Math.PI / 2);
  });
  N(-8, 8, 16, 16.5, 10, 45.8);
  for (let z = 14; z < 44; z += 4) N(-6, 6, 15.2, 16, z, z + 0.6);                              // beams
  // Separate inserts keep the rear wall and its real reveals in the return monitor.
  N(-8, -1.6, 0, 16, 44, 45); N(1.6, 8, 0, 16, 44, 45);
  const inserts=[...MARK.profiles,"backing"].map(style=>{
    const parts=[];
    function panel(y,Y,a,b,A=a,B=b){
      const m=mesh.CreateBox("reveal",{width:b-a,height:Y-y,depth:1},scene);
      m.position.set((a+b)/2,(y+Y)/2,44.5);
      const p=m.getVerticesData("position");
      for(let i=0;i<p.length;i+=3){
        const u=p[i]/(b-a)+.5, t=p[i+1]/(Y-y)+.5;
        p[i]+=t*((1-u)*(A-a)+u*(B-b));
      }
      m.setVerticesData("position",p);
      m.createNormals();
      parts.push(m);
    }
    if(style==="backing")panel(0,16,-1.6,1.6);
    else if(style==="cross"){
      // Reuse the original six pours, keeping the seed sequence for later pours.
      for(const [y,Y] of [[0,5.6],[6,16]]) for(const x of [-.9,.9])
        parts.push(K.box(null,1.4,Y-y,1,x,(Y+y)/2,44.5));
      parts.push(K.box(null,.4,4,1,0,2,44.5),K.box(null,.4,3,1,0,14.5,44.5));
    }else{
      panel(0,4,-1.6,1.6); panel(13,16,-1.6,1.6);
      MARK.bands(style,4,13,style==="slits" ? .2 : MARK.halfWidth(style)*.72,(y,Y,r,R)=>{
        panel(y,Y,-1.6,-.6-r,-1.6,-.6-R);
        panel(y,Y,-.6+r,.6-r,-.6+R,.6-R);
        panel(y,Y,.6+r,1.6,.6+R,1.6);
      });
    }
    const m=BABYLON.Mesh.MergeMeshes(parts,true);
    m.name="Nave opening "+style; m.material=inner; m.isPickable=false;
    // Continue the imported wall's four-metre projection through the insert.
    const p=m.getVerticesData("position"), uv=[], colors=[];
    for(let i=0;i<p.length;i+=3){
      uv.push(p[i]/4,p[i+1]/4);
      colors.push(.92,.92,.92,1);
    }
    m.setVerticesData("color",colors);
    m.setVerticesData("uv",uv);
    m.setVerticesData("uv2",new Array(uv.length).fill(.008));
    if(style==="backing")MARK.watch(()=>m.setEnabled(MARK.curved));
    else MARK.only(style,m);
    return m;
  });
  inserts.push(...MARK.inlays(scene,"Nave symbol",white,(x,y)=>[x*.69,8.5+(y-13.86)*.69,43.95]));
  const crossSlot = glowPlane(4, 10, 0, 8.5, 45.4);
  const crossH = [halo(new C3(0.42, 0.48, 0.62), 2.6, 13, 0, 8.5, 43.9), halo(new C3(0.42, 0.48, 0.62), 6.5, 2.6, 0, 5.8, 43.88)];
  MARK.only("cross",crossH[1]);
  MARK.watch(style=>{
    courtHalo.scaling.x=MARK.curved?9:style==="cross"?2.3:3.4;
    crossH[0].scaling.x=MARK.curved?6.8:style==="cross"?2.6:3.3;
  });
  // its light lying down the floor
  const streak = (sx, sy, y, z, c) => (halo(c, sx, sy, 0, y, z).rotation.x = Math.PI / 2);
  streak(1.5, 26, 0.03, 22, new C3(0.16, 0.19, 0.27));
  const daisGlow = [halo(new C3(0.2, 0.24, 0.33), 2.2, 9, 0, 0.33, 39.4), halo(new C3(0.12, 0.14, 0.2), 7, 3, 0, 0.33, 41.6)];
  MARK.only("cross",daisGlow[1]);
  daisGlow.forEach((h) => (h.rotation.x = Math.PI / 2));

  const doorGlow = halo(new C3(0.2, 0.235, 0.24), 2.6, 9, 0, 0.035, 13.2); doorGlow.rotation.x = Math.PI / 2;                                         // daylight through the door, lying on the floor and the drift
  // Ground drift skims individual treads. Stagger the streamers so the
  // player sees bare concrete between them, especially in portrait.
  const quiet = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const drift = new BABYLON.ParticleSystem("stepDrift", K.mobile ? 24 : 38, scene);
  drift.emitter = V3.Zero();
  // Break up the silhouette with thin streaks and a ragged upper edge.
  const plume = TEX.canvas(64, 32), pg = plume.getContext("2d"), grain = TEX.rng(817);
  for (let y=0; y<32; y++) {
    const height = (y-18)/18;
    const opacity = Math.max(0,1-height*height) * (.48+.52*grain());
    const offset = 5*grain()+4*Math.sin(y*.32);
    for (let x=0; x<64; x++) {
      const edge = Math.max(0,1-Math.abs(x-29-offset)/26);
      pg.fillStyle = 'rgba(255,255,255,'+opacity*edge*(.66+.34*grain())+')';
      pg.fillRect(x,y,1,1);
    }
  }
  drift.particleTexture = K.dyn(plume, false);
  drift.particleTexture.hasAlpha = true;
  drift.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD;
  drift.minScaleX = 2.2; drift.maxScaleX = 5.2;
  drift.minScaleY = .18; drift.maxScaleY = .49;
  drift.minLifeTime = 3.65; drift.maxLifeTime = 4.1;
  drift.minEmitPower = 4.6; drift.maxEmitPower = 5.35;
  drift.direction1.set(1, .005, -.008); drift.direction2.set(1, .016, .008);
  drift.gravity.set(0, -.044, 0);
  drift.updateSpeed = 1/60;
  const ice = a => new BABYLON.Color4(1, 1, 1, a);
  drift.addColorGradient(0, ice(0));
  drift.addColorGradient(.28, ice(.88));
  drift.addColorGradient(.69, ice(.78));
  drift.addColorGradient(1, ice(0));
  let windTime = 0, windPass = 0;
  drift.startPositionFunction = (_, p) => {
    const i = (windPass*3 + Math.floor(Math.random()*5)) % 10;
    p.set(-11 + Math.random()*2, LOW+.18*(i+1)+.09+Math.random()*.09, SZ0+.7*(i+.5));
  };
  function driftStep(dt, ctx) {
    const e = ctx.eye;
    const visible = ctx.room === 0 && e.y > -1 && e.z > -23 && e.z < 3 &&
      Math.abs(e.x) < SX+4 && K.fx.snow && !quiet?.matches;
    if (!visible || windTime > 6) {
      if (drift.isStarted()) { drift.stop(); drift.reset(); }
      if (!visible) { windTime = 0; return; }
    }
    windTime += dt;
    if (windTime > 12) { windTime = 0; windPass++; }
    if (windTime < 1.6) {
      drift.emitRate = (K.mobile ? 14 : 22) * Math.sin(Math.PI*windTime/1.6);
      if (!drift.isStarted()) drift.start();
    } else drift.emitRate = 0;
  }

  // flakes blown in through the door: thick in gusts, thin between, dying a few metres down the nave
  const gust = new BABYLON.ParticleSystem("gust", K.mobile ? 90 : 200, scene);
  { const gt = new BABYLON.DynamicTexture("gdot", TEX.dot(), scene, false); gt.hasAlpha = true; gt.update(); gust.particleTexture = gt; }
  gust.emitter = new V3(0, 0, 9.5); gust.minEmitBox = new V3(-1.0, 0.3, 0); gust.maxEmitBox = new V3(1.0, 5.6, 0.2);
  gust.color1 = new BABYLON.Color4(0.94, 0.98, 0.98, 0.9); gust.color2 = new BABYLON.Color4(0.8, 0.86, 0.9, 0.6); gust.colorDead = new BABYLON.Color4(0.6, 0.66, 0.74, 0);
  gust.minSize = 0.04; gust.maxSize = 0.1; gust.minLifeTime = 1.4; gust.maxLifeTime = 3.2; gust.emitRate = 0;
  gust.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD; gust.gravity = new V3(0, -1.5, -0.6);
  gust.direction1 = new V3(-0.9, -0.5, 2.2); gust.direction2 = new V3(0.9, 0.5, 5.2); gust.minEmitPower = 0.7; gust.maxEmitPower = 1.3; gust.updateSpeed = 0.016; gust.start();

  // floor, the step and the dais, all round the opening behind the altar
  const OX = 1.3, OZ0 = 37.2, OZ1 = 42.4;                                                      // the opening over the flight (do not move: K.stair hangs off OZ1)
  // the stair head: the last 1.2 m of the opening is a sunken landing (the level of the third tread), and the
  // opening widens round it by two treads on three sides. HX, HZ0..HZ1 = the widened part; T-shaped with the flight.
  const HT = 0.4, HZ0 = OZ1 - 1.2, HX = OX + 2 * HT, HZ1 = OZ1 + 2 * HT, HY = 0.3 - 3 * (34.8 / 124);
  const round = (part, x, y0, y1, z0, z1) => {
    K.slab(part, -x, x, y0, y1, z0, OZ0); K.slab(part, -x, x, y0, y1, HZ1, z1);
    [-1, 1].forEach((sg) => { K.slab(part, sg < 0 ? -x : OX, sg < 0 ? -OX : x, y0, y1, OZ0, HZ0); K.slab(part, sg < 0 ? -x : HX, sg < 0 ? -HX : x, y0, y1, HZ0, HZ1); });
  };
  round("naveFloor", 8, -1, 0, 10, 46); round("nave", 7, 0, 0.3, 33.35, 44); N(-7, 7, 0, 0.15, 33, 33.35);
  // the leaves that close it: two over the flight, two over the head; the code draws them apart into the floor
  const leaves = [], leafW = [];
  [[OX, OZ0, HZ0], [HX, HZ0, HZ1]].forEach(([w, z0, z1]) => [-1, 1].forEach((sg) => { const l = K.box(null, w, 0.2, z1 - z0, sg * w / 2, 0.18, (z0 + z1) / 2); l.material = K.stone; leaves.push(K.tap(l, "lid")); leafW.push(sg * w); }));

  // ---------------- the altar stair ----------------
  // One straight flight from the dais (y 0.3, z 42.4) down toward -z: under the altar, under the nave, and out
  // through the stairwell ceiling onto its platform (y -34.5, z -7.2). 124 steps of 0.4 m. The ceiling comes
  // down in a sawtooth every ten steps, a cold line of light on each drop, dimmer the deeper you go.
  // The stairwell numbers (ceiling -30, platform -34.5) are from stairwell.js; that room is to be rebuilt.
  const CEIL_STAIR = -28.3;                                                                     // below this the stair is out in the descent's void
  const RUN = 0.4, NS = 154, RISE = 34.8 / 124, Y_END = 0.3 - RISE * NS, Z_END = OZ1 - RUN * NS;   // ends on the first landing of the descent (stairwell.js)
  const stepY = (i) => 0.3 - RISE * i, stepZ = (i) => OZ1 - RUN * i;
  K.stair = { NS, RUN, RISE, Y_END, Z_END, y: stepY, z: stepZ };
  K.part("stair", inner);
  const A = (...a) => K.slab("stair", ...a);
  // stairwell.js carries the exposed flight from tread 100 onward.
  for (let i = 2; i < 100; i++) K.slab("stair", -1.3, 1.3, stepY(i + 1) - 0.5, stepY(i + 1), stepZ(i + 1), stepZ(i));
  // the head: a landing where the first two treads were, and two treads down to it from each side and from the back
  A(-OX, OX, HY - 0.5, HY, HZ0 + HT, OZ1);
  for (let r = 1; r <= 2; r++) {
    const y = HY + r * RISE, a = OX + (r - 1) * HT, b = OX + r * HT, zb = OZ1 + (r - 1) * HT;
    [-1, 1].forEach((sg) => A(sg < 0 ? -b : a, sg < 0 ? -a : b, -1, y, HZ0, zb + HT));       // side tread
    A(-a, a, -1, y, zb, zb + HT);                                                             // back tread
  }
  A(-1.3, 1.3, -4, -1, OZ1, OZ1 + 0.4);                                                        // wall behind the landing
  const drops = [];                                                                            // one cold light per ceiling drop; each has its own material so it can falter and die
  const HEAD = 2.4, CUT = 117;                                                                 // tunnel ends at step 117, under the stairwell ceiling
  for (let i0 = 0, k = 0; i0 < CUT; k++) {
    const i1 = Math.min(CUT, i0 ? i0 + 10 : 13), zHi = stepZ(i0), zLo = stepZ(i1), yHi = stepY(i0), yLo = stepY(i1);
    const top = k ? yHi + HEAD + 0.4 : -1, bottom = zLo < 6.2 ? -30 : yLo - 0.6;
    [-1, 1].forEach((sg) => A(sg < 0 ? -1.8 : 1.3, sg < 0 ? -1.3 : 1.8, bottom, top, zLo, zHi));
    // The first ceiling panel ends inside the floor slab. Recess its end
    // face behind the exposed lip of the altar opening to prevent z-fighting.
    if (k) A(-1.3, 1.3, yHi + HEAD, top, zLo, k === 1 ? OZ0 - .12 : zHi);
    if (i1 < CUT) {                                                                            // the drop to the next ceiling, and its light
      const y0 = yLo + HEAD, y1 = k ? yHi + HEAD : -1;
      if (y1 - y0 > 0.5) { A(-1.3, 1.3, y0, y1, zLo, zLo + 0.4); const b = [1, 0.62, 0.36][Math.min(2, k >> 2)], m = lightM(new C3(0.8 * b, 0.87 * b, b)), h = K.halo(new C3(0.16 * b, 0.19 * b, 0.27 * b), 1); h.scaling.set(4.2, 1.5, 1); h.position.set(0, y0 + 0.35, zLo + 0.47);
        glowPlane(2.0, 0.07, 0, y0 + 0.35, zLo + 0.41, 0, m); drops.push({ y: y0, z: zLo + 0.42, m, h, b, k: 1, ft: 0, dead: false }); }
    }
    i0 = i1;
  }
  A(-1.3, 1.3, -29, stepY(107) + HEAD + 0.4, stepZ(CUT) - 0.4, stepZ(CUT));                    // end of the tunnel, above the stairwell ceiling
  A(-1.3, 1.3, -30, stepY(91) - 0.5, 6, 6.4);
  // Each light ahead of you falters as you come down toward it and goes out when you are nearly under it.
  // From the second one on, the dark it leaves shows a word (SITE.writing), in order. Caption the complete sentence once.
  const words = S.writing && S.writing.length ? S.writing : [];
  const setLight = (d, k) => { if (d.k === k) return; d.k = k; d.m.emissiveColor.set(0.8 * d.b * k, 0.87 * d.b * k, d.b * k); d.h.visibility = k; };
  function killLight(d, j) {
    d.dead = true; setLight(d, 0); K.sfx("static");
    const i = j - 1; if (i < 0 || i >= words.length) return;
    const c = TEX.canvas(256, 64), g = c.getContext("2d");
    PX.text(g, words[i].toUpperCase(), 128, 34, { font: PX.LABEL, size: 40, color: "#dfe8f6", align: "center" });
    const m = K.glow("stairWord" + i, C3.Black()); m.emissiveTexture = K.dyn(c); m.opacityTexture = m.emissiveTexture; m.alpha = 0; m.fogEnabled = false;
    glowPlane(2.4, 0.6, 0, d.y + 0.62, d.z, Math.PI, m);
    K.tween(.9, k => { m.alpha = k; }, () => {
      if (i === words.length - 1) K.say(words.join(" "), 4);
    });
  }
  // v38: strictly one at a time, in order: only the next light still on falters, it goes out 7 m ahead of you, and
  // never within 1.1 s of the last one (v35's 9 m put out the first two at once and then ran two lights ahead of you)
  let lastKill = -9;
  function stairLights(dt, eye) {
    // v38: and only in the tunnel itself. Standing outside on the path (x near 0, the ground there below 1.4 m) used to
    // count as being on the stair once the floor was open: the first lights died, and STAY was said, before you came in.
    if (eye.y > 1.4 || Math.abs(eye.x) > 1.6 || eye.z > OZ1 + 0.5 || eye.z < stepZ(CUT) - 1 || eye.y < stepY(CUT) - 2) return;
    quakeT -= dt; const now = performance.now() / 1000, next = drops.findIndex((d) => !d.dead);
    drops.forEach((d, j) => {
      if (d.dead) return;
      if (quakeT > 0) return setLight(d, Math.random() < 0.5 ? 0.08 : 0.8);                  // the tremor: every light on the stair stutters
      if (j !== next) return setLight(d, 1);                                                   // the ones beyond burn steady
      const dist = eye.z - d.z;                                                                // you come down toward -z
      if (dist < 7 && now - lastKill > 1.1) { lastKill = now; return killLight(d, j); }
      if (dist > 15) return setLight(d, 1);
      d.ft -= dt; if (d.ft > 0) return;
      const near = Math.min(1, 1 - (dist - 7) / 8);                                                     // 0 far, 1 about to go
      d.ft = 0.04 + Math.random() * (0.22 - near * 0.14);
      setLight(d, Math.random() < 0.18 + near * 0.5 ? (Math.random() < 0.6 ? 0 : 0.35) : 1);
    });
  }
  // the symbol's light falls down the first steps once the floor is open
  const slope = Math.atan(RISE / RUN);
  const stairGlow = halo(new C3(0.2, 0.24, 0.33), 2.0, 9, 0, 0.3 - 4.2 * RISE / RUN + 0.3, OZ1 - 4.2);
  stairGlow.rotation.x = Math.PI / 2 - slope; stairGlow.visibility = 0;

  // the altar: a dark block, and the terminal standing on it.
  // The terminal's face IS the panel: the same drawing (terminal.draw, below) is its texture, so the thing on the
  // altar and the thing you key into are one object, and what you key shows on it in the world.
  const altar = K.box(null, 3.2, 1.1, 1.2, 0, 0.85, 35.8); altar.material = K.stone;
  const TW = 0.52, TH = TW * 272 / 176, TILT = 0.36;
  const term = new BABYLON.TransformNode("term", scene); term.position.set(0, 1.47, 35.5); term.rotation.x = TILT;
  const tPart = (w, h, d, x, y, z, m) => { const q = mesh.CreateBox("termB", { width: w, height: h, depth: d }, scene); q.parent = term; q.position.set(x, y, z); q.material = m || K.dark; return K.tap(q, "pad"); };
  const termParts = [
    tPart(TW + 0.08, TH + 0.08, 0.26, 0, TH / 2, 0.14),                    // the housing
    tPart(TW + 0.14, 0.05, 0.2, 0, TH + 0.03, 0.0),                        // a hood over the screen
    tPart(0.035, TH * 0.42, 0.13, -TW / 2 - 0.035, TH * 0.77, -0.02), tPart(0.035, TH * 0.42, 0.13, TW / 2 + 0.035, TH * 0.77, -0.02),   // its cheeks
    tPart(TW + 0.02, 0.02, 0.05, 0, TH * 0.587, -0.012),                   // the sill between screen and keys
  ];
  const foot = K.box(null, 0.8, 0.07, 0.62, 0, 1.435, 35.72); foot.material = K.dark; K.tap(foot, "pad"); termParts.push(foot);
  const faceC = TEX.canvas(176, 272), faceT = K.dyn(faceC), faceM = K.glow("termFace", C3.Black()); faceM.emissiveTexture = faceT;
  const face = mesh.CreatePlane("termFace", { width: TW, height: TH }, scene); face.parent = term; face.position.set(0, TH / 2, -0.004); face.material = faceM; K.tap(face, "pad");
  // its cable: off the back, over the altar's edge, to a box in the floor by the slab it opens
  const cab = mesh.CreateTube("termCab", { path: BABYLON.Curve3.CreateCatmullRomSpline([new V3(0.12, 1.62, 35.86), new V3(0.2, 1.44, 36.1), new V3(0.3, 1.42, 36.36), new V3(0.36, 1.2, 36.46), new V3(0.4, 0.5, 36.47), new V3(0.5, 0.34, 36.62), new V3(0.95, 0.33, 36.9), new V3(1.5, 0.33, 37.0)], 5, false).getPoints(), radius: 0.028, tessellation: 5 }, scene);
  cab.material = K.dark; cab.isPickable = false; termParts.push(cab);
  const cabBox = K.box(null, 0.34, 0.1, 0.3, 1.62, 0.35, 37.0); cabBox.material = K.dark; cabBox.isPickable = false; termParts.push(cabBox);
  const padH = halo(new C3(0.1, 0.3, 0.18), 2.0, 1.5, 0, 1.47 + TH * 0.8, 35.5, true);
  function drawScreen(t) { terminal.draw(faceC.getContext("2d"), t || 0, true); faceT.update(); }

  // THE LOOP. After the ending you stand outside again. The door is shut: two steel leaves. Your own prints lead
  // up the forecourt and the podium to it; none come back. Inside, the organ's note, far off. Come close and the
  // leaves grind apart again.
  const doorM = K.mat("cDoorLeaf", { tex: panels(515, { bands: 3, streaks: 24 }), color: new C3(.48, .51, .58), spec: new C3(0.55, 0.6, 0.72), pow: 50 });
  const doorLeaves = [-1, 1].map((s) => { const m = K.box(null, 1.2, 6, 0.22, s * 0.6, 3, 9.62); m.material = doorM; m.setEnabled(false); return m; });
  const prints = (function () {

    // One tiny cutout for every sole, including the separate heel and tread.
    const c=TEX.canvas(16,32),g=c.getContext("2d");
    g.fillStyle="#fff";
    for(let y=1;y<31;y++) {
      if([5,10,15,21,22,26].includes(y))continue;
      const w=y>21?5:Math.round(7*Math.sqrt(Math.max(0,1-((y-10)/11)**2)));
      g.fillRect(8-w,y,2*w,1);
    }
    const ms=[];
    let stride=0;
    function put(x,y,z,yaw=0) {
      const side=++stride%2?1:-1;
      const p=mesh.CreateGround("sole",{width:.17,height:.34},scene);
      p.rotation.y=yaw+side*.105;
      p.position.set(x+.128*side*Math.cos(yaw),y+.016,z-.128*side*Math.sin(yaw));ms.push(p);
    }
    for(let z=-29.6;z<SZ0-.28;z+=.72) put(.5*Math.max(0,1-(z+29.6)/14),LOW,z);
    for(let i=0;i<10;i++) put(0,LOW+.18*(i+1),SZ0+.7*(i+.5));
    for(let z=SZ1+.4;z<9;z+=.72) put(0,0,z);
    // The drift swallows the trail. On the other side it turns into the back row.
    for(let z=15.1;z<16.6;z+=.65) put(0,0,z);
    for(let i=1;i<=7;i++) put(-i*.63,0,16.52,-Math.PI/2);
    const m=BABYLON.Mesh.MergeMeshes(ms,true,true),pm=K.glow("printM",new C3(.32,.395,.51));
    pm.opacityTexture=K.dyn(c);pm.alpha=.43;m.material=pm;m.name="Returning tread";
    m.isPickable = false; m.setEnabled(false); return m;
  })();
  let looped = false, doorK = 0, t0 = -1, snowWas = true;
  const entered = (t) => { if (t0 < 0) t0 = t; return t - t0 > 1.2; };          // nothing answers you for the first second
  const setDoor = (k) => doorLeaves.forEach((m, i) => (m.position.x = (i ? 1 : -1) * (0.6 + 1.15 * K.ease(k))));
  // THE DOOR SHUTS BEHIND YOU. A third of the way down the nave the two leaves come together behind you, hard: the
  // daylight on the floor goes, the snow stops blowing in, dust comes off the loft. You are in. They part again when
  // the floor opens (so the way out is never lost for good).
  let shutK = 0, shutS = 0, quakeT = 0;                    // shutS: 0 open, 1 closing, 2 shut, 3 opening again
  function shutStep(dt, ez, ey) {
    if (shutS === 0 && !open && !looped && ez > 19.5 && ey > 0 && !K.did("shut")) { K.once("shut", true, () => { shutS = 1; doorLeaves.forEach((m) => m.setEnabled(true)); setDoor(1); K.sfx("stone"); }); }
    if (shutS === 1) { shutK = Math.min(1, shutK + dt / 0.85); setDoor(1 - shutK * shutK); doorGlow.visibility = 1 - shutK; if (shutK >= 1) { shutS = 2; K.sfx("crash"); K.fx.shake = 0.5; K.fx.kick = Math.max(K.fx.kick, 0.1); K.dustFall(0, 7.2, 12.4, 46, 2.4, -1.6); } }
    if (shutS === 2 && open) { shutS = 3; K.sfx("stone"); }
    if (shutS === 3) { shutK = Math.max(0, shutK - dt / 3); setDoor(1 - K.ease(shutK)); doorGlow.visibility = 1 - shutK; if (shutK <= 0) { shutS = 0; doorLeaves.forEach((m) => m.setEnabled(false)); } }
  }
  K.blocker((x, z, y) => ((looped && doorK < 0.8) || shutK > 0.25) && y > -1 && z > 8.4 && z < 10.6 && Math.abs(x) < 1.8);
  K.loop = () => { prints.setEnabled(true); setTimeout(() => K.sfx("organFar"), 2600); };

  // THE ORGAN, over the door, behind you as you come in. A loft cantilevered off the entry wall and on it an organ
  // made of cable conduit: ranks of pipe in a centre stack and two towers, every pipe fed by a cable, the cables
  // gathered and dropped down the wall into the floor. Dead until the code goes in; then one low note, dust off
  // the pipes, the mouths lit cold, and the floor opens (sound(), below).
  // Rolled zinc. Long streaks follow the tubes, solder bands wrap the
  // circumference. Four finishes share one small nearest-sampled texture.
  const zinc = TEX.canvas(128,128), metal = zinc.getContext("2d"), patina = TEX.rng(613);
  for (let x=0; x<128; x++) {
    const seam = x%32, streak = patina()*36 - (seam < 2 ? 65 : 0);
    for (let y=0; y<128; y++) {
      const shade = 128+streak+patina()*29+26*Math.cos(seam*.39)-Math.max(0,y-99)*1.7;
      metal.fillStyle = `rgb(${shade*.92},${shade*.97},${shade})`;
      metal.fillRect(x,y,1,1);
    }
  }
  for (const y of [3,34,89,119]) {
    metal.fillStyle="#303743"; metal.fillRect(0,y,128,3);
    metal.fillStyle="#afb8c0"; metal.fillRect(0,y,128,1);
    for (let x=2;x<128;x+=6) { metal.fillStyle="#727e8d"; metal.fillRect(x,y+1,1,1); }
  }
  K.part("pipeRanks", K.mat("organPipe", { tex:zinc, color:new C3(.68,.73,.83), spec:new C3(.56,.62,.7), pow:42 }));
  const chest = K.mat("windChest", {spec:new C3(.16,.18,.24)});
  chest.diffuseTexture = K.equipment;
  K.part("windChests",chest);
  function grille(x,y,z,width,height) {
    const m=K.box(null,width,height,.38,x,y,z), p=m.getVerticesData("position"), uv=[];
    for (let j=0;j<p.length;j+=3) {
      const u=.5+p[j]/width,v=.5-p[j+1]/height;
      uv.push((136.5+117*u)/512,1-(36.5+17*v)/256);
    }
    m.setVerticesData("uv",uv); K.put("windChests",m);
  }
  for (const side of [-1,1]) {
    grille(side*4.7,9.04,12.25,2.52,.52);
    // Cast legs land on the loft behind the solid parapet.
    for (const offset of [-.54,.54]) K.box("pew",.26,.59,.34,side*(2.75+offset),8.19,12.9);
    grille(side*2.75,8.68,12.9,1.55,.42);
  }
  grille(0,8.75,13.45,3.16,.5);
  N(-7.2, 7.2, 7.3, 7.9, 10, 13.4); N(-6.2, 6.2, 6.8, 7.3, 10, 12.3); N(-2.6, 2.6, 7.3, 7.9, 13.4, 14.5); N(-1.9, 1.9, 6.8, 7.3, 12.3, 13.7);   // the loft and its prow
  N(-7.2, -2.6, 7.9, 8.7, 13.15, 13.4); N(2.6, 7.2, 7.9, 8.7, 13.15, 13.4); N(-2.6, 2.6, 7.9, 8.5, 14.25, 14.5);                               // parapets
  N(-5.9, -3.5, 7.9, 9.3, 10.6, 12.2); N(3.5, 5.9, 7.9, 9.3, 10.6, 12.2); N(-1.5, 1.5, 7.9, 9.0, 11.2, 13.4);                                  // wind chests
  // Return the clerestory into the first pier behind the organ. The cast
  // corbels extend the four entrance fins under the stepped balcony.
  const loftConcrete = K.mat("loftConcrete", {color:new C3(.58,.64,.74)});
  loftConcrete.diffuseTexture = inner.diffuseTexture;
  K.part("loftCast", loftConcrete);
  K.box("pew",11.96,8.02,.22,0,11.91,10.94);
  for (const side of [-1,1]) {
    const cast = (x0,x1,y0,y1,z0,z1) =>
      K.box("loftCast",x1-x0,y1-y0,z1-z0,side*(x0+x1)/2,(y0+y1)/2,(z0+z1)/2);
    cast(6,6.55,12.6,13.8,10.8,16);
    cast(1.94,2.31,5.85,6.43,12.68,13.25);
    cast(1.88,2.37,6.43,7.31,12.32,14.16);
    cast(3.74,4.11,5.85,6.43,12.68,12.96);
    cast(3.68,4.17,6.43,7.31,12.32,13.32);
    cast(2.34,2.6,7.9,8.5,13.4,14.25);
    // Recessed case and cap rails follow the three projecting fronts.
    K.box("pew",.22,7.76,.82,side*3.46,11.78,11.43);
    K.box("pew",3.4,.12,.39,side*4.3,8.75,13.28);
    K.box("pew",.32,.12,.92,side*2.47,8.55,13.735);
  }
  K.box("pew",5.26,.12,.37,0,8.55,14.38);
  const mouthM = K.glow("organMouth", new C3(0.8, 0.88, 1)); mouthM.alpha = 0; mouthM.fogEnabled = false;
  K.part("pipeMouths",mouthM);
  const pipe = (x, z, y0, h, d) => {
    h = Math.min(h,15.86-y0);
    const c = mesh.CreateCylinder("pipe", { height: h, diameter: d, tessellation: 7 }, scene); c.position.set(x, y0 + h / 2, z);
    const uv = c.getVerticesData("uv"), bank = Math.floor(patina()*4);
    for (let j=0;j<uv.length;j+=2) uv[j]=(bank+uv[j])/4;
    c.setVerticesData("uv",uv); K.put("pipeRanks",c);
    const m = mesh.CreatePlane("mouth", { width: d * 0.62, height: 0.09 + d * 0.25 }, scene); m.position.set(x, y0 + 0.5 + d, z + d / 2 + 0.012); m.rotation.y = Math.PI; K.put("pipeMouths",m);
    K.put("pew", K.box(null, d * 0.7, 0.05, 0.03, x, y0 + 0.42 + d, z + d / 2));                                                              // the lip under the mouth
  };
  [-4.7, 4.7].forEach((cx) => { for (let k = -3; k <= 3; k++) pipe(cx + k * 0.33, 12.25 + (k % 2 ? 0.04 : 0), 9.3, 6.9 - Math.abs(k) * 0.72, 0.28); for (let k = -2; k <= 2; k++) pipe(cx + k * 0.42, 11.75, 9.3, 7.5 - Math.abs(k) * 0.3, 0.2); });
  for (let k = -4; k <= 4; k++) pipe(k * 0.34, 13.45, 9.0, 3.4 + Math.abs(k) * 0.42, 0.26);                                                    // centre: a V, tallest at its edges
  for (let k = -3; k <= 3; k++) pipe(k * 0.42, 12.9, 9.0, 7.7 - Math.abs(k) * 0.55, 0.34);
  [-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) pipe(s * (2.05 + k * 0.27), 12.9, 8.89, 1.21 + k * 0.38, 0.17); });                        // low ranks between
  // its cables: off the back of each tower, over the loft's end and down the entry wall into a box in the floor
  [-1, 1].forEach((s) => {
    for (let k = 0; k < 5; k++) {
      const o = k * 0.13;
      const t = mesh.CreateTube("oc", { path: BABYLON.Curve3.CreateCatmullRomSpline([new V3(s * (5.9 - o), 8.4 + o, 11.2), new V3(s * (6.9 + o * 0.4), 8.5, 10.9), new V3(s * (7.55 + o * 0.3), 7.2, 10.5 + o), new V3(s * (7.6 - o * 0.5), 3.4, 10.35 + o), new V3(s * (7.5 - o), 0.5, 10.45 + o), new V3(s * (7.35 - o), 0.05, 10.8 + o)], 5, false).getPoints(), radius: 0.055 + (k % 2) * 0.03, tessellation: 5 }, scene);
      K.put("pew", t);
    }
    K.box("pew", 0.9, 0.3, 0.9, s * 7.2, 0.15, 10.9); K.box("pew", 1.1, 0.16, 0.5, s * 7.55, 4.6, 10.5);                                        // floor box; a strap on the wall
    for (let k = 0; k < 3; k++) K.put("pew", mesh.CreateTube("oc2", { path: BABYLON.Curve3.CreateCatmullRomSpline([new V3(s * (4.3 + k * 0.4), 16.95, 11.7), new V3(s * (4.35 + k * 0.4), 15.6 - k * 0.5, 11.9), new V3(s * (4.5 + k * 0.3), 15.0 - k * 0.5, 12.2 - k * 0.2)], 4, false).getPoints(), radius: 0.05, tessellation: 5 }, scene));
  });
  const organDust = new BABYLON.ParticleSystem("odust", 160, scene);
  { const gt = new BABYLON.DynamicTexture("odot", TEX.dot(), scene, false); gt.hasAlpha = true; gt.update(); organDust.particleTexture = gt; }
  organDust.emitter = new V3(0, 13, 12.6); organDust.minEmitBox = new V3(-5.6, -1.5, -0.6); organDust.maxEmitBox = new V3(5.6, 3, 1.2);
  organDust.color1 = new BABYLON.Color4(0.7, 0.76, 0.86, 0.5); organDust.color2 = new BABYLON.Color4(0.5, 0.56, 0.66, 0.35); organDust.colorDead = new BABYLON.Color4(0.3, 0.34, 0.4, 0);
  organDust.minSize = 0.03; organDust.maxSize = 0.09; organDust.minLifeTime = 4; organDust.maxLifeTime = 8; organDust.emitRate = 0;
  organDust.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD; organDust.gravity = new V3(0, -0.5, 0.05);
  organDust.direction1 = new V3(-0.15, -0.2, 0.1); organDust.direction2 = new V3(0.15, -0.6, 0.5); organDust.minEmitPower = 0.3; organDust.maxEmitPower = 0.8; organDust.updateSpeed = 0.016; organDust.start();
  const organH = halo(new C3(0.3, 0.35, 0.46), 15, 9, 0, 12, 13.6); organH.rotation.y = Math.PI; organH.visibility = 0;
  let noteT = -1;
  function sound(instant) {            // the one note: it holds about seven seconds and leaves the mouths faintly lit
    if (instant) { mouthM.alpha = 0.3; return; }
    noteT = 0; K.sfx("organ"); organDust.manualEmitCount = K.mobile ? 80 : 160; K.fx.kick = 0.12;
  }
  K.look({ x: 0, y: 12.5, z: 11.5, r: 24, up: 0.55, when: (x, y, z) => open && y > 0 && z < 31 && z > 11.6 });        // going back out, you see what sounded

  // Precast pews. Two deep transverse webs carry the cantilevered ends.
  // A single battered upstand leaves the sitter clear at seat height.
  K.part("pewCast", K.mat("pewCast", {
    tex: panels(514, { bands: 2, streaks: 8 }), color: new C3(.57,.62,.69),
    spec: new C3(.08,.09,.11), pow: 18
  }));
  const benches = [15.5, 18.5, 21.5, 24.5, 27.5];
  benches.forEach((z) => [-3.6, 3.6].forEach((x) => {
    // The second right pew turns back towards the door on the return visit.
    const facing = K.opts.returning && x > 0 && z === benches[1] ? -1 : 1;
    K.box("pewCast", 4.4, .18, .66, x, .46, z - .04*facing, 0, 2.2);
    for (const side of [-1, 1]) K.box("pewCast", .32, .37, .54, x + side * 1.9, .185, z, 0, 2.2);
    const back = mesh.CreateBox("pewBack", { width: 4.4, height: .48, depth: .14 }, scene);
    const pos = back.getVerticesData("position"), uv = [];
    for (let i = 0; i < pos.length; i += 3) {
      // Cast the rear face on a slope and leave a flat bearing on the slab.
      if (pos[i+1] > 0) pos[i+2] -= .07;
      uv.push((pos[i]+x+pos[i+2])/2.2, (pos[i+1]+.79+pos[i+2]+z)/2.2);
    }
    back.setVerticesData("position", pos);
    back.setVerticesData("uv", uv);
    const normals = [];
    BABYLON.VertexData.ComputeNormals(pos, back.getIndices(), normals);
    back.setVerticesData("normal", normals);
    back.position.set(x, .79, z - .3*facing);
    if (facing < 0) back.rotation.y = Math.PI;
    K.put("pewCast", back);
  }));

  // Cast the rib shadows onto the long side walls. All other faces sample
  // the white border. UVs stay independent of the concrete's repeating grain.
  function wallLight(wall) {
    const p=wall.getVerticesData("position"),n=wall.getVerticesData("normal"),uv=[];
    for(let i=0;i<p.length;i+=3){
      if(Math.abs(n[i])>.9 && Math.abs(p[i])>=5.95 && p[i+2]>=10)
        uv.push(.04+.92*(p[i+2]-10)/36,.04+.92*p[i+1]/16);
      else uv.push(.008,.008);
    }
    wall.setVerticesData("uv2",uv);
    // Snow bounce under the organ loft. Keep the altar light slot free.
    const colors = wall.getVerticesData("color");
    if (colors) {
      for (let i=0; i<p.length; i+=3) {
        const x=Math.abs(p[i]), y=p[i+1], z=p[i+2];
        if (z<10 || z>12.75 || y<0 || y>6.85 || x>4.15) continue;
        const bounce=(1-y/9)*(1-x/6)*(1-.16*(z-10));
        for (let c=0; c<3; c++) colors[i/3*4+c] *= 1+2.6*bounce;
      }
      wall.setVerticesData("color", colors);
    }
    const c=TEX.canvas(512,256),g=c.getContext("2d"),img=g.createImageData(512,256);
    const sat=t=>Math.min(1,Math.max(0,t)), rng=TEX.rng(885);
    for(let i=0;i<512;i++){
      const z=10+(i/512-.04)*36/.92, damp=rng()*.14;
      // Water collects at the two sill corners flanking each concrete pier.
      const joint=Math.abs(Math.abs((z-13.4)%6-3)-.4);
      const run=sat(1-joint/.56), length=run*(1.6+32*damp);
      for(let j=0;j<256;j++){
        const y=(1-j/256-.04)*16/.92, o=(j*512+i)*4;
        const projected=z+.21*(y-6);
        const rib=Math.abs(projected-(18.3+4*Math.max(0,Math.min(5,Math.round((projected-18.3)/4)))));
        const shadow=sat((1.06-rib)*6)*sat((y+1)/4);
        const base=sat(1-y/1.55), eave=sat(1-Math.abs(y-6)/2.6);
        const k=i<8?1:(1-.62*shadow)*(1-.48*eave)*(1-(.55+damp)*base)
          *(1-damp*sat(1-Math.abs(y-6)/4))*(.64+.36*sat((z-10)/3)*sat((44-z)/4));
        const fall=12.6-y;
        const stain=fall<0 || z<15 ? 0 : run*sat((length-fall)*2)*(.18+2.5*damp);
        const salt=stain*sat(1-Math.abs(length-fall-.48)*4);
        img.data.set([255*k*(1-stain+salt),255*k*(1-stain*1.12+salt),255*Math.pow(k,.84)*(1-stain*1.2+salt),255],o);
      }
    }
    g.putImageData(img,0,0);
    inner.lightmapTexture=K.dyn(c,true);inner.lightmapTexture.coordinatesIndex=1;
    inner.useLightmapAsShadowmap=true;
  }
  // One static lightmap for the nave paving. The second UV set is in world
  // metres so that both the procedural floor and its Blender override line up.
  function rake(floor) {
    const p = floor.getVerticesData("position"), uv = [];
    for (let i=0; i<p.length; i+=3) uv.push((p[i]+8)/16, (p[i+2]-10)/36);
    floor.setVerticesData("uv2",uv);
    const c=TEX.canvas(256,512), g=c.getContext("2d"), img=g.createImageData(256,512);
    const rng=TEX.rng(922), clamp=x=>Math.max(0,Math.min(1,x));
    for(let j=0; j<512; j++) for(let i=0; i<256; i++){
      const x=(i+.5)/16-8, z=46-(j+.5)*36/512, a=Math.abs(x);
      const dz=z-(15.5+3*Math.min(4,Math.max(0,Math.round((z-15.5)/3))));
      const seat=clamp((2.56-Math.abs(a-3.6))*3)*clamp((.86-Math.abs(dz-.09))*1.6);
      const foot=clamp(1.6-4.5*Math.hypot(Math.abs(a-3.6)-1.9,dz*.6));
      // Project the left clerestory's reveals down the shaft vector.
      const slot=(z-10.8-13.2*.22+6)%6;
      const slit=clamp((.57-Math.abs(x-1.72))*6)*clamp(Math.min(slot,5.2-slot)*6);
      const door=clamp((1.16-a)*7)*clamp((16-z)*.31);
      const k=(.59+.46*slit+.25*door+.05*rng())*(1-.71*seat)*(1-.84*foot)*clamp((7.3-a)*.6);
      let light=k;
      // A scalloped melt front and broken salt rim where the snow blows in.
      if(z<17.5 && a<2.45){
        const width=1.36+.62*clamp((z-11)/2)-.42*Math.max(0,z-13.1);
        const edge=width-a+.17*Math.sin(6*x+z)+.09*Math.cos(5*z-x)+.15*(rng()-.5);
        const wet=clamp(edge*12)*clamp((17.5-z)*2);
        const rim=clamp(1-Math.abs(edge)*11)*rng();
        light*=1-.43*wet+.6*rim;
      }
      const o=4*(j*256+i);
      img.data.set([246*light,251*light,255*light,255],o);
    }
    g.putImageData(img,0,0);
    const map=K.dyn(c,true); map.coordinatesIndex=1;
    paving.lightmapTexture=map; paving.useLightmapAsShadowmap=true;
    paving.diffuseColor.scaleInPlace(1.69);
    paving.specularColor.scaleInPlace(1.67);
  }
  // LIGHT through the clerestory: the sun is on the left side of the church, so the slit there lets six shafts in,
  // one between each pair of piers, down across the nave onto the benches and the floor right of the aisle. Dust
  // turns in them. (K.shaft, K.motes in world.js. Strength `k`: raise it for more, 0.2 is already a lot.)
  const naveShafts = [[10.8, 16], [16.8, 22], [22.8, 28], [28.8, 34], [34.8, 40], [40.8, 45]].map(([z0, z1], i) => K.shaft({
    name: "naveShaft", p: new V3(-6.2, 13.2, (z0 + z1) / 2), u: new V3(0, 0, (z1 - z0) / 2 - 0.15), v: new V3(0, 0.55, 0),
    d: new V3(0.6, -1, 0.22).normalize().scale(15.5), spread: 1.15, k: 0.115 }));
  K.motes(naveShafts, 170);

  // THE ONE IN THE BACK PEW. Nobody is in the church. Walk most of the way to the altar (past z 31) and, while you are
  // facing it, someone sits down in the back row, by the wall, facing the altar: you find them when you turn round.
  // They go the moment you look away and back, or if you come within 7 m of them, or if you look too long (the
  // lights stutter and the pew is empty). Once a visit. The model is `sitter` in blender/kit.blend (Sitter): sitting,
  // seat at the origin, feet 0.55 m below, facing Front (-Y); export models/sitter.glb, run tools/embed_assets.py.
  const SITX = -4.6, SITZ = 15.5, SITY = 0.55;                       // the back bench (benches[0]), left, by the wall
  let sitter;
  if (K.kit && K.kit.sitter && K.kit.sitter.sitter) { sitter = K.kit.sitter.sitter.clone("sitterM"); sitter.setEnabled(true); sitter.rotationQuaternion = null; }
  else { sitter = BABYLON.MeshBuilder.CreateBox("sitterM", { width: 0.45, height: 0.95, depth: 0.4 }, scene); sitter.position.y = 0.45; sitter.bakeCurrentTransformIntoVertices(); }
  sitter.material = K.mat("sitterCloth", { color: new C3(0.13, 0.14, 0.16), spec: new C3(0.05, 0.05, 0.06), pow: 8 });
  sitter.position.set(SITX, SITY, SITZ); sitter.isPickable = false; sitter.setEnabled(false);
  // Only the return monitor sees this second sitter. Its layer is outside
  // the gameplay camera mask, including during warm-up.
  if (K.opts.returning) K.pewView = merged => {
    const watcher = sitter.clone("pewWatcher");
    watcher.position.set(2.53,SITY,benches[1]-.04);
    watcher.rotation.y = Math.PI;
    watcher.layerMask = 0x10000000;
    watcher.material = K.glow("watcherCloth",new C3(.21,.25,.31));
    watcher.setEnabled(true);
    return [merged.nave,...inserts,merged.naveFloor,merged.pewCast,crossSlot,watcher];
  };
  const sit = { state: 0, seen: 0, away: 0 };                         // 0 not yet, 1 there, 2 gone
  function sitStep(dt, ctx) {
    if (sit.state === 2 || ctx.room !== 0 || open) { if (sit.state === 1) { sit.state = 2; sitter.setEnabled(false); } return; }
    const cam = scene.activeCamera, e = ctx.eye;
    if (sit.state === 0) {
      if (e.z > 31 && e.y > -1 && !cam.isInFrustum(sitter)) { sit.state = 1; sitter.setEnabled(true); }      // only ever sits down unseen
      return;
    }
    const inView = cam.isInFrustum(sitter), d = Math.hypot(e.x - SITX, e.z - SITZ);
    const gone = () => { sit.state = 2; sitter.setEnabled(false); };
    if (inView) {
      if (!sit.seen) K.sfx("creak");                                  // the bench takes a weight, very quietly, the first time you see them
      sit.seen += dt; sit.away = 0;
      if (d < 7 || sit.seen > 7) {                                   // too close, or too long: the light goes for a moment, and when it comes back they are not there
        K.fx.kick = Math.max(K.fx.kick, 0.3); K.sfx("static"); naveShafts.forEach((q) => (q.dim = 0)); gone();
        setTimeout(() => naveShafts.forEach((q) => (q.dim = 0.4)), 350); setTimeout(() => naveShafts.forEach((q) => (q.dim = 1)), 900);
      }
    } else if (sit.seen > 0.3) { sit.away += dt; if (sit.away > 0.2) gone(); }                               // you looked away: they are gone when you look back
  }

  // THE HYMN BOARD, left of the symbol: a split-flap board. It stands at 00 / 00 until you come in through the door;
  // then each digit rattles round to its number, one after the other (`flipTo`). A wrong code sends them all round again.
  const hb = TEX.canvas(48, 64), hg = hb.getContext("2d");
  // digits drawn as 3 x 5 blocks, so they read at any resolution and need no font
  const FONT = { 0: "75557", 1: "22222", 2: "71747", 3: "71717", 4: "55711", 5: "74717", 6: "74757", 7: "71111", 8: "75757", 9: "75717" };
  const flaps = [...CODE].map((ch) => ({ cur: /\d/.test(ch) ? "0" : ch, from: "0", left: 0, wait: 0, t: 0, half: 0 }));
  const glyph = (ch, x, y, y0, y1) => { hg.save(); hg.beginPath(); hg.rect(x - 1, y + y0, 14, y1 - y0); hg.clip(); [...(FONT[ch] || FONT[0])].forEach((row, j) => { for (let i = 0; i < 3; i++) if (+row & (4 >> i)) hg.fillRect(x + i * 4, y + j * 4, 4, 4); }); hg.restore(); };
  function drawBoard() {
    hg.fillStyle = "#07080a"; hg.fillRect(0, 0, 48, 64); hg.strokeStyle = "#3a3f4a"; hg.lineWidth = 1; hg.strokeRect(1.5, 1.5, 45, 61);
    hg.fillStyle = "#59616f"; hg.fillRect(8, 6, 32, 1);
    flaps.forEach((f, n) => {
      const half = Math.ceil(CODE.length / 2), x = 8 + (n % half) * 18, y = n < half ? 13 : 39;
      hg.fillStyle = "#0e1117"; hg.fillRect(x - 2, y - 2, 16, 24);                                // the card
      hg.fillStyle = f.left > 0 ? "#aeb6c4" : "#e6ecf6";
      if (f.half > 0) { glyph(f.cur, x, y, 0, 10); glyph(f.from, x, y, 10, 20); hg.fillStyle = "rgba(0,0,0,0.55)"; hg.fillRect(x - 2, y + 10, 16, 4); }   // the top leaf has fallen, the bottom one hasn't yet
      else glyph(f.cur, x, y, 0, 20);
      hg.fillStyle = "#07080a"; hg.fillRect(x - 2, y + 10, 16, 1);                               // the hinge
    });
    hbT.update();
  }
  let flipped = false, flapSnd = 0;
  function flipTo(instant) {
    flipped = true;
    flaps.forEach((f, n) => { const tgt = CODE[n]; if (!/\d/.test(tgt)) return; if (instant) { f.cur = tgt; f.left = 0; f.half = 0; return; } f.left = ((+tgt - +f.cur + 10) % 10) + 10; f.wait = n * 0.34; });
    drawBoard();
  }
  function boardStep(dt) {
    let dirty = false; flapSnd -= dt;
    flaps.forEach((f) => {
      if (f.half > 0) { f.half -= dt; if (f.half <= 0) dirty = true; }
      if (f.left <= 0) return;
      if (f.wait > 0) { f.wait -= dt; return; }
      f.t += dt; if (f.t < 0.07 + (f.left < 4 ? (4 - f.left) * 0.035 : 0)) return;                // the last few fall slower
      f.t = 0; f.from = f.cur; f.cur = String((+f.cur + 1) % 10); f.left--; f.half = 0.035; dirty = true;
      if (flapSnd <= 0) { flapSnd = 0.045; K.sfx("flap"); }
    });
    if (dirty) drawBoard();
  }
  const hbT = K.dyn(hb), boardM = K.glow("hymns", C3.Black()); boardM.emissiveTexture = hbT;
  glowPlane(1.2, 1.6, -4.2, 2.5, 43.96, 0, boardM); drawBoard();

  // ---------------- walking ----------------
  let open = false;
  // The bank begins at -36. The raked tower feet project 5.9 m from
  // the side walls, with room to walk into the recesses between them.
  const low = K.W(-22.65,22.65,-36,SZ0,LOW);
  K.W(-SX+.2,SX-.2,SZ0,SZ1,LOW,0,"z");
  K.W(-22.65,-SX-.8,SZ0+.4,SZ1,0);
  K.W(SX+.8,22.65,SZ0+.4,SZ1,0);
  const fore = K.W(-22.65,22.65,SZ1,9,0);
  K.blocker((x,z,y)=>y>=LOW && y<=0 && Math.abs(x)>16.8 &&
    ((z>-21.7 && z<-16.3) || (z> .3 && z<3.3)));
  // Keep the centreline clear and stop at the backs of both galleries.
  for(const s of [-1,1]){
    const block=(a,b,z)=>K.hole(fore,{x0:s<0?-b:a,x1:s<0?-a:b,z0:z,z1:9.1});
    block(.97,3,6.05);block(2.69,4.35,3.33);block(4,10.8,3.86);block(10.5,12.25,3.33);
    // Recessed back wall and split gallery piers, with shoulder clearance.
    block(12,23,8.42);
    for(const u of [13,17.5,22])block(u-1.07,u+1.07,5.64);
  }
  posts.forEach(([x, z]) => K.hole(low, { x0: x - 0.4, x1: x + 0.4, z0: z - 0.4, z1: z + 0.4 }));
  K.W(-0.95, 0.95, 8.8, 11.4, 0);
  const nave = K.W(-6.6, 6.6, 11.2, 33, 0);
  [-1, 1].forEach((q) => K.hole(nave, { x0: q < 0 ? -4.25 : 1.8, x1: q < 0 ? -1.8 : 4.25, z0: 11.1, z1: 12.85 }));      // the narthex's side bays
  benches.forEach((z) => [-1, 1].forEach((s) => K.hole(nave, { x0: s < 0 ? -6.0 : 1.2, x1: s < 0 ? -1.2 : 6.0, z0: z - 0.45, z1: z + 0.45 })));
  K.W(-6.6, 6.6, 33, 33.35, 0.15);
  const dais = K.W(-6.6, 6.6, 33.35, 43.6, 0.3);
  K.hole(dais, { x0: -1.9, x1: 1.9, z0: 34.9, z1: 36.7 });
  K.hole(dais, { x0: -OX, x1: OX, z0: OZ0, z1: HZ0, when: () => open });
  K.hole(dais, { x0: -HX, x1: HX, z0: HZ0 - 0.001, z1: HZ1, when: () => open });
  K.W(-1.2, 1.2, Z_END, HZ0, Y_END, HY, "z", () => open);                                      // the flight, from the landing down
  // the head, stepped: landing, first tread round it, second tread round that (each cut out of the next)
  const hLand = { x0: -OX, x1: OX, z0: HZ0, z1: OZ1 }, hR1 = { x0: -OX - HT, x1: OX + HT, z0: HZ0, z1: OZ1 + HT };
  K.W(hLand.x0, hLand.x1, hLand.z0, hLand.z1, HY, null, null, () => open);
  K.hole(K.W(hR1.x0, hR1.x1, hR1.z0, hR1.z1, HY + RISE, null, null, () => open), hLand);
  K.hole(K.W(-HX, HX, HZ0, HZ1, HY + 2 * RISE, null, null, () => open), hR1);

  // where the view goes by itself: the two symbols, the hymn board, the terminal
  // Outside the view is scripted by where you stand (it must be first in this list). Level for the first few steps;
  // then it lifts to the symbol; it comes back down, slowly, well before the stair, and stays level up the steps,
  // across the porch and through the door. Nothing else may tip it out here.
  K.look({ when: (x, y, z) => y > -4 && z < 11.6, p: (x, y, z) => { const sm = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }; return -(.205 + .135 * sm(-27, -21.5, z)) * (1 - sm(-16, -8, z)); } });
  // (v16: the glance up at the inner symbol as you reached the door is gone. The view stays level from the top of the
  // steps until you are inside; the lens does the work there instead: see K.lens below.)
  K.look({ x: 0, y: -1.3, z: 40.2, r: 10, arc: 2.3, when: (x, y, z) => open && y > 1.3 && z > 33.4 });            // the stair head, from anywhere on the dais once the floor is open: the view tips down into it as you come round the altar
  K.look({ x: -4.2, y: 2.5, z: 44, r: 6, when: (x, y, z) => y > 0 && !open });
  K.look({ x: 0, y: 1.85, z: 35.6, r: 4.5, when: (x, y, z) => y > 0 && z < 35.5 && !open });

  function openLid(instant) {
    if (open && !instant) return;
    open = true; drawScreen(0); if (instant) { flipTo(true); termT = 2; termK = 1; faceT.level = 1; }
    const slide = (k) => { const e = K.ease(k); leaves.forEach((l, i) => (l.position.x = leafW[i] * (0.5 + 1.02 * e))); daisGlow.forEach((h) => (h.visibility = 1 - e)); stairGlow.visibility = e; };
    if (instant) { sound(true); return slide(1); }
    sound(false); setTimeout(() => K.sfx("stone"), 1500);            // the note first; the floor answers it
    K.tween(1.5, () => {}, () => K.tween(2.6, slide, () => K.solved(0, S.lines && S.lines.grate)));
  }

  // ---------------- the terminal ----------------
  // One drawing for both the panel and the face of the thing on the altar. Tap the keys or type: digits,
  // Backspace, C to clear. Layout, top to bottom: mark + lamps, hooded screen, one lamp per digit, keys, vents.
  let entry = "", bad = "", badT = 0, pressI = -1, pressT = 0;
  const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "<"];
  const keyRect = (i) => ({ x: 17 + (i % 3) * 50, y: 132 + Math.floor(i / 3) * 31, w: 42, h: 24 });
  function drawKey(g, k, r, down) {
    const o = PANEL.key(g, r.x, r.y, r.w, r.h, down);
    const c = down ? PANEL.green : k === "C" || k === "<" ? PANEL.dim : "#c5d0e0";
    if (k === "<") {
      g.fillStyle = c;
      for (let j = 0; j < 5; j++) g.fillRect(r.x + 15 + j*2, r.y + 11 + o - j, 2, 2 + j*2);
      g.fillRect(r.x + 23, r.y + 10 + o, 6, 4);
    } else PANEL.glyphs(g, k, r.x + 17, r.y + 5 + o, 3, c);
  }
  // The altar keys share a sheet with the same legends as the close-up.
  // Narrow each crown, leaving a sloping skirt that enters the socket.
  const keySheet = TEX.canvas(176, 128), keyInk = keySheet.getContext("2d");
  keyInk.fillStyle = "#141a24"; keyInk.fillRect(0, 0, 176, 128);
  const keyMat = K.glow("hymnalKeys", C3.Black()), pitch = TW / 176;
  const caps = KEYS.map((k, i) => {
    const r = keyRect(i), top = r.y - 128;
    drawKey(keyInk, k, { ...r, y: top }, false);
    const cap = tPart(r.w*pitch, r.h*pitch, .032, (r.x+r.w/2-88)*pitch,
      (272-r.y-r.h/2)*pitch, -.018, keyMat);
    cap.name = "hymnalKey" + k;
    const pos = cap.getVerticesData("position"), normal = cap.getVerticesData("normal"), uv = [];
    for (let j = 0; j < pos.length; j += 3) {
      if (normal[j+2] < -.9) {
        const x = r.x + (pos[j] < 0 ? .5 : r.w-.5);
        const y = top + (pos[j+1] > 0 ? .5 : r.h-.5);
        uv.push(x/176, 1-y/128);
      } else uv.push(.01, .5);
      if (pos[j+2] < 0) { pos[j] *= .94; pos[j+1] *= .9; }
    }
    BABYLON.VertexData.ComputeNormals(pos, cap.getIndices(), normal);
    cap.setVerticesData("normal", normal);
    cap.setVerticesData("position", pos);
    cap.setVerticesData("uv", uv);
    return cap;
  });
  keyMat.emissiveTexture = K.dyn(keySheet);
  function releaseKey() {
    if (pressI >= 0) caps[pressI].position.z = -.018;
    pressI = -1;
  }
  function press(i) {
    if (i < 0 || open) return null;
    releaseKey();
    pressI = i; pressT = performance.now();
    if (!quiet?.matches) caps[i].position.z += .014;
    const k = KEYS[i];
    let res;
    if (k === "C") entry = ""; else if (k === "<") entry = entry.slice(0, -1); else if (entry.length < CODE.length) entry += k;
    if (entry.length < CODE.length) res = { sfx: "click" };
    else if (entry === CODE) { openLid(false); res = { sfx: "power", close: 1.1 }; }
    else { bad = entry; badT = performance.now() + 1100; entry = ""; res = { sfx: "clank", glitch: true }; flipTo(false); }   // wrong: the board goes round again
    drawScreen(performance.now() / 1000);
    return res;
  }
  const QX = 16, QY = 30, QW = 144, QH = 76;                      // the screen
  const terminal = {
    title: "TERMINAL", w: 176, h: 272,
    draw(g, t, onAltar) {
      const now = performance.now(), wrong = now < badT, G = "#8dffc0", GD = "#2f9c68";
      PANEL.plate(g, 176, 272);
      // head: the mark, the name, a mains lamp and a state lamp
      PANEL.mark(g, 17, 10, 2, PANEL.steel); PANEL.label(g, "HYMNAL", 28, 16);
      PANEL.led(g, 141, 13, true, "#3fae78"); PANEL.led(g, 153, 13, open || wrong, wrong ? PANEL.red : PANEL.green);
      // the hood's shadow, then the glass
      g.fillStyle = "#04060a"; g.fillRect(QX - 6, QY - 6, QW + 12, 4); g.fillStyle = "#2b3546"; g.fillRect(QX - 6, QY - 7, QW + 12, 1);
      PANEL.well(g, QX, QY, QW, QH, "screen");
      if (open) {
        PANEL.mark(g, QX + 60, QY + 7, 8, "#b6ffd6", 13);
        PANEL.label(g, "OPEN", QX + QW / 2, QY + 64, { align: "center", color: G });
      } else {
        PANEL.label(g, "HYMN NO.", QX + 6, QY + 9, { color: GD });
        PANEL.label(g, wrong ? "NO" : entry.length ? "" : "ENTER", QX + QW - 6, QY + 9, { align: "right", color: wrong ? G : (t % 1.6 < 1.1 ? GD : "#124a30") });
        g.fillStyle = "#124a30"; g.fillRect(QX + 4, QY + 16, QW - 8, 1);
        for (let n = 0; n < CODE.length; n++) {
          const x = QX + 15 + n * 32, shown = wrong ? bad[n] : entry[n];
          if (shown != null && !(wrong && (now >> 7) & 1)) PANEL.glyphs(g, shown, x, QY + 25, 6, wrong ? "#3fae78" : G);
          g.fillStyle = !wrong && n === entry.length && t % 1 < 0.5 ? G : "#1d6b46"; g.fillRect(x, QY + 62, 18, 2);
        }
      }
      PANEL.glass(g, QX, QY, QW, QH);
      // the sill: one lamp for each digit keyed
      g.fillStyle = "#04060a"; g.fillRect(12, 113, 152, 1); g.fillStyle = "#222b39"; g.fillRect(12, 114, 152, 1);
      for (let n = 0; n < CODE.length; n++) PANEL.led(g, QX + 21 + n * 32, 119, open || (wrong ? !((now >> 7) & 1) : n < entry.length), wrong ? PANEL.red : PANEL.green);
      KEYS.forEach((k, i) => {
        const r = keyRect(i);
        if (onAltar) {
          g.fillStyle = "#05070a";
          g.fillRect(r.x-2, r.y-1, r.w+4, r.h+4);
        } else drawKey(g, k, r, i === pressI && now - pressT < 150);
      });
      PANEL.vents(g, 67, 257, 9);
    },
    tap(x, y) { return press(KEYS.findIndex((k, i) => { const r = keyRect(i); return x >= r.x - 3 && x <= r.x + r.w + 3 && y >= r.y - 3 && y <= r.y + r.h + 4; })); },
    key(k) { return press(KEYS.indexOf(k === "Backspace" ? "<" : k === "Delete" || k === "c" || k === "C" ? "C" : k)); },
  };

  // ---------------- birds off the tower ----------------
  const birds = [], birdM = K.glow("birdM", new C3(0.02, 0.02, 0.03));
  function flock() {
    for (let i = 0; i < 22; i++) {
      const b = mesh.CreatePlane("bird", { width: 0.9, height: 0.25 }, scene);
      b.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL; b.material = birdM; b.isPickable = false;
      b.position.set(16.2 + (D() - 0.5) * 3, 34 + D() * 3, 6 + (D() - 0.5) * 5);
      birds.push({ b, v: new V3((D() - 0.5) * 10, 3 + D() * 5, (D() - 0.7) * 10), ph: D() * 6, t: 0 });
    }
  }

  // THE LENS (focal length; main.js eases between them). Long in the porch so the door frames the symbol; wide in the
  // nave for its height; long again on the stair so the tunnel closes round you.
  // (v31: the long lens in the porch and the wide one in the nave are gone: the change read as a glitch, not a room opening.)
  K.lens({ when: (x, y, z) => y > CEIL_STAIR && Math.abs(x) < 1.7 && z < 42.4 && y < 0.3 - (42.4 - z) * (RISE / RUN) + 3.2 && y < 1.2, f: 0.84 });

  let crossL = null, padL = null, topL = null, acc = 0, termK = 0, termT = -1;
  return {
    spawn: { x: 0.5, y: LOW, z: -31, a: 0, pitch: -.205 },
    kinds: {
      pad: () => ({ panel: "terminal" }),
      lid: () => (open ? null : { sfx: "thump", line: S.locked && S.locked[0] }),
    },
    empty: (ctx) => (ctx.eye.z < 9 ? (flock(), { sfx: "wings" }) : null),
    panels: { terminal },
    lights(merged) {
      if(merged.nave) wallLight(merged.nave);
      if(merged.naveFloor) rake(merged.naveFloor);
      const out = [merged.church, merged.plaza, ...doorLeaves].filter(Boolean);
      const inn = [merged.nave, ...inserts, merged.naveFloor, merged.pew, merged.pewCast, merged.stair, merged.pipeRanks, merged.loftCast, merged.windChests, altar, sitter, ...termParts, ...leaves].filter(Boolean);
      // outside: dim blue from the sky, a cold rim from the glow behind, a breath of fill so the front has form
      K.hemi("cOut", new C3(0.76, 0.85, 0.85), new C3(0.41, 0.48, 0.51), 1.0, out);
      const rim = new BABYLON.DirectionalLight("cRim", new V3(-0.25, -0.3, -0.92), scene);
      rim.intensity = 0.45; rim.diffuse = new C3(0.75, 0.84, 1); rim.specular = new C3(0.8, 0.88, 1); rim.includedOnlyMeshes = out;
      const fill = new BABYLON.DirectionalLight("cFill", new V3(0.45, -0.5, 0.74), scene);
      fill.intensity = 0.3; fill.diffuse = new C3(0.4, 0.5, 0.75); fill.specular = C3.Black(); fill.includedOnlyMeshes = out;
      const door = new BABYLON.PointLight("cDoor", new V3(0, 5.2, 6.4), scene);
      door.diffuse = new C3(0.7, 0.8, 1); door.specular = new C3(0.6, 0.7, 0.9); door.intensity = 1.1; door.range = 15; door.includedOnlyMeshes = [merged.church, merged.plaza].filter(Boolean);
      // inside: almost nothing, then the symbol
      K.hemi("cIn", new C3(0.15, 0.19, 0.3), new C3(0.035, 0.045, 0.075), 0.59, inn);
      crossL = new BABYLON.PointLight("cCross", new V3(0, 7.5, 42.2), scene);
      crossL.diffuse = new C3(0.82, 0.9, 1); crossL.specular = new C3(0.9, 0.95, 1); crossL.intensity = 1.93; crossL.range = 46; crossL.includedOnlyMeshes = inn;
      const top = topL = new BABYLON.DirectionalLight("cTop", new V3(0, -1, 0.1), scene);
      top.intensity = 0.26; top.diffuse = new C3(0.6, 0.68, 0.85); top.specular = C3.Black(); top.includedOnlyMeshes = inn;
      padL = new BABYLON.PointLight("cPad", new V3(0, 2.05, 35.0), scene);
      padL.diffuse = GREEN; padL.specular = GREEN; padL.intensity = 0.7; padL.range = 6; padL.includedOnlyMeshes = inn;
      drawScreen(0);
    },
    update(dt, t, ctx) {
      for (let i = birds.length - 1; i >= 0; i--) { const b = birds[i]; b.t += dt; b.b.position.addInPlace(b.v.scale(dt)); b.b.scaling.y = 0.4 + Math.abs(Math.sin(t * 12 + b.ph)); if (b.t > 7) { b.b.dispose(); birds.splice(i, 1); } }
      if (open) stairLights(dt, ctx.eye);
      // THE TREMOR, a third of the way down the stair: something very heavy shifts below. The tunnel shakes, dust comes
      // out of the ceiling joints ahead of you and every light stutters.
      K.once("tremor", open && ctx.eye.y < stepY(46) + 1.65 && ctx.eye.y > CEIL_STAIR && Math.abs(ctx.eye.x) < 1.6 && ctx.eye.z < 30, () => { quakeT = 1.5; K.fx.shake = 0.7; K.sfx("low"); K.sfx("crash"); K.dustFall(0, ctx.eye.y + 0.6, ctx.eye.z - 4.5, 50, 0.9, -1.2); setTimeout(() => K.dustFall(0, ctx.eye.y - 1.2, ctx.eye.z - 9, 40, 0.9, -1.2), 500); });
      // v40: no doors: the chapel stands open always (shutStep is not run, and the loop shuts nothing)
      sitStep(dt, ctx);
      K.once("loftSettles", !open && ctx.room===0 && ctx.eye.z>22 && ctx.eye.z<25, () => K.sfx("settle"));
      const ez = ctx.eye.z, nearDoor = ctx.room === 0 && ez > -14 && ez < 36 && ctx.eye.y > -2;
      driftStep(dt, ctx);
      gust.emitRate = nearDoor && shutK < 0.5 && K.fx.snow ? (K.mobile ? 22 : 45) * (0.35 + Math.max(0, Math.sin(t * 0.43) + Math.sin(t * 1.13) * 0.6) * 1.1) : 0;
      if (looped && (doorK > 0 || (ez > 3.2 && ctx.room === 0 && ctx.eye.y > -1))) { if (!doorK) K.sfx("stone"); doorK = Math.min(1, doorK + dt / 3.2); setDoor(doorK); if (doorK >= 1) { looped = false; doorLeaves.forEach((m) => m.setEnabled(false)); } }
      if (K.fx.snow !== snowWas) { snowWas = K.fx.snow; if (snowWas) snow.diffuseColor.set(0.96, 0.98, 1); else snow.diffuseColor.set(0.4, 0.43, 0.48); }      // FOG: the white ground goes to bare wet concrete
      if (ctx.room !== 0) return;
      // the approach lamps: on when you are within reach of them, out again once you are well past
      const outside = ez < 9.6 && ctx.eye.y > -2;
      
      lampRows.forEach((r) => {
        const want = outside && ez > r.z - 9.5 && ez < r.z + 13 && entered(t);
        if (want !== r.on) { r.on = want; r.ft = 0.5; K.sfx("relay"); }
        let k = r.on ? 1 : 0; if (r.ft > 0) { r.ft -= dt; k = Math.random() < 0.5 ? 1 : 0.15; }
        if (k !== r.k) { r.k = k; r.m.emissiveColor.set(0.86 * k, 0.92 * k, k); r.hs.forEach((h) => (h.visibility = k)); }
      });
      // the terminal is dark until you are half way down the nave; then it finds you
      if (termT < 0 && ez > 22 && ctx.eye.y > 0) { termT = 0; K.sfx("power"); }
      if (termT >= 0 && termT < 1.2) { termT += dt; termK = termT >= 1.2 || Math.random() < termT ? 1 : 0.1; faceT.level = termK; }
      if (!flipped && ez > 11.5 && ctx.eye.y > 0) flipTo(false);                                // the board wakes as you come through the door
      boardStep(dt);
      if (noteT >= 0 && noteT < 9) { noteT += dt; const k = Math.min(1, noteT / 1.2) * (noteT < 6 ? 1 : Math.max(0.3, 1 - (noteT - 6) / 3 * 0.7)); mouthM.alpha = k * (0.9 + Math.sin(t * 31) * 0.1); organH.visibility = k * 0.8; }
      const breathe = 0.93 + Math.sin(t * 0.5) * 0.07;                                         // the light behind the symbol drifts, never cuts out
      crossH.forEach((h) => (h.visibility = breathe));
      if (crossL) crossL.intensity = 1.93 * breathe;
      const hum = 0.85 + Math.sin(t * 7) * 0.05 + (Math.random() < 0.02 ? -0.2 : 0);
      padH.visibility = hum * termK; if (padL) padL.intensity = 0.7 * hum * termK;
      if (pressI >= 0 && performance.now() - pressT >= 150) releaseKey();
      acc += dt; if (acc > (performance.now() < badT + 300 ? 0.08 : 0.25)) { acc = 0; drawScreen(t); }
    },
    solve: openLid,
    answers: { code: CODE },
  };
});
