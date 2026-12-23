/* 04 HALL: the ending. One long pale nave, wading depth, and her at the far end under a symbol of light.
   LOOK (Tange's cathedral): the side walls step inward as they rise. The chapel symbol spans the ceiling
   in strips of daylight. Dark blades stand out of both
   walls, each reaching further in than the last, so the whole room closes on her and on the red line behind her.
   NO PUZZLE. Walk toward her. Dead screens on tall plinths stand close either side of the way, an avenue, and
   wake green as you pass. The blades light red beyond the third bay. A SIGNAL builds as you walk: static over the whole view and in the sound (K.fx.noise),
   light at the door, heavy near her. At WAKE m it cuts dead: silence, one beat of black, then her screen plays
   (SITE.video when hosted, the breathing symbol otherwise) and every screen in the room takes up her film, in a
   wave from her back to the door. Closer still (OPEN m) the red line opens: the ceiling symbol dims,
   rings go out over the water, the air turns
   faintly red (K.fx.red). Walk into the red, or tap it: the ending (K.secret). She turns to watch you. */
BETH_ROOM(3, function (K) {
  const { scene, S, R, V3, C3 } = K, mesh = BABYLON.MeshBuilder;
  const HF = -56.3, WL = -55.9, Z0 = 46, Z1 = 170, CE = -12, XO = 26;
  const BZ = 150, WAKE = 36, OPEN = 17, LIFT = 4.6, BAY = 13;   // BAY: blades and screens repeat every 13 m; LIFT: how far she rises                    // where she stands; how near before her screen plays, and before the red opens
  const wallM = K.mat("hallC", { tex: K.panels(71, { bands: 4, streaks: 18 }), color: new C3(0.8, 0.86, 1), spec: new C3(0.08, 0.09, 0.11), pow: 22 });
  const massM = K.mat("hallMass", { tex: K.panels(73, { bands: 2, streaks: 6 }), color: new C3(0.4, 0.45, 0.58), spec: new C3(0.3, 0.33, 0.4), pow: 46 });
  // The legacy hallMass import predates the sockets. Keep their bearings
  // independent, with the same concrete and Hall lighting.

  K.part("hall", wallM); K.part("hallMass", massM); K.part("hallCab", K.dark);
  K.propLight(3, { amb: [0.5, 0.53, 0.6], sun: { d: [0, -1, 0.12], c: [0.3, 0.32, 0.36] } });
  const slab = (...a) => K.slab("hall", ...a), mass = (...a) => K.slab("hallMass", ...a);

  // ---------------- the shell: walls that step inward as they rise ----------------
  slab(-XO, XO, HF - 1, HF, Z0, Z1);
  const LV = 5, LH = (CE - HF) / LV, inner = (i) => 24 - i * 3;
  for (let i = 0; i < LV; i++) [-1, 1].forEach((s) => slab(s < 0 ? -XO : inner(i), s < 0 ? -inner(i) : XO, HF + LH * i, HF + LH * (i + 1), Z0, Z1));
  slab(-XO, XO, HF - 1, CE, Z1, Z1 + 1);
  slab(-XO, -3, HF - 1, CE, Z0 - 1, Z0); slab(3, XO, HF - 1, CE, Z0 - 1, Z0); slab(-3, 3, -50, CE, Z0 - 1, Z0);
  slab(-XO, XO, CE, CE + 1, Z0 - 1, Z1 + 1);
  const floor = K.W(-23.4, 23.4, 47.5, 169.5, HF);

  // the blades: nine pairs, each reaching further in than the one before
  const FINS = [];
  for (let i = 0; i < 9; i++) {
    const z = 58 + 13 * i, x = 19 - 1.3 * i; FINS.push({ z, x });
    [-1, 1].forEach((s) => {
      mass(s < 0 ? -XO : x, s < 0 ? -x : XO, HF, CE, z - 0.6, z + 0.6);
      mass(s < 0 ? -x - 1.4 : x - 0.4, s < 0 ? -x + 0.4 : x + 1.4, HF, WL + 0.5, z - 1, z + 1);                 // its foot, just out of the water
      K.hole(floor, s < 0 ? { x0: -XO, x1: -x + 0.55, z0: z - 1.15, z1: z + 1.15 } : { x0: x - 0.55, x1: XO, z0: z - 1.15, z1: z + 1.15 });
    });
  }
  // red up the inner face of every blade, starting beyond the third pair (finRed, lit pair by pair, from her back to the door)
  const finRed = FINS.map((f, i) => {
    const m = K.glow("finRed" + i, new C3(0.95, 0.12, 0.08)); m.alpha = 0; m.backFaceCulling = false; m.fogEnabled = false;
    [-1, 1].forEach((s) => { const p = mesh.CreatePlane("finRed", { width: 1.0, height: CE - HF }, scene); /* the whole inner face of the blade (1.2 m) */ p.position.set(s * (f.x - 0.12), (CE + HF) / 2, f.z); p.rotation.y = s * Math.PI / 2; p.material = m; p.isPickable = false;
      const q = mesh.CreatePlane("finRedF", { width: 1.3, height: CE - HF }, scene); q.position.set(s * (f.x + 0.75), (CE + HF) / 2, f.z - 0.63); q.material = m; q.isPickable = false;   /* and a band up its face toward the door, the face you see as you walk */
    });
    return m;
  });

  // A paired backplane cast into the end wall. Its tracks use the wall's
  // second UV set so the aggregate still shows through the recesses.
  function backplane(wall) {
    const map = TEX.canvas(256, 256), g = map.getContext("2d"), rand = TEX.rng(719);
    const pos = wall.getVerticesData("position"), normals = wall.getVerticesData("normal"), uv = [];
    for (let i=0; i<pos.length; i+=3) {
      if (Math.abs(pos[i+2]-Z1)<.01 && Math.abs(normals[i+2])>.9)
        uv.push(.5+pos[i]/32, (pos[i+1]-WL)/32);
      else uv.push(.01,.01);
    }
    wall.setVerticesData("uv2",uv);
    g.fillStyle = "#fff"; g.fillRect(0,0,256,256);
    for (const side of [-1,1]) {
      g.save(); g.translate(128,256); g.scale(side,-1);
      // Eight pixels per metre. Route the traces out from the two socket roots.
      const feed = side<0 ? 86 : 104;
      for (let j=0; j<6; j++) {
        const y=feed+5*j, x=34+5*j, end=j<3?18+j*5:205+8*j;
        const bend=j<3?-12:12;
        g.beginPath(); g.moveTo(16,y); g.lineTo(x,y);
        g.lineTo(x+12,y+bend); g.lineTo(x+12,end);
        g.lineWidth=3; g.strokeStyle="#373e43"; g.stroke();
        g.lineWidth=1; g.strokeStyle="#b9b1a1"; g.stroke();
        g.fillStyle="#454649"; g.fillRect(x+9,end-3,6,6);
        g.fillStyle="#bebba8"; g.fillRect(x+11,end-1,2,2);
      }
      // Recessed banks below each bearing, tied to the lower traces by
      // stepped copper buses. Leave the red centre seam uninterrupted.
      for(let j=0;j<4;j++){
        const y=24+j*12, x=14+j*2;
        g.fillStyle="#494e51"; g.fillRect(x,y,23,9);
        g.fillStyle="#191f24"; g.fillRect(x+1,y+1,21,7);
        g.fillStyle="#86847b"; g.fillRect(x+1,y+8,21,1);
        for(let k=0;k<6;k++){
          g.fillStyle=k===j?"#b7a683":"#696e6b";
          g.fillRect(x+3+k*3,y+2,1,5);
        }
        g.strokeStyle="#535958"; g.lineWidth=2;
        g.beginPath(); g.moveTo(x+23,y+4); g.lineTo(44+j*2,y+4);
        g.lineTo(46+j*2,y+6); g.stroke();
      }
      // A pair of heavy rails from the submerged base to the socket plate.
      for(const x of [9,12]){
        g.fillStyle="#3a4044"; g.fillRect(x,3,2,feed-3);
        g.fillStyle="#a09884"; g.fillRect(x,3,1,feed-3);
      }
      for(let j=0;j<3;j++){
        const x=26+5*j, y=feed-20;
        g.fillStyle="#37393b"; g.fillRect(x,y,3,20);
        g.fillStyle="#aaa28e"; g.fillRect(x+1,y,1,20);
        g.fillStyle="#272d31"; g.fillRect(x-1,y-2,5,5);
        g.fillStyle="#aea68e"; g.fillRect(x,y-1,3,3);
      }
      // Socket buses, contact pads and plated holes. Keep the exit stripe clear.
      for(let j=0;j<4;j++){
        const x=9+4*j, y=feed+28+j*5;
        g.strokeStyle="#4e5255"; g.lineWidth=2;
        g.beginPath(); g.moveTo(x,feed+6); g.lineTo(x,y);
        g.lineTo(x+8,y+8); g.lineTo(x+8,210+j*6); g.stroke();
        g.fillStyle="#424142"; g.fillRect(x+6,209+j*6,5,6);
        g.fillStyle="#aaa495"; g.fillRect(x+7,211+j*6,3,2);
      }
      for(const [x,y] of [[11,75],[34,145],[13,183]]) {
        g.fillStyle="#35383b"; g.fillRect(x,y,11,16);
        g.fillStyle="#84827d"; g.fillRect(x+2,y+2,7,12);
        for(let j=0;j<5;j++) for(const dx of [-2,10]){
          g.fillStyle="#b3aba0"; g.fillRect(x+dx,y+1+j*3,3,1);
        }
      }
      for(let y=12;y<230;y+=9){
        g.fillStyle="#58544f"; g.fillRect(6,y,2,3);
        g.fillStyle="#bdb6a3"; g.fillRect(6,y+2,2,1);
      }
      // Mineral tide lines accumulate below the contacts.
      for(let x=2;x<108;x++){
        const h=5+Math.floor(2*Math.sin(x*.17)+rand()*4);
        g.fillStyle="#676766"; g.fillRect(x,0,1,h);
        g.fillStyle="#a8a498"; g.fillRect(x,h+1,1,1+rand()*3);
      }
      g.restore();
    }
    wallM.lightmapTexture = K.dyn(map,false);
    wallM.lightmapTexture.coordinatesIndex=1;
    wallM.useLightmapAsShadowmap=true;
  }

  // ---------------- THE GREAT CABLES ----------------
  // Everything in the hall is fed to her. Trunks as thick as a body, in bundles thicker than a car, sag down the
  // length of the room from the door wall and the blades, clamped by collars, hung from the ceiling on rods, and
  // gather in a concrete yoke over her head. Behind her two bundles drop, turn in a saddle and climb again either
  // side of the red line. Big and few: all one merged part (hallCab), 6-sided tubes.
  const NS = K.mobile ? 5 : 7, UP = new V3(0, 1, 0);
  function collar(p, t, rad, h, part) {
    const c = mesh.CreateCylinder("col", { height: h, diameter: rad * 2, tessellation: 10 }, scene);
    const ax = V3.Cross(UP, t); if (ax.length() > 0.001) c.rotationQuaternion = BABYLON.Quaternion.RotationAxis(ax.normalize(), Math.acos(Math.max(-1, Math.min(1, V3.Dot(UP, t)))));
    c.position.copyFrom(p); return K.put(part || "hallMass", c);
  }
  function trunk(ctrl, r, spread, every, n) {
    const base = BABYLON.Curve3.CreateCatmullRomSpline(ctrl, 7, false).getPoints();
    for (let k = 0; k < (n || NS); k++) {
      const a = (k / (n || NS)) * Math.PI * 2, core = k === 0 && (n || NS) > 5;
      const path = base.map((p, i) => { const w = a + i * 0.06, s = core ? 0 : spread * (0.85 + 0.15 * Math.sin(i * 0.7 + k)); return new V3(p.x + Math.cos(w) * s, p.y + Math.sin(w) * s * 0.8, p.z + Math.sin(w + 1) * s * 0.35); });
      K.put("hallCab", mesh.CreateTube("gc", { path, radius: r * (0.8 + 0.4 * ((k * 7) % 5) / 5), tessellation: 6 }, scene));
    }
    for (let i = every; i < base.length - 2; i += every) collar(base[i], base[i + 1].subtract(base[i - 1]).normalize(), spread + r * 1.5, r * 1.6);
    return base;
  }
  const rod = (x, y, z) => K.put("hallCab", K.box(null, 0.14, CE - y, 0.14, x, (CE + y) / 2, z));
  const YY = -33, YR = 3.6;                                   // the yoke over her
  K.put("hallMass", (function () { const c = mesh.CreateCylinder("yoke", { height: 1.5, diameter: YR * 2, tessellation: 16 }, scene); c.position.set(0, YY, BZ); return c; })());
  K.put("hallMass", (function () { const c = mesh.CreateCylinder("yoke2", { height: 0.7, diameter: YR * 2.5, tessellation: 16 }, scene); c.position.set(0, YY + 1.1, BZ); return c; })());
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([a, b]) => rod(a * 3.9, YY + 1.4, BZ + b * 1.6));
  trunk([new V3(0, CE + 0.5, BZ + 0.3), new V3(0.3, -20, BZ + 0.2), new V3(-0.2, -27, BZ), new V3(0, YY + 1, BZ)], 0.34, 1.05, 9);
  [-1, 1].forEach((s) => {
    // inner pair: out of the ceiling by the door, two long swags down the room
    const a = trunk([new V3(s * 5, CE + 0.5, 55), new V3(s * 5.6, -22, 62), new V3(s * 6.2, -31.5, 80), new V3(s * 5.4, -24, 101), new V3(s * 4.6, -36, 126), new V3(s * 3.4, -34, 142), new V3(s * 2.2, YY - 0.2, BZ - 2.2)], 0.3, 0.86, 8);
    rod(s * 5.4, -23, 101); rod(s * 5.4, -23, 101.9);
    // outer pair: off the fourth blade, lower and heavier, dragging toward the water before they climb to her
    trunk([new V3(s * 15.4, -17, 97), new V3(s * 13, -27, 103), new V3(s * 9.6, -41, 117), new V3(s * 7, -44.5, 132), new V3(s * 4.4, -39, 144), new V3(s * 2.9, YY - 0.3, BZ - 1)], 0.36, 1.0, 8);
    collar(new V3(s * 15.4, -17, 97), new V3(-s, -0.5, 0.2).normalize(), 2.1, 0.9);
    // behind her: down, round in a saddle, up again, flanking the red
    const zU = 158.5;
    trunk([new V3(s * 10.2, CE + 0.5, zU), new V3(s * 10.1, -34, zU), new V3(s * 9.6, -46.5, zU), new V3(s * 7.4, -51, zU), new V3(s * 5.2, -46.5, zU), new V3(s * 4.7, -34, zU), new V3(s * 4.6, CE + 0.5, zU)], 0.26, 0.74, 7);
    const sad = mesh.CreateTorus("saddle", { diameter: 3.3, thickness: 1.15, tessellation: 14 }, scene); sad.rotation.z = Math.PI / 2; sad.position.set(s * 7.4, -51.05, zU); K.put("hallMass", sad);
    // the leaning slabs: two walls tipped inward over the red line, the last thing the room closes with
    const lean = K.box(null, 3.2, CE - HF + 4, 7, s * 9.4, (CE + HF) / 2, 164.5); lean.rotation.z = s * 0.115; K.put("hallMass", lean);
    K.hole(floor, s < 0 ? { x0: -XO, x1: -9.6, z0: 160.4, z1: 169.5 } : { x0: 9.6, x1: XO, z0: 160.4, z1: 169.5 });
  });
  // (v24: the empty plinth that stood by the door, its candles and the cut cable over it are gone, at the band's word:
  //  nobody could tell what it was. Removed from blender/world.blend too.)

  // ---------------- light: the symbol on the ceiling, the red line ----------------
  const SILVER = new C3(0.93, 0.97, 1), GREEN = new C3(0.35, 1, 0.6), red = new C3(0.95, 0.12, 0.08);
  const flat = (w, d, x, y, z, m) => { const p = mesh.CreatePlane("hl", { width: w, height: d }, scene); p.rotation.x = Math.PI / 2; p.position.set(x, y, z); p.material = m; p.isPickable = false; return p; };
  const skyM = K.glow("hallSky", SILVER); skyM.backFaceCulling = false; skyM.fogEnabled = false;
  MARK.only("cross",flat(1.8,Z1-Z0-4,0,CE-.04,(Z0+Z1)/2,skyM),flat(20,1.8,0,CE-.05,BZ,skyM));
  MARK.inlays(scene,"Hall symbol",skyM,(x,y)=>[x*4.5,CE-.05,108-(y-13.86)*8.6]);
  for(const style of MARK.profiles){
    if(style==="cross")continue;
    const p=new BABYLON.Mesh("Hall opening "+style,scene), vd=new BABYLON.VertexData();
    vd.positions=[]; vd.indices=[];
    MARK.bands(style,Z0+2,Z1-2,style==="slits" ? .9 : MARK.halfWidth(style)*2.7,(z,Z,r,R)=>{
      for(const x of [-2.45,2.45]){
        const i=vd.positions.length/3;
        vd.positions.push(x-r,0,z,x+r,0,z,x+R,0,Z,x-R,0,Z);
        vd.indices.push(i,i+1,i+2,i,i+2,i+3);
      }
    });
    vd.applyToMesh(p); p.createNormals(); p.position.y=CE-.04;
    p.material=skyM; p.isPickable=false;
    MARK.only(style,p);
  }
  const skyH = [[9, 130, (Z0 + Z1) / 2], [34, 12, BZ]].map(([w, d, z]) => { const h = K.halo(new C3(0.2, 0.22, 0.26), 1); h.scaling.set(w, d, 1); h.rotation.x = Math.PI / 2; h.position.set(0, CE - 0.4, z); return h; });

  MARK.only("cross",skyH[1]);
  const water = makeWater(scene, "water4", XO * 2, Z1 - Z0, K.mobile ? 1.0 : 0.8, K.waterMat("w4", new C3(0.11, 0.13, 0.17), 0.88));
  water.mesh.position.set(0, WL, (Z0 + Z1) / 2); K.tap(water.mesh, "water"); K.waters.push(water);
  // Keep the same ripples when switching the image reflected by the wave grid.
  const ghost=TEX.canvas(64,128), rg=ghost.getContext("2d"), trace=K.dyn(ghost);
  MARK.watch(style=>{
    const ripple=TEX.rng(4901);
    rg.fillStyle="#000"; rg.fillRect(0,0,64,128);
    const runs=MARK.curved?MARK.mask(116).runs:null;
    let cursor=0;
    for(let row=6;row<122;row++){
      const offset=Math.round((ripple()-.5)*4+Math.sin(row*.29));
      rg.fillStyle="rgba(165,194,227,"+(.26+ripple()*.67)+")";
      if(runs){
        while(cursor<runs.length && runs[cursor][1]===row-6){
          const [x,,width]=runs[cursor++];
          rg.fillRect(32+offset+Math.round(x*.72),row,Math.ceil(width*.72),1);
        }
      }else if(style==="cross"){
        const width=row>=78&&row<86?43:4;
        rg.fillRect(32+offset-(width>>1),row,width,1);
      }else{
        const r=Math.round(MARK.radius((row-5.5)/116,style==="slits" ? 4 : 6));
        for(const x of [24,40])rg.fillRect(x+offset-r,row,2*r,1);
      }
    }
    trace.update();
  });
  trace.wrapU = trace.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
  trace.coordinatesIndex = 1;
  const wp = water.mesh.getVerticesData("position"), reflected = [];
  for (let i=0;i<wp.length;i+=3)
    reflected.push(.5+wp[i]/5,.5+(wp[i+2]+water.mesh.position.z-74)/10);
  water.mesh.setVerticesData("uv2",reflected);
  water.mesh.material.emissiveTexture = trace;
  trace.level = 0;

  [[-8, 60], [6, 72], [-3, 86], [12, 98], [-11, 112], [4, 126], [7, 140], [-6, 158]].forEach(([x, z], i) => K.drip(x, CE - 1, z, 3, 3 + (i % 3)));

  const slit = mesh.CreatePlane("slit", { width: 0.35, height: 46 }, scene);
  slit.position.set(0, -35, Z1 - 0.05); slit.material = K.glow("slitM", red); slit.material.fogEnabled = false; K.tap(slit, "slit");
  const streak = mesh.CreatePlane("streak", { width: 0.5, height: 34 }, scene);
  streak.rotation.x = Math.PI / 2; streak.position.set(0, WL + 0.03, Z1 - 17.2);
  const sm = K.glow("streakM", red.scale(0.55)); sm.alpha = 0.6; streak.material = sm; streak.isPickable = false;
  const slitH = K.halo(new C3(0.3, 0.03, 0.02), 1); slitH.scaling.set(9, 40, 1); slitH.position.set(0, -38, Z1 - 0.3); slitH.visibility = 0.5;
  // the curtain at the threshold: a sheet of red across the way, past where she stood, faint and crawling, there only
  // once the red has opened; it brightens as you come up to it and flares as you go through (fieldStep)
  const FIELDZ = BZ + 6;
  // v37 THE RING. Where she stood, once she has broken: a ring of her own light left on the water, breathing. Step into
  // it and her last line is said (SITE.lines.ring) and you are taken, as through the curtain (which still works).
  const RINGR = 1.7, FR = 2.4, ringM = K.glow("herRing", new C3(0.35, 1, 0.6)); ringM.fogEnabled = false; ringM.alpha = 0;
  const herRing = mesh.CreateTorus("herRing", { diameter: RINGR * 2, thickness: 0.09, tessellation: 40 }, scene);
  herRing.position.set(0, WL + 0.06, BZ); herRing.material = ringM; herRing.isPickable = false; herRing.setEnabled(false);
  const ringH = K.halo(new C3(0.1, 0.42, 0.24), 1); ringH.scaling.set(RINGR * 3.2, RINGR * 3.2, 1); ringH.rotation.x = Math.PI / 2; ringH.position.set(0, WL + 0.04, BZ); ringH.visibility = 0;
  const ringCol = K.halo(new C3(0.05, 0.22, 0.12), 1); ringCol.scaling.set(FR * 2.6, 16, 1); ringCol.position.set(0, WL + 7, BZ); ringCol.billboardMode = BABYLON.Mesh.BILLBOARDMODE_Y; ringCol.visibility = 0;   // a faint column of it going up
  // v38 BINARY FLAMES: a sheet of rising green 0s and 1s all round the ring (an open cylinder, `flameC` redrawn as
  // columns that climb and fade), and loose digits drifting up off it (particles, a two-cell sheet: 0 and 1).
  const FH = 18, flameC = TEX.canvas(128, 256), flameT = new BABYLON.DynamicTexture("flameT", flameC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  flameT.hasAlpha = true; flameT.getAlphaFromRGB = true; flameT.uScale = 1;
  const flameM = new BABYLON.StandardMaterial("flameM", scene); flameM.disableLighting = true; flameM.diffuseColor = C3.Black(); flameM.specularColor = C3.Black();
  flameM.emissiveColor = new C3(0.45, 1, 0.65); flameM.emissiveTexture = flameT; flameM.opacityTexture = flameT; flameM.alphaMode = BABYLON.Engine.ALPHA_ADD;
  flameM.backFaceCulling = false; flameM.disableDepthWrite = true; flameM.fogEnabled = false; flameM.alpha = 0;
  const flames = mesh.CreateCylinder("herFlames", { height: FH, diameter: FR * 2, tessellation: 32, cap: BABYLON.Mesh.NO_CAP, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
  flames.position.set(0, WL + FH / 2, BZ); flames.material = flameM; flames.isPickable = false; flames.setEnabled(false);
  K.warm.push([flameM, flames]);      // v41: compiled behind the loading bar, not the moment she breaks
  // Stamp hard-edged glyphs instead of rasterizing tiny browser fonts.
  // A wide foot makes the direction of each 1 visible at 200 lines.
  const glyph = TEX.canvas(10, 7), ink = glyph.getContext("2d");
  ink.fillStyle="#fff";
  ["1111010","1011110","1010010","1010010","1010010","1010010","1110111"].forEach((row,y)=>{
    for(let x=0;x<row.length;x++) if(row[x]==="1") ink.fillRect(x,y,1,1);
  });
  const COLS = 25, colY = Array.from({length:COLS},()=>Math.random()*320-64);
  const colV = colY.map(()=>34+Math.random()*54);
  const colBits = colY.map(()=>Array.from({length:12},()=>Math.random()<.5?0:4));
  let flameAcc = 0;
  function drawFlames(dt, k) {
    flameAcc += dt;
    if (flameAcc < .06) return;
    const step = flameAcc; flameAcc = 0;
    const g = flameC.getContext("2d");
    g.fillStyle="#000"; g.fillRect(0,0,128,256);
    for(let c=0;c<COLS;c++){
      colY[c] -= colV[c]*step*(reducedMotion?.matches ? .55 : .85+k);
      if(colY[c]<-110) colY[c]=256+Math.random()*30;
      if(Math.random()<.15) colBits[c][Math.floor(Math.random()*12)]=Math.random()<.5?0:4;
      for(let n=0;n<12;n++){
        const y=Math.floor(colY[c])+n*9;
        if(y<0 || y>255) continue;
        g.globalAlpha=Math.min(1,y/52)*(1-n*.073);
        g.drawImage(glyph,colBits[c][n],0,3,7,c*5,y,3,7);
      }
    }
    g.globalAlpha=1;
    flameT.update(true);
  }
  const digC=TEX.canvas(32,16), dg=digC.getContext("2d");
  dg.imageSmoothingEnabled=false;
  for(const bit of [0,1]) dg.drawImage(glyph,bit*4,0,3,7,bit*16+5,1,6,14);
  // Particle sheet UVs start at the top, unlike the cylinder's mesh UVs.
  const digT = new BABYLON.DynamicTexture("digT", digC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  digT.update(false);
  const digits = new BABYLON.ParticleSystem("herBits", K.mobile ? 320 : 700, scene);
  digits.particleTexture = digT; digits.isAnimationSheetEnabled = true; digits.spriteCellWidth = 16; digits.spriteCellHeight = 16; digits.startSpriteCellID = 0; digits.endSpriteCellID = 1; digits.spriteRandomStartCell = true; digits.spriteCellChangeSpeed = 0;
  digits.emitter = new V3(0, WL + 0.1, BZ); digits.particleEmitterType = new BABYLON.CylinderParticleEmitter(FR, 0.1, 0.4, 0);
  digits.color1 = new BABYLON.Color4(0.5, 1, 0.7, 1); digits.color2 = new BABYLON.Color4(0.25, 0.9, 0.5, 1); digits.colorDead = new BABYLON.Color4(0, 0.2, 0.1, 0);
  digits.minSize = .25; digits.maxSize = .52; digits.minLifeTime = 3; digits.maxLifeTime = 5;
  digits.minEmitPower = 2.8; digits.maxEmitPower = 4.6; digits.updateSpeed = .016;
  // Keep the cylindrical distribution, but lift the particles vertically.
  digits.startDirectionFunction = (_, dir) => dir.set((Math.random()-.5)*.22, reducedMotion?.matches ? .5 : 1, (Math.random()-.5)*.22);
  digits.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD; digits.emitRate = 0; digits.start();

  // v38 DRAWN IN. Once the ring has come (and you are within 14 m, the first time; after that, only if you step in),
  // your walking is taken from you and you drift into it, turning to it, looking up through it. At its heart: static,
  // her last line (lines.ring, "stay with me"), the picture warping, red, breaking up, and then the B. cut (K.secret).
  let ringK = 0, ringPh = 0, inT = 0, pulledOnce = false;
  function ringStep(dt, t, e) {
    const want = broken && brokenT > 2.2 && !shown ? 1 : 0;
    ringK += (want - ringK) * Math.min(1, dt * (want ? 0.8 : 3));
    herRing.setEnabled(false); flames.setEnabled(ringK > 0.01);      // v40: no ring on the water, only the fire
    const pulse = 0.75 + 0.25 * Math.sin(t * 2.2) + (Math.random() < 0.03 ? -0.3 : 0), d = Math.hypot(e.x, e.z - BZ), inR = d < RINGR;
    const hot = ringPh === 2 ? Math.min(1, 0.5 + inT * 0.25) : ringPh === 1 ? 0.5 : 0.3;
    ringM.alpha = 0; ringH.visibility = 0; ringCol.visibility = ringK * (0.6 + 0.2 * Math.sin(t * 1.3));
    herRing.scaling.set(1 + 0.03 * Math.sin(t * 2.2), 1, 1 + 0.03 * Math.sin(t * 2.2));
    flameM.alpha = ringK * Math.min(1, 0.8 + 0.4 * hot) * (Math.random() < 0.04 ? 0.5 : 1); if (ringK > 0.01) drawFlames(dt, hot);
    digits.emitRate = ringK > 0.05 ? (K.mobile ? 70 : 140) * (1 + 3 * (hot - 0.3)) : 0;
    if (ringPh === 0 && ringK > 0.6 && !shown && !zap && (!pulledOnce || d < FR)) { ringPh = 1; K.sfx("hum"); }
    if (ringPh === 1) {
      K.fx.pull = { x: 0, z: BZ, v: Math.min(5.5, 2.6 + Math.max(0,d-12)*.16), pitch: -.12 };
      K.fx.noise = Math.max(K.fx.noise, 0.06 + 0.2 * Math.max(0, 1 - d / 8));
      if (d < 0.35) { ringPh = 2; inT = 0; K.sfx("static"); K.sfx("power"); K.fx.kick = Math.max(K.fx.kick, 0.2); wet(0, BZ, true); if (S.lines && S.lines.ring) K.say(S.lines.ring, 4.5); }
    } else if (ringPh === 2) {
      inT += dt; K.fx.pull = { x: 0, z: BZ, v: 2.6, pitch: -.29 };      // lift into the rising digits
      K.fx.noise = Math.min(0.95, 0.3 + inT * 0.16); K.fx.warp = Math.min(0.8, inT * 0.17); K.fx.red = 1;
      K.fx.shake = Math.max(K.fx.shake, 0.06 + inT * 0.05); if (Math.random() < dt * (1 + inT)) K.sfx("static"); if (Math.random() < dt * 0.8) K.fx.kick = Math.max(K.fx.kick, 0.1 + inT * 0.03);
      if (inT > 5) { ringPh = 0; pulledOnce = true; K.fx.pull = null; shown = true; K.fx.noise = 1; K.fx.kick = 0.7; K.fx.shake = 1; K.sfx("crash"); K.sfx("static"); K.sfx("thump"); K.secret(); }
    }
    return false;
  }
  const fieldC = TEX.canvas(64, 64), fieldT = new BABYLON.DynamicTexture("fieldT", fieldC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  const fieldM = new BABYLON.StandardMaterial("fieldM", scene); fieldM.disableLighting = true; fieldM.diffuseTexture = fieldT; fieldM.diffuseColor = C3.Black(); fieldM.specularColor = C3.Black();
  fieldM.emissiveColor = new C3(0, 0, 0); fieldM.alphaMode = BABYLON.Engine.ALPHA_ADD; fieldM.alpha = 0.999; fieldM.disableDepthWrite = true; fieldM.backFaceCulling = false; fieldM.fogEnabled = false;
  const field = mesh.CreatePlane("field", { width: 7.5, height: 9 }, scene); field.position.set(0, WL + 4.4, FIELDZ); field.material = fieldM; field.isPickable = false;
  let zap = null, fieldAcc = 0;
  function fieldStep(dt, t, e) {
    const on = slitOpen && broken && !shown, near = on ? Math.max(0, Math.min(1, 1 - (FIELDZ - e.z) / 14)) : 0;
    const k = zap ? Math.max(0, 1 - zap.t * 2) * 2 : on ? 0.18 + 0.5 * near : 0;
    fieldM.emissiveColor.set(1 * k, 0.12 * k, 0.08 * k);
    fieldAcc += dt; if (!on || fieldAcc < 0.06) return; fieldAcc = 0;
    const g = fieldC.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 64, 64);
    for (let x = 0; x < 64; x++) { const v = 0.25 + 0.75 * Math.pow(Math.random(), 3); g.fillStyle = `rgb(${v * 255 | 0},${v * 255 | 0},${v * 255 | 0})`; g.fillRect(x, 0, 1, 64); }        // crawling vertical threads
    for (let i = 0; i < 6; i++) { const y = (Math.random() * 64) | 0; g.fillStyle = "rgba(255,255,255,0.5)"; g.fillRect(0, y, 64, 1); }
    const fade = g.createLinearGradient(0, 0, 0, 64); fade.addColorStop(0, "rgba(0,0,0,1)"); fade.addColorStop(0.25, "rgba(0,0,0,0)"); fade.addColorStop(0.85, "rgba(0,0,0,0)"); fade.addColorStop(1, "rgba(0,0,0,0.8)");
    g.fillStyle = fade; g.fillRect(0, 0, 64, 64);
    fieldT.update();
  }

  // ---------------- the screens along the way ----------------
  const liveC = TEX.canvas(64, 48), liveT = new BABYLON.DynamicTexture("hallLive", liveC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  if (K.kit && K.kit.crt && K.kit.crt.crt_glass) { liveT.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; liveT.vScale = -1; }      // the kit glass is UV-mapped the other way up
  const liveM = K.glow("hallLiveM", C3.Black()); liveM.emissiveTexture = liveT; liveM.backFaceCulling = false; liveM.fogEnabled = false;
  const deadM = K.mat("hallDead", { color: new C3(0.03, 0.05, 0.05), spec: new C3(0.5, 0.6, 0.6), pow: 60 }); deadM.backFaceCulling = false;
  const crts = [], crtMeshes = [];
  const tube = (pts, r) => K.put("hallCab", mesh.CreateTube("c", { path: BABYLON.Curve3.CreateCatmullRomSpline(pts, 5, false).getPoints(), radius: r, tessellation: 5 }, scene));
  // The avenue: seven pairs, close to the axis (x +-1.9, a 2.5 m aisle) so a narrow portrait view holds both rows,
  // raised so the glass is at eye height, and turned in toward you.
  const AX = 1.9, filmM = K.glow("hallFilmM", C3.Black()); filmM.backFaceCulling = false; filmM.fogEnabled = false;
  // Every TV in this room is the CRT from blender/kit.blend (crt_body + crt_glass, models/crt.glb), the same one as
  // the shrine's: change it there and they all change. Without the kit, a box with a plane on it.
  const kitCRT = K.kit && K.kit.crt && K.kit.crt.crt_body && K.kit.crt.crt_glass;
  const enamel = K.mat("hallEnamel", { spec: new C3(.22,.24,.28), pow: 32 });
  enamel.diffuseTexture = K.equipment;
  K.part("socketSupports", enamel);
  const casing = kitCRT && K.kit.crt.crt_body;
  function mkScreen(x, y, z, ry, sc, mat) {
    let body, glass;
    if (kitCRT) {
      body = casing.clone("hcrtBody"); glass = K.kit.crt.crt_glass.clone("hcrt");
      [body, glass].forEach((m) => { m.setEnabled(true); m.rotationQuaternion = null; m.isPickable = false; });
      body.position.set(x, y, z); body.rotation.y = ry; body.scaling.setAll(0.76 * sc);                    // the kit's is 1.22 m across; these are 0.92
      glass.parent = body; glass.position.set(0, 0, 0); glass.rotation.set(0, 0, 0); glass.scaling.setAll(1);
    } else {
      body = K.box(null, 0.92 * sc, 0.72 * sc, 0.8 * sc, x, y, z, ry); body.isPickable = false;
      glass = mesh.CreatePlane("hcrt", { width: 0.7 * sc, height: 0.52 * sc }, scene); glass.parent = body; glass.position.set(0, 0.02 * sc, -0.405 * sc); glass.isPickable = false;
    }
    body.material = casing ? enamel : K.dark; glass.material = mat;
    crtMeshes.push(body, glass); return { body, glass };
  }
  for (let j = 0; j < 7; j++) [-1, 1].forEach((s) => {
    const z = 64.5 + 13 * j, x = s * AX, tall = (j + (s > 0 ? 1 : 0)) % 3 === 0, top = WL + (tall ? 1.2 : 1.02);
    mass(x - 0.5, x + 0.5, HF, WL + 0.14, z - 0.5, z + 0.5);                    // a foot just out of the water
    mass(x - 0.4, x + 0.4, WL + 0.14, top, z - 0.36, z + 0.36);                 // the plinth
    const y = top + 0.36, { glass, body } = mkScreen(x, y, z, s * 0.25, 1, deadM);
    const h = K.halo(new C3(0.07, 0.26, 0.15), 1, true); h.scaling.set(2.6, 2.2, 1); h.position.set(x - s * 0.1, y, z - 0.5); h.visibility = 0;
    tube([new V3(x, y - 0.1, z + 0.4), new V3(x + s * 0.12, y - 0.5, z + 0.62), new V3(x + s * 0.4, WL + 0.2, z + 0.8), new V3(x + s * 0.85, WL - 0.06, z + 1.2)], 0.035);
    K.hole(floor, { x0: x - 0.65, x1: x + 0.65, z0: z - 0.65, z1: z + 0.65 });
    crts.push({ z, x, glass, body, h, on: false, t: 0, film: false });
  });
  // one trunk each side, half out of the water, gathers every screen's cable and runs to her plinth
  [-1, 1].forEach((s) => [0, 1].forEach((n) => {
    const pts = []; for (let z = 62; z <= 144; z += 9) pts.push(new V3(s * (AX + 0.86 + n * 0.16 + Math.sin(z * 0.37 + n) * 0.07), WL - 0.03 - n * 0.03, z));
    pts.push(new V3(s * 2.5, WL - 0.02, BZ - 5.4), new V3(s * 1.5, WL + 0.02, BZ - 3.4), new V3(s * 1.1, WL + 0.5, BZ - 2.25));
    tube(pts, n ? 0.06 : 0.1);
  }));
  // votive screens in an arc at her feet: always lit, so she is a green point in the fog from the door
  const votives = [];
  for (let k = -3; k <= 3; k++) {
    if (!k) continue;                                             // none on the axis: the way under her stays open
    const a = Math.sign(k) * (Math.abs(k) * 0.36 + 0.16), x = Math.sin(a) * 3.75, z = BZ - Math.cos(a) * 3.75, top = WL + 0.12 + (k % 2 ? 0.16 : 0);
    mass(x - 0.3, x + 0.3, HF, top, z - 0.3, z + 0.3);
    const { glass } = mkScreen(x, top + 0.24, z, -a, 0.62, liveM); votives.push({ z, glass, film: false });
    K.hole(floor, { cx: x, cz: z, r: 0.55 });
  }
  // dead ones, fallen and half under the water
  [[-7.5, 71, 0.5, 0.5], [9.5, 90, -0.9, -0.6], [-12, 113, 2.2, 0.7], [7, 131, 0.3, -0.5], [-6, 144.5, -1.4, 0.45]].forEach(([x, z, ry, tilt]) => {
    const { body } = mkScreen(x, WL + 0.02, z, ry, 1, deadM); body.rotation.z = tilt; body.rotation.x = tilt * 0.4;
    K.hole(floor, { cx: x, cz: z, r: 0.85 });
  });
  function drawLive(t) {
    const g = liveC.getContext("2d"), im = g.createImageData(64, 48), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const v = Math.random(); d[i] = 6 + v * 20; d[i + 1] = 40 + v * 70; d[i + 2] = 24 + v * 44; d[i + 3] = 255; }
    g.putImageData(im, 0, 0);
    PANEL.mark(g, 26, 9, 4, Math.random() < 0.06 ? "#2f9c68" : "#b6ffd6");
    const y = (t * 14) % 60 - 6; g.fillStyle = "rgba(190,255,225,0.16)"; g.fillRect(0, y, 64, 5);
    g.fillStyle = "rgba(0,0,0,0.3)"; for (let k = 0; k < 48; k += 2) g.fillRect(0, k, 64, 1);
    liveT.update();
  }
  drawLive(0);

  // ---------------- her ----------------
  // A figure of green light: her mesh (blender/kit.blend > models/beth.glb, at present the band's Maria, mariastojicix.stl)
  // drawn as a glowing wireframe over a near-black body, so you see the lines on her near side only. Dim until she
  // wakes, full when she does. Green is hers alone in this room.
  const plinth = mesh.CreateCylinder("bplinth", { height: 1.4, diameter: 4.6, tessellation: 20 }, scene);
  plinth.material = massM;
  let beth;
  if (K.kit && K.kit.beth && K.kit.beth.beth) { beth = K.kit.beth.beth.clone("beth"); beth.setEnabled(true); beth.rotationQuaternion = null; }
  else {
    const pr = [[1.28, 0], [1.05, 1.2], [0.85, 4], [0.92, 6], [0.62, 7], [0.5, 7.8], [0.42, 8.6], [0.18, 8.95], [0, 9]].map(([r, y]) => new V3(r, y, 0));
    beth = mesh.CreateLathe("beth", { shape: pr, tessellation: 24 }, scene);
  }
  // HER LOOK: three, picked in OPTIONS > Her (K.fx.her, set by main.js each frame): "holo", "stone" or "wire".
  //   holo   a hologram (the Phantom Menace kind): see-through, added light, scanlines rolling up her, flicker and the
  //          odd sideways glitch; brightest at her edges; only her near side is drawn, so the far side never shows.
  //   stone  solid, lit by the room like the rest of it, a faint green in her: the folds, face and hands read best.
  //   wire   her near-side lines (`beth_wire`, a coarse copy, from the kit) over a solid dark body that glows at the edges.
  // Her edge glow is painted into her vertex colours once (rimColours); her scanlines need UVs, made once (scanUVs).
  // The shards (frags) are cut from her after both, so they carry them, and wear whatever look she has.
  // setGlow(k): how bright she is, 0..1 (more for the flare when she breaks).
  const HERG = new C3(0.35, 1, 0.6);
  function rimColours(m) {               // bright where her surface turns away from you (you come at her along +z), dim where it faces you
    const N = m.getVerticesData(BABYLON.VertexBuffer.NormalKind); if (!N) return;
    const col = [];
    for (let i = 0; i < N.length; i += 3) { const facing = Math.abs(N[i + 2]), up = Math.max(0, N[i + 1]); const k = 0.05 + 0.95 * Math.pow(1 - facing, 2.4) + 0.08 * up; col.push(k, k, k, 1); }
    m.setVerticesData(BABYLON.VertexBuffer.ColorKind, col, false, 4);
  }
  function scanUVs(m) {                  // v runs up her (one repeat of the scanline sheet every 3 m), u round her
    const P = m.getVerticesData(BABYLON.VertexBuffer.PositionKind), uv = [];
    for (let i = 0; i < P.length; i += 3) uv.push(Math.atan2(P[i + 2], P[i]) / 6.283, P[i + 1] / 3);
    m.setVerticesData(BABYLON.VertexBuffer.UVKind, uv, false, 2);
  }
  rimColours(beth); scanUVs(beth);
  const scanC = TEX.canvas(4, 64), scanT = new BABYLON.DynamicTexture("herScan", scanC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  { const g = scanC.getContext("2d");
    for (let y = 0; y < 64; y++) { const band = Math.max(0, 1 - Math.abs(y - 8) / 6), line = y % 4 === 0 ? 0.25 : y % 4 === 2 ? 0.75 : 1; const v = Math.round(255 * Math.min(1, (0.55 + 0.6 * band) * line)); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(0, y, 4, 1); }
    scanT.update(); scanT.wrapU = scanT.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; }
  const holoM = K.glow("herHolo", HERG.clone()); holoM.diffuseTexture = scanT;      /* multiplies (an emissive texture would add) */ holoM.alpha = 0.92; holoM.alphaMode = BABYLON.Engine.ALPHA_ADD; holoM.fogEnabled = false; holoM.disableDepthWrite = false; holoM.backFaceCulling = true;
  const stoneM = K.mat("herStone", { color: new C3(0.42, 0.55, 0.5), spec: new C3(0.18, 0.22, 0.2), pow: 30 });
  const darkM = K.glow("herDark", HERG.clone());             // the body under the wire: her rim colours on green, opaque
  const wireM = K.glow("herWire", HERG.scale(0.8)); wireM.wireframe = true; wireM.backFaceCulling = true; wireM.zOffset = -2;
  plinth.position.set(0, WL + 0.2, BZ); beth.position.set(0, WL + 0.9, BZ);
  const wireSrc = K.kit && K.kit.beth && K.kit.beth.beth_wire;
  const wire = (wireSrc || beth).clone("bethWire"); wire.setEnabled(true); wire.rotationQuaternion = null; wire.material = wireM; wire.isPickable = false;
  wire.position.copyFrom(beth.position); wire.scaling.set(1.02, 1.003, 1.02);         // a hair outside her, so its lines are not swallowed by her surface
  for (const m of [beth, plinth]) K.tap(m, "beth", { live: () => !awake && !beat });
  const fill = null;
  let glitchT = 0;
  let look = "", glowNow = 0.3, frags = [];
  function setGlow(k) {
    glowNow = k;
    holoM.emissiveColor = HERG.scale(0.9 * k); darkM.emissiveColor = HERG.scale(0.75 * k); wireM.emissiveColor = HERG.scale(0.9 * k);
    stoneM.emissiveColor = HERG.scale(0.06 + 0.22 * k);
  }
  function setLook(l) {
    if (l !== "stone" && l !== "wire") l = "holo";
    if (l === look) return; look = l;
    const m = l === "holo" ? holoM : l === "stone" ? stoneM : darkM;
    beth.material = m; beth.useVertexColors = l !== "stone";
    frags.forEach((f) => { f.m.material = m; f.m.useVertexColors = l !== "stone"; });
    wire.setEnabled(l === "wire" && beth.isEnabled());
    setGlow(glowNow);
  }
  setLook(K.fx.her);
  const headAt = (function () {          // the top of her head, in her own space
    const P = beth.getVerticesData(BABYLON.VertexBuffer.PositionKind);
    let top = 0; for (let i = 1; i < P.length; i += 3) top = Math.max(top, P[i]);
    let ax = 0, az = 0, n = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 1] > top * 0.9) { ax += P[i]; az += P[i + 2]; n++; }
    return new V3(ax / n, top, az / n);
  })();
  const TOPY = WL + 0.9 + headAt.y;      // the crown of her head, in the room
  // The film plays on the avenue screens.
  const screenC = TEX.canvas(128, 96), screenT = new BABYLON.DynamicTexture("bscrT", screenC, scene, false, BABYLON.Texture.NEAREST_SAMPLINGMODE);
  if (kitCRT) { screenT.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; screenT.vScale = -1; }
  const HEADY = WL + 0.9 + headAt.y - 0.7;
  const herH = K.halo(new C3(0.08, 0.3, 0.17), 1, true); herH.scaling.set(9, 7, 1); herH.position.set(0, HEADY, BZ - 1); herH.visibility = 0;

  // THE CABLE HEAD over her. A steel drum hangs 4.5 m over her head on six heavy cables that sag down from the
  // underside of the yoke; from its foot thin leads loop down and plug into her head, shoulders and back (on her
  // far side, so her front stays clear), and three loose ones hang free. Everything here is parented to bethCables
  // (the drum's centre), so when the drum comes down the whole lot comes with it.
  const CROWNY = TOPY + 4.5;
  const bethCables = new BABYLON.TransformNode("bcab", scene); bethCables.position.set(0, CROWNY, BZ);
  const crownParts = [];
  // Steel compression bands, cable sockets and the tapered collector move as one.
  const band = new BABYLON.Vector4(348.5/512, 19.5/256, 503.5/512, 57.5/256);
  const ribs = new BABYLON.Vector4(136.5/512, 202.5/256, 253.5/512, 219.5/256);
  const cap = new BABYLON.Vector4(121/512, .94, 124/512, .96);
  function fitting(x, y, z, height, diameterTop, diameterBottom, skin, tessellation = 12) {
    const m = mesh.CreateCylinder("fitting", { height, diameterTop, diameterBottom, tessellation,
      faceUV: [cap, skin, cap] }, scene);
    m.position.set(x,y,z);
    return m;
  }
  const collector = [
    fitting(0,0,0,1.04,1.57,1.57,ribs),
    fitting(0,.55,0,.22,1.88,1.88,band),
    fitting(0,-.55,0,.22,1.88,1.88,band),
    fitting(0,-.85,0,.46,1.48,.69,ribs),
    fitting(0,-1.07,0,.16,.78,.78,band)
  ];
  const sockets = [];
  // The cables are ropes (K.rope): they hang slack, sway a little, and move with the drum. bethCables' world matrix
  // carries their drum ends (`onDrum`), so when the drum lurches or falls they go with it; a hanger parting at the
  // yoke is `.a = null`, a lead pulled out of her is `.b = null`.
  const local = (x, y, z) => new V3(x, y - CROWNY, z - BZ);       // room -> the drum's space
  const onDrum = (q) => () => BABYLON.Vector3.TransformCoordinates(q, bethCables.getWorldMatrix());
  const toRoom = (q) => q.add(new V3(0, CROWNY, BZ));
  const herRopes = [], hangers = [], leads = [];
  const rope = (o) => { const r = K.rope(Object.assign({ mat: K.dark, floor: WL - 0.15 }, o)); herRopes.push(r); return r; };
  // the six hangers: from a ring under the yoke, out and down in a slack curve, onto the drum's shoulder
  for (let k = 0; k < 6; k++) {
    const a = k / 6 * Math.PI * 2 + 0.3, ca = Math.cos(a), sa = Math.sin(a), top = new V3(ca * 2.7, YY - 0.8, BZ + sa * 2.7);
    const botL = new V3(ca * 0.62, 0.66, sa * 0.62), bot = toRoom(botL), mid = V3.Lerp(top, bot, 0.5).add(new V3(ca * 0.9, -1.6 - R() * 0.8, sa * 0.9));
    collector.push(fitting(botL.x,.73,botL.z,.24,.42,.5,band,8));
    sockets.push(fitting(top.x,YY-.93,top.z,.44,.94,.54,band,8));
    hangers.push(rope({ pts: [top, mid, bot], seg: 12, r: 0.13 + (k % 2) * 0.04, a: top, b: onDrum(botL), wind: 0.05, iters: 10 }));
  }
  for (const parts of [collector, sockets]) {
    const m = BABYLON.Mesh.MergeMeshes(parts, true);
    m.name = parts === collector ? "crown" : "yokeSockets";
    m.material = enamel;
    m.isPickable = false;
    if (parts === collector) m.parent = bethCables;
    crownParts.push(m);
  }
  // the leads: where they plug into her: points high on her, on her sides and back, spread round her
  const plugs = (function () {
    const P = beth.getVerticesData(BABYLON.VertexBuffer.PositionKind), pts = [];
    for (let i = 0; i < P.length; i += 3) { const y = P[i + 1] / headAt.y; if (y > 0.62 && y < 0.97 && P[i + 2] > -0.1) pts.push(new V3(P[i], P[i + 1], P[i + 2])); }
    const out = [];
    for (let k = 0; k < 9 && pts.length; k++) {              // nine, as far round from one another as the points allow
      const want = (k / 9) * Math.PI * 2; let best = null, bd = 1e9;
      pts.forEach((q) => { const d = Math.abs(((Math.atan2(q.z, q.x) - want + 9.42) % 6.283) - 3.14) + Math.abs(q.y / headAt.y - (0.95 - (k % 3) * 0.12)) * 3; if (d < bd) { bd = d; best = q; } });
      out.push(best);
    }
    return out;
  })();
  plugs.forEach((q, k) => {
    const end = new V3(q.x, WL + 0.9 + q.y, BZ + q.z), a = Math.atan2(q.z, q.x), ca = Math.cos(a), sa = Math.sin(a);
    const topL = new V3(ca * 0.28, -1.1, sa * 0.28), top = toRoom(topL);
    const sag = V3.Lerp(top, end, 0.55).add(new V3(ca * (0.7 + R() * 0.6), -0.8 - R() * 1.2, sa * (0.7 + R() * 0.6)));
    leads.push(rope({ pts: [top, sag, end.add(new V3(ca * 0.25, 0.35, sa * 0.25)), end], seg: 10, r: 0.035 + R() * 0.03, a: onDrum(topL), b: end, wind: 0.12 }));
  });
  // three loose ends, hanging free from the drum's foot: these move the most
  for (let k = 0; k < 3; k++) { const a = k * 2.1 + 1, ca = Math.cos(a), sa = Math.sin(a), L = 2.2 + k * 0.9, topL = new V3(ca * 0.3, -1.1, sa * 0.3), top = toRoom(topL);
    rope({ pts: [top, top.add(new V3(ca * 0.6, -L * 0.5, sa * 0.6)), top.add(new V3(ca * 0.4, -L, sa * 0.4 - 0.2))], seg: 8, r: 0.03, a: onDrum(topL), b: null, wind: 0.35 }); }
  const ropeStep = (dt, t) => { bethCables.computeWorldMatrix(true); herRopes.forEach((r) => r.step(dt, t)); };

  // She stands in the way until the red opens. Then, as you come near, the cable head over her breaks loose: the
  // yoke groans, the hangers part one, two, three with sparks, the drum lurches and comes down on her. Where it hits
  // she bursts into shards of her own green light that go into the water; the drum glances off her and lies in the
  // water beside the way; the plinth goes down. You walk on through where she stood, into the red.
  // The pieces are cut from whatever mesh she is (blender/kit.blend > models/beth.glb, or the code's stand-in), so a
  // new figure crumbles the same way with no change here. liftK is the progress, 0..1 (the name is from when she rose).
  let liftK = 0;
  K.hole(floor, { cx: 0, cz: BZ, r: 4.4, when: () => liftK < 0.8 });
  frags = (function () {          // cut her into pieces once, at load: bands up her height, sectors round her axis
    beth.computeWorldMatrix(true);
    const W = beth.getWorldMatrix(), P = beth.getVerticesData(BABYLON.VertexBuffer.PositionKind), Nn = beth.getVerticesData(BABYLON.VertexBuffer.NormalKind);
    const I = beth.getIndices() || [...Array(P.length / 3).keys()];
    const wp = (i) => BABYLON.Vector3.TransformCoordinates(new V3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]), W);
    const WN = W.clone(); WN.setTranslation(V3.Zero());
    const wn = (i) => (Nn ? BABYLON.Vector3.TransformNormal(new V3(Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]), WN).normalize() : V3.Up());
    let y0 = 1e9, y1 = -1e9; for (let i = 0; i < P.length / 3; i++) { const y = wp(i).y; y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const rng = TEX.rng(907), BANDS = K.mobile ? 6 : 8, SECT = 3, cuts = [0];
    for (let b = 1; b < BANDS; b++) cuts.push(b / BANDS + (rng() - 0.5) * 0.06);
    const twist = [...Array(BANDS)].map(() => rng() * 6.3), cells = {};
    for (let t = 0; t < I.length; t += 3) {
      const a = wp(I[t]), b = wp(I[t + 1]), c = wp(I[t + 2]), m = a.add(b).add(c).scale(1 / 3);
      const h = (m.y - y0) / (y1 - y0); let band = 0; while (band < BANDS - 1 && h > cuts[band + 1]) band++;
      const ang = (Math.atan2(m.z - BZ, m.x) + twist[band] + 12.6) % 6.283, key = band * SECT + Math.floor(ang / 6.2832 * SECT) % SECT;
      (cells[key] = cells[key] || []).push(I[t], I[t + 1], I[t + 2]);
    }
    const extra = beth.getVerticesDataKinds().filter((k) => k !== "position" && k !== "normal").map((k) => { const D = beth.getVerticesData(k); return [k, D, Math.round(D.length / (P.length / 3))]; });
    const mat = beth.material;          // her material at the time (setLook keeps the shards in step after)
    return Object.keys(cells).map((key) => {
      const idx = cells[key], pos = [], nor = [], ind = []; let cx = 0, cy = 0, cz = 0;
      idx.forEach((i) => { const q = wp(i); cx += q.x; cy += q.y; cz += q.z; }); cx /= idx.length; cy /= idx.length; cz /= idx.length;
      // every triangle twice, the second turned over: a piece is an open shell, and its inside shows as it tumbles
      const twice = idx.concat(idx.map((_, n) => idx[n - (n % 3) + 2 - (n % 3)]));
      twice.forEach((i, n) => { const q = wp(i), nq = wn(i), f = n < idx.length ? 1 : -1; pos.push(q.x - cx, q.y - cy, q.z - cz); nor.push(nq.x * f, nq.y * f, nq.z * f); ind.push(n); });
      const m = new BABYLON.Mesh("bethBit", scene), vd = new BABYLON.VertexData(); vd.positions = pos; vd.normals = nor; vd.indices = ind; vd.applyToMesh(m, true);
      extra.forEach(([kind, D, st]) => { const out = []; twice.forEach((i) => { for (let j = 0; j < st; j++) out.push(D[i * st + j]); }); m.setVerticesData(kind, out, false, st); });   // anything else she carries (colours, UVs): the material needs it
      m.material = mat; m.isPickable = false; m.position.set(cx, cy, cz); m.setEnabled(false);
      return { m, h: (cy - y0) / (y1 - y0), home: new V3(cx, cy, cz), v: V3.Zero(), w: V3.Zero(), state: 0 };
    });
  })();
  let broken = false, brokenT = 0, drum = null;
  const shatter = (hit) => {             // the moment the drum hits her: hit = where, in the room
    broken = true;
    beth.setEnabled(false); if (fill) fill.setEnabled(false); if (wire) wire.setEnabled(false);
    leads.forEach((l) => (l.b = null));                 // her leads tear out of her and swing loose from the drum
    if (videoTex && videoTex.video) videoTex.video.pause();
    frags.forEach((f) => {
      const away = f.home.subtract(hit), d = Math.max(0.6, away.length()); away.normalize();
      const out = new V3(f.home.x, 0, f.home.z - BZ); if (out.lengthSquared() < 1e-4) out.set(Math.random() - 0.5, 0, -0.5); out.normalize();
      f.m.setEnabled(true); f.m.position.copyFrom(f.home); f.m.rotation.set(0, 0, 0);
      f.v = away.scale(9 / d).add(out.scale(0.8 + Math.random() * 1.2)).add(new V3(0, -1.5 * f.h, 0));     // blown out from the blow, hardest nearest it
      f.w = new V3((Math.random() - 0.5) * 5, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 5);
      f.delay = Math.random() * 0.08; f.state = 1;
    });
    K.sfx("crash"); K.sfx("snap"); setTimeout(() => K.sfx("stone"), 200); K.fx.shake = 0.8; K.fx.kick = Math.max(K.fx.kick, 0.14);
    K.spark(hit.x, hit.y, hit.z - 0.5, 4); K.dustFall(0, TOPY, BZ, 70, 2.4, -1.5); K.dustFall(0, WL + 1.5, BZ, 40, 3, 0.5);
    let splashes = 0; frags.forEach((f) => (f.splash = splashes++ % 3 === 0));
  };
  function fragStep(dt) {
    if (drum) {                           // the drum: falls, glances off her to your right, goes into the water and lies there
      const d = drum; d.v.y -= 9.8 * dt; bethCables.position.addInPlace(d.v.scale(dt)); bethCables.rotation.addInPlace(d.w.scale(dt));
      if (!broken && bethCables.position.y - 1.15 < TOPY) { shatter(new V3(0, TOPY - 0.3, BZ)); d.v.set(2.2, d.v.y * 0.35, -0.4); d.w.set(0.2, 0.3, -1.4); }
      if (!d.wet && bethCables.position.y < WL + 0.9) { d.wet = true; wet(bethCables.position.x, bethCables.position.z, true); K.sfx("splash"); K.sfx("crash"); K.fx.shake = Math.max(K.fx.shake, 0.5); d.v.scaleInPlace(0.12); d.w.scaleInPlace(0.2); }
      if (d.wet) { d.v.y = Math.max(d.v.y, -0.5); if (bethCables.position.y < WL + 0.15) { bethCables.position.y = WL + 0.15; drum = null; } }
    }
    if (!broken) return;
    brokenT += dt; setGlow(Math.max(0.12, 1.4 - brokenT * 0.55));      // the shards flare when she breaks and dim as they go down
    frags.forEach((f) => {
      if (f.state === 0) return;
      if (f.delay > 0) { f.delay -= dt; return; }
      if (f.state === 1) {
        f.v.y -= 9.8 * dt; f.m.position.addInPlace(f.v.scale(dt)); f.m.rotation.addInPlace(f.w.scale(dt));
        if (f.m.position.y < WL) { f.state = 2; f.t = 0; f.v.scaleInPlace(0.15); f.v.y = -0.5; wet(f.m.position.x, f.m.position.z, false); if (f.splash) K.sfx("splash"); }
      } else if (f.state === 2) {         // under the water, still glowing, going down, then gone
        f.t += dt; f.m.position.addInPlace(f.v.scale(dt)); f.m.rotation.addInPlace(f.w.scale(dt * 0.15));
        if (f.t > 2.2) { f.state = 0; f.m.setEnabled(false); }
      }
    });
  }
  let snaps = 0, rumbleT = 0;
  // v37: when the drum goes the view rides it down onto her, then settles on where she stood (K.fx.look follow)
  function setLift(k, dt) {                  // k 0..1 from the second impact: three hangers part, then the drum falls
    const SNAP = [0.06, 0.2, 0.34];
    while (snaps < SNAP.length && k >= SNAP[snaps]) {
      const a = snaps * 2.1 + 0.3; K.sfx("snap"); K.spark(Math.cos(a) * 2.7, YY - 0.9, BZ + Math.sin(a) * 2.7, 3);
      K.dustFall(Math.cos(a) * 2.7, YY - 1, BZ + Math.sin(a) * 2.7, 20, 1, -4); K.fx.shake = Math.max(K.fx.shake, 0.25);
      bethCables.position.y -= 0.35; bethCables.rotation.z += (snaps % 2 ? -1 : 1) * 0.06; bethCables.rotation.x += 0.04;      // it lurches
      if (hangers[snaps * 2]) hangers[snaps * 2].a = null;                                   // that hanger is gone from the yoke
      snaps++;
    }
    if (!broken && !drum) {
      if (Math.random() < Math.min(1, k * 4) * 0.35) setGlow(Math.random() < 0.5 ? 1 : 0.15);       // she flickers under it
      // v35: THE RUMBLE. Until the drum goes the whole hall shakes, harder every moment, with a low roar, dust off every
      // part of the ceiling and pieces coming down round you, so it is plainly about to come apart.
      const rk = Math.min(1, k / 0.45); K.fx.shake = Math.max(K.fx.shake, 0.18 + 0.5 * rk);
      if ((rumbleT -= dt || 0) <= 0) { rumbleT = 0.55 - 0.3 * rk; K.sfx("low"); if (Math.random() < 0.6) K.sfx("stone");
        const ex = (Math.random() - 0.5) * 10, ez = BZ - 4 - Math.random() * 16; K.dustFall(ex, CE - 1, ez, 26, 3, -5); drop(ex * 0.6, ez, 0.1, Math.random() < 0.5);
        if (Math.random() < 0.35 + 0.4 * rk) fallBlock((Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 4), BZ - 6 - Math.random() * 12, Math.random() < 0.4); }
      if (k >= 0.45) { drum = { v: new V3(0, -1, 0), w: new V3(0.15, 0, 0.1) }; K.sfx("fall"); hangers.forEach((h) => (h.a = null)); K.fx.look = { p: bethCables.position.clone(), t: 4.2, follow: () => (broken ? new V3(0, WL + 0.6, BZ) : bethCables.position.add(new V3(0, -1.4, 0))) }; if (S.lines && S.lines.last) K.say(S.lines.last, 3); }      // it goes; you are made to watch      // the rest let go: everything comes down
    }
    const e = K.ease(k); plinth.position.y = WL + 0.2 - 1.35 * e;
  }

  // ---------------- v16: candles at her feet, rags on the yoke, and what comes down ----------------
  // A ring of burnt candles on the rim of her plinth (they go down into the water with it), and more on the empty
  // one by the door. Hers catch when she wakes. Tatters hang off the yoke over her and off the door wall.
  const HR2 = TEX.rng(411), ringPts = [], ringItems = [];
  for (let k = 0; k < 22; k++) { const a = k / 22 * Math.PI * 2 + HR2() * 0.12, rr = 1.95 + HR2() * 0.2, sc = 0.55 + HR2() * 0.9; if (Math.abs(Math.sin(a)) < 0.22 && Math.cos(a) < 0) continue; ringItems.push(["candle", Math.sin(a) * rr, 0.7, Math.cos(a) * rr, { s: sc, ry: a }]); ringPts.push([Math.sin(a) * rr, 0.7 + 0.285 * sc, Math.cos(a) * rr, 0.9 + HR2() * 0.5]); }
  const ring = K.propGroup(3, ringItems), ringF = K.flames(ringPts, 0.13);
  if (ring) { ring.parent = plinth; ringF.parent = plinth; ringF.setEnabled(false); } else ringF.setEnabled(false);
  // WHAT COMES DOWN. The hall is old and she is heavy.
  // (2) A third of the way in, dust lets go overhead and pieces of the ceiling drop into the water either side of you.
  // (3) When she wakes, a slab of the ceiling as long as a car comes down on the left, ahead of you: the water
  // stands up, the room shakes, and it lies there half under. (4) When she is drawn up, the yoke sheds dust and
  // rubble round her the whole time she rises.
  // THE LOOSE ONE. One more trunk hangs from the ceiling near her, tied back toward the door. When she wakes its tie
  // parts with a spark and it swings: down through the vertical, its end trailing through the water, up the far
  // side, and back, less each time, until it hangs. (A pendulum, worked out each frame; her own cables stir too.)
  // pendulum(x, pivotY, z, length, startAngle, onLow) makes one. The angle is in radians: positive puts its end toward
  // the door, negative toward the far end. .go() parts the tie; .settle() leaves it hanging still (checkpoints).
  // onLow(p, n) runs each time its end goes through the bottom of a swing (n = 0 the first time): for what it hits.
  // The plug and receiving sleeve share an axis at rest. Each contour
  // runs from the back of the fitting towards the cable, in local Y.
  function coupling(name, profile, path) {
    const m = new BABYLON.Mesh(name, scene), v = new BABYLON.VertexData();
    const pos = [], uv = [], color = [], indices = [], normals = [];
    // Sweep the same atlas strips around a bend in the YZ plane.
    const tangents = path?.map((_,i) => path[Math.min(i+1,path.length-1)].subtract(path[Math.max(0,i-1)]).normalize());
    for (let j=1; j<profile.length; j++) {
      const [y0,r0] = profile[j-1], [y1,r1,rect,shade] = profile[j];
      const [x,y,w,h] = rect;
      const base = pos.length/3;
      for (let i=0; i<=8; i++) {
        const a = i*Math.PI/4;
        for (const [r,dy,t] of [[r0,y0,1],[r1,y1,0]]) {
          const dx = r*Math.cos(a), dz = r*Math.sin(a);
          if (path) {
            const q = path[dy], d = tangents[dy];
            pos.push(q.x+dx, q.y-d.z*dz, q.z+d.y*dz);
          } else pos.push(dx,dy,dz);
          uv.push((x+.5+(w-1)*i/8)/512,1-(y+.5+(h-1)*t)/256);
          color.push(shade,shade,shade,1);
        }
        const k = base+i*2;
        if (i<8) indices.push(k,k+2,k+1,k+1,k+2,k+3);
      }
    }
    BABYLON.VertexData.ComputeNormals(pos,indices,normals);
    Object.assign(v,{ positions:pos, indices, normals, uvs:uv, colors:color }).applyToMesh(m);
    m.material = enamel;
    m.isPickable = false;
    return m;
  }
  const ferrule = [136,132,118,12], vents = [136,36,118,18], steel = [348,148,156,48];
  function pendulum(x, py, pz, len, a0, onLow) {
    // a rope (K.rope) hung from (x, py, pz), `len` long, its end tied back at angle a0 (radians, + = toward the door),
    // with a heavy clamp on the end. Untied (.go) it swings down under that weight, bending as it goes; the clamp
    // knocks the last TV in its aisle and drags through the water at the bottom of each swing.
    const top = new V3(x, py, pz), tie = new V3(x, py - Math.cos(a0) * len, pz - Math.sin(a0) * len), N = Math.round(len);
    const rope = K.rope({ pts: [top, tie], seg: N, r: 0.2, tess: 6, mat: K.dark, a: top, b: tie.clone(), g: 2.2, end: 8, wind: 0.04, damp: 0.992, iters: 14 });
    const cl = coupling("swc", [
      [-.45,0], [-.45,.36,vents,.7], [-.32,.36,steel,.8],
      [-.32,.47,ferrule,1], [-.18,.47,ferrule,1.2],
      [.28,.41,steel,1], [.4,.32,vents,1.1], [.45,.19,ferrule,.8]
    ]);
    // The conduit meets the back of the socket along the cable axis.
    const axis = top.subtract(tie).normalize();
    const socket = coupling("wallSocket", [
      [-.92,.58], [-.32,.58,steel,.65], [-.28,.69,ferrule,.8],
      [.08,.69,vents,.78], [.08,.51,ferrule,1], [-.52,.51,steel,.23], [-.52,0,vents,.13]
    ]);
    socket.position.copyFrom(tie);
    socket.rotationQuaternion = BABYLON.Quaternion.FromUnitVectorsToRef(V3.Up(), axis, new BABYLON.Quaternion());
    const root = tie.subtract(axis.scale(.92));
    const port = new V3(x, root.y+3.1, Z1+.02);
    const path = BABYLON.Curve3.CreateCubicBezier(port, port.add(new V3(0,0,-5)),
      root.subtract(axis.scale(3.4)), root.add(axis.scale(.09)), 12).getPoints();
    const skin = path.map((_,i) => [i,.55,steel,.74]);
    K.put("socketSupports", coupling("conduit",skin,path));
    function band(i, profile) {
      const m = coupling("conduitBand",profile);
      m.position.copyFrom(path[i]);
      m.rotationQuaternion = BABYLON.Quaternion.FromUnitVectorsToRef(V3.Up(),
        path[i+1].subtract(path[Math.max(0,i-1)]).normalize(), new BABYLON.Quaternion());
      K.put("socketSupports",m);
    }
    band(0, [[0,1.14],[.38,1.14,steel,.55],[.38,.84,ferrule,.94],[.79,.84,vents,.78],[.85,.49,steel,.84]]);
    for (const i of [4,8,11]) band(i, [[-.15,.5],[-.12,.63,steel,.6],[.12,.63,ferrule,1],[.15,.5,steel,.8]]);
    const target = crts[crts.length - (x > 0 ? 1 : 2)];
    const p = { meshes: [rope.mesh, cl, socket], rope, on: false, wetT: 0, n: 0, dry: py - len > WL + 1, vz: 0 };      // dry: its end clears the water
    p.end = () => rope.P[N];
    let tension = 0;
    function release() {
      rope.b = null; K.sfx("snap");
      const e = p.end();
      K.spark(e.x, e.y, e.z, 3, true);
      // Let the slab's initial burst leave the shared emitter first.
      if (!reducedMotion?.matches) {
        K.tween(.18, () => {}, () => K.dustFall(x, root.y-.8, root.z, 16, .45, -3));
      }
    }
    p.go = () => {
      if (p.on) return false;
      p.on = true;
      if (reducedMotion?.matches) release();
      else tension = .36;
      return true;
    };
    p.settle = () => { tension = 0; p.on = true; rope.b = null; p.n = 99; rope.P.forEach((q, i) => { q.set(x, py - len * i / N, pz); rope.prev[i].copyFrom(q); }); };
    p.step = (dt, t) => {
      // Wind the head back slightly faster than the ferrule slides out.
      if (tension > 0) {
        tension = Math.max(0, tension - dt);
        const k = K.ease(1 - tension / .36);
        rope.a = top.add(axis.scale(.34*k));
        rope.b = tie.add(axis.scale(.18*k));
        if (!tension) { rope.a = top; release(); }
      }
      rope.step(dt, t);
      const e = p.end(), d = !rope.b ? e.subtract(rope.P[N - 1]).normalize() : axis.scale(-1);          // the clamp: on the end, along the last link
      cl.position.copyFrom(e.subtract(d.scale(0.35))); cl.rotationQuaternion = BABYLON.Quaternion.FromUnitVectorsToRef(V3.Up(), d.scale(-1), cl.rotationQuaternion || new BABYLON.Quaternion());
      if (rope.b) return;
      const v = rope.vel(N, dt), sp = Math.hypot(v.x, v.z); p.vz = v.z;
      if (!p.by && sp > 2.5 && V3.Distance(e, eyeNow) < 3.6) { p.by = true; K.sfx("fall"); K.sfx("surge"); K.fx.shake = Math.max(K.fx.shake, 0.35); K.fx.kick = Math.max(K.fx.kick, 0.08); }      // v38: it goes past your head
      // Each clamp sweeps its own last screen. A long frame can skip the contact plane.
      if (!target.knocked && v.z < 0 && e.z <= target.z + .65) knock(target, true, -1);
      // Sample by distance along the low arc, independent of the frame rate.
      // The left clamp clears the water, so its pressure wake is fainter.
      if (sp > 3 && e.y < py-len+.85 && Math.abs(e.z-(p.wakeZ ?? Infinity)) > 1.1 && !reducedMotion?.matches) {
        p.wakeZ = e.z;
        const strength = Math.min(1,sp/12) * (p.dry ? .045 : .105);
        water.disturb(e.x,e.z,strength,p.dry ? 1.1 : .78);
      }
      p.wetT -= dt;
      if (e.y < py - len * 0.95 && sp > 2 && p.wetT <= 0) { p.wetT = 0.5; if (!p.dry) { wet(e.x, e.z, false); K.sfx("splash"); } if (onLow) onLow(p, p.n++); }
    };
    p.step(0, 0);                        // the clamp on its end at once (it sat at the world's origin, in front of the chapel door, till you came near)
    return p;
  }
  const SWL = 22, swing = pendulum(2.6, -33.6, BZ - 13, SWL, -1.15);       // the first: goes when she wakes
  // The shorter left cable releases after the right screen falls, as the slit opens.
  const swing2 = pendulum(-2.0, -33.6, BZ - 7, 20.6, -1.0, (p, n) => {
    if (n === 0 || n === 1) { K.fx.shake = Math.max(K.fx.shake, 0.22); K.sfx("fall"); }
  });
  function knock(c, live, dz) {        // a screen of the avenue is hit off its plinth and goes into the water; dz: which way along the room (-1 toward the door)
    if (!c || c.knocked) return; c.knocked = true; dz = dz || -1;
    const b = c.body, x0 = b.position.x, y0 = b.position.y, z0 = b.position.z, rx = b.rotation.x, ox = -Math.sign(x0 || 1) * -0.5;   // it goes off the outer side of its plinth
    c.glass.material = deadM; if (c.h) { c.h.visibility = 0; c.h.setEnabled(false); } c.film = true;
    if (!live) { b.position.set(x0 + ox, WL - 0.1, z0 + 1.2 * dz); b.rotation.set(rx + 1.4 * dz, b.rotation.y + 0.4, 0.5); return; }
    // v35: a real SMACK. The glass flashes white and blows, sparks all over, the room jolts, and the set is thrown
    // well clear of its plinth, turning over, before it hits the water.
    c.glass.material = liveM; setTimeout(() => (c.glass.material = deadM), 70);
    K.spark(x0, y0, z0 + 0.5 * dz, 4.5); K.spark(x0, y0 + 0.3, z0, 3, true); K.sfx("crash"); K.sfx("clank"); K.sfx("snap"); K.sfx("static");
    K.fx.shake = Math.max(K.fx.shake, 0.75); K.fx.kick = Math.max(K.fx.kick, 0.22);
    K.dustFall(x0, y0 + 0.4, z0, 30, 1.2, 1.5);
    [120, 260, 420].forEach((ms, i) => setTimeout(() => K.spark(x0 - 0.3 * i, y0 - 0.4 * i, z0 + (0.8 + 0.5 * i) * dz, 2 - i * 0.4, true), ms));
    const fx = x0 + ox * 3.2, fz = z0 + 3.4 * dz;
    K.tween(0.75, (k) => { const f = k * k; b.position.set(x0 + (fx - x0) * k, y0 + 1.1 * Math.sin(k * Math.PI) * (1 - k) - (y0 - WL + 0.1) * f, z0 + (fz - z0) * k); b.rotation.set(rx + 2.6 * dz * k, b.rotation.y + 0.9 * k, 1.3 * k); },
      () => { wet(fx, fz, true); K.sfx("splash"); K.sfx("snuff"); K.fx.shake = Math.max(K.fx.shake, 0.35); K.dustFall(fx, WL + 0.5, fz, 30, 1.2, 0.6); });
  }
  function swingStep(dt, t, ez) {         // ez: how far down the hall you are. Far off in the fog, still cables are not worked out
    if (!snaps) { bethCables.rotation.y = Math.sin(t * 0.33) * 0.03; bethCables.rotation.z = Math.sin(t * 0.47 + 1) * 0.008; }      // the drum turns a little on its cables until they start to go
    const near = ez > 92;
    if (near || swing.on) swing.step(dt, t);
    if (near || swing2.on) swing2.step(dt, t);
    if (near || snaps || broken) ropeStep(dt, t);
  }
  const rubM = massM, rubble = [...swing.meshes, ...swing2.meshes];
  const chunk = (w, h, d) => { const m = K.box(null, w, h, d, 0, 0, 0); m.material = rubM; m.isPickable = false; m.setEnabled(false); rubble.push(m); return m; };
  const bits = [...Array(K.mobile ? 14 : 20)].map((_, i) => chunk(0.35 + (i % 3) * 0.22, 0.2 + (i % 2) * 0.16, 0.3 + (i % 4) * 0.14));
  const slabFall = chunk(4.6, 0.95, 2.7); let slabDown = false, bitI = 0;
  const blockFall = chunk(2.3, 0.85, 1.5), BLX = 4.3, BLZ = 80; let blockDown = false;       // (0) the first thing to come down, a little way in
  K.hole(floor, { cx: BLX, cz: BLZ, r: 1.35, when: () => blockDown });
  const SLX = -3.1, SLZ = BZ - 12;      // close to the way, so a phone held upright (a narrow view) has it in frame
  K.hole(floor, { cx: SLX - 0.4, cz: SLZ, r: 1.75, when: () => slabDown });
  function wet(x, z, big) {             // something has gone into the water
    water.disturb(x, z, big ? 0.5 : 0.16, big ? 2.4 : 0.6); K.ring({ x, z }, WL, true);
    if (big) for (let a = 0; a < 6; a++) { const p = { x: x + Math.sin(a * 1.05) * 2.2, z: z + Math.cos(a * 1.05) * 2.2 }; water.disturb(p.x, p.z, 0.3, 1.2); K.ring(p, WL, true); }
  }
  function drop(x, z, delay, loud) {
    const m = bits[bitI++ % bits.length]; m.setEnabled(true); m.position.set(x, HF + 26, z); m.rotation.set(x, z, x + z);
    K.fallIn(m, { delay, floor: WL - 0.25, spin: [1.3, 0.4, 0.9], land: () => { m.setEnabled(false); wet(x, z, false); K.sfx(loud ? "splash" : "drip"); } });
  }
  function slabGo() {
    slabFall.setEnabled(true); slabFall.position.set(SLX, HF + 30, SLZ);                 // it is already falling when you first see it, out of the murk slabFall.rotation.set(0.1, 0.5, 0.05);
    K.dustFall(SLX, HF + 20, SLZ, 60, 2.4, -6); K.sfx("stone");
    K.fallIn(slabFall, { delay: 0.2, vy: -9, floor: WL - 0.12, spin: [0.05, 0.02, 0.07], land: () => { slabDown = true; slabFall.rotation.set(0.16, 0.56, 0.24); wet(SLX, SLZ, true); K.sfx("crash"); K.sfx("splash"); K.fx.shake = 0.75; K.fx.kick = Math.max(K.fx.kick, 0.14); K.dustFall(SLX, WL + 0.6, SLZ, 50, 2.6, 0.4); [[2.5, 1], [-2, 2.6], [1, -2.8]].forEach(([ox, oz], i) => drop(SLX + ox, SLZ + oz, 0.2 + i * 0.25, false)); } });
  }
  // THE COLLAPSE. From the moment she breaks until you are taken into the red, the hall comes down. Worse every second:
  // blocks out of the dark into the water ahead of you, dust pouring off the ceiling, rumbles, the light overhead and
  // the red on the blades stuttering. While you are carried (zap) it is everywhere at once. Big blocks from a pool of
  // ten (`falls`), reused oldest first.
  const falls = [...Array(K.mobile ? 12 : 16)].map((_, i) => ({ m: chunk(1.1 + (i % 4) * 0.55, 0.7 + (i % 3) * 0.5, 1.0 + (i % 5) * 0.4), busy: false, t: 0 }));
  const col = { t: 0, next: 0.4, rumble: 1.2, skyBase: null };
  function fallBlock(x, z, big) {
    const f = falls.reduce((a, b) => (!a.busy ? a : !b.busy ? b : a.t < b.t ? a : b));
    f.busy = true; f.t = col.t; f.m.setEnabled(true); f.m.position.set(x, HF + 14 + Math.random() * 9, z);      // low enough to be in view as it comes down f.m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    K.dustFall(x, CE - 1, z, 24, 2, -6);
    K.fallIn(f.m, { vy: -1.5 - Math.random() * 3, floor: WL - 0.3, spin: [Math.random() * 1.5, Math.random(), Math.random() * 1.5], land: () => {
      f.busy = false; wet(x, z, big); K.sfx(big ? "crash" : "splash"); if (big) K.sfx("splash"); K.fx.shake = Math.max(K.fx.shake, big ? 0.55 : 0.25);
      K.dustFall(x, WL + 0.3, z, big ? 40 : 18, big ? 1.8 : 0.9, 0.6);       // spray and grit up off the water
      setTimeout(() => { if (!f.busy) f.m.setEnabled(false); }, 2500); } });
  }
  function collapseStep(dt, t, e, carried) {
    col.t += dt; const I = carried ? 1.6 : Math.min(1, col.t / 5);
    if (!col.skyBase) col.skyBase = skyM.emissiveColor.clone();
    col.next -= dt;
    if (col.next <= 0) {
      col.next = carried ? 0.08 + Math.random() * 0.1 : 0.5 - 0.3 * I + Math.random() * 0.25;      // v35: about twice as often
      const ahead = carried ? 10 + Math.random() * 14 : 5 + Math.random() * 10;       // in front of you, where a narrow view still has it
      const x = (Math.random() < 0.5 ? -1 : 1) * (0.9 + Math.random() * (carried ? 4 : 3.6));
      fallBlock(x, Math.min(Z1 - 3, e.z + ahead), Math.random() < 0.35 + 0.3 * I);
      drop(x * 0.6 + (Math.random() - 0.5) * 4, Math.min(Z1 - 3, e.z + ahead * 0.7), 0.1, false);
      if (Math.random() < 0.6) drop(-x + (Math.random() - 0.5) * 3, Math.min(Z1 - 3, e.z + 2 + Math.random() * ahead), 0.25, Math.random() < 0.3);      // and on the other side
    }
    col.rumble -= dt;
    if (col.rumble <= 0) { col.rumble = carried ? 0.4 : 1.1 - I * 0.6; K.sfx("low"); K.sfx("stone"); K.fx.shake = Math.max(K.fx.shake, 0.2 + 0.25 * I); K.dustFall(e.x + (Math.random() - 0.5) * 6, CE - 1, e.z + 4, 30, 4, -5); }
    const st = Math.random() < 0.08 + 0.2 * I ? 0.15 + Math.random() * 0.4 : 1;         // the light overhead and the red on the blades stutter
    skyM.emissiveColor.copyFrom(col.skyBase.scale(st));
    if (redT >= 9) finRed.forEach((m) => (m.alpha = Math.random() < 0.06 * I ? 0.15 : 1));
  }
  let liftDust = 0, eyeNow = new V3(0, 0, 0);

  // ---------------- her screen and the film ----------------
  let beat = 0, waveT = -1, redT = 0, ringT = 0, rings = 0;      // the beat of nothing before she wakes; the wave down the avenue; the red spreading
  let skips = 0, awake = false, near = 0, vidT = 0, vidDone = false, scrAcc = 0, liveAcc = 0, videoTex = null, slitOpen = false, shown = false, redL = null, greenL = null, glowK = 0;
  const red0 = K.night ? 2.4 : 1.5, VLEN = 18;
  if (S.video && location.protocol !== "file:") {
    try {
      videoTex = new BABYLON.VideoTexture("bvid", S.video, scene, false, true, BABYLON.Texture.NEAREST_SAMPLINGMODE, { autoPlay: false, loop: true, muted: true, autoUpdateTexture: true });
      if (kitCRT) { videoTex.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; videoTex.vScale = -1; }
      videoTex.video.playsInline = true;
      videoTex.video.addEventListener("error", () => { videoTex = null; filmM.emissiveTexture = screenT; });
    } catch (e) { videoTex = null; }
  }
  function drawFilm(g, s) {        // the mark, still, a pale symbol breathing light in the dark
    g.fillStyle = "#07080a"; g.fillRect(0, 0, 128, 96);
    const fade = Math.min(1, s / 3) * Math.max(0, Math.min(1, 15.5 - s));
    if (fade > 0) {
      const zoom = 1 + Math.max(0, s - 11) * 0.14, br = 0.85 + Math.sin(s * 1.7) * 0.1 + (Math.random() < 0.04 ? -0.3 : 0);
      g.save(); g.translate(64, 44); g.scale(zoom, zoom); g.globalAlpha = fade;
      const gr = g.createRadialGradient(0, 0, 2, 0, 0, 40); gr.addColorStop(0, `rgba(190,255,220,${0.22 * br})`); gr.addColorStop(1, "rgba(190,255,220,0)");
      g.fillStyle = gr; g.fillRect(-48, -44, 96, 88);                                  // its glow
      g.fillStyle = `rgba(232,255,240,${br})`; MARK.draw(g,0,-30,56,6,10,28);
      g.restore(); g.globalAlpha = 1;
    }
    const L = S.videoLines || [], li = Math.floor((s - 4) / 3);
    if (s >= 4 && li >= 0 && li < L.length) { const k = (s - 4) % 3; PX.text(g, L[li], 64, 86, { size: 9, color: "#f2f4f8", align: "center", alpha: Math.max(0, Math.min(1, k * 2, (3 - k) * 2)) }); }
    if (s > 15.8 && s < 17.6) PX.text(g, "B.", 64, 48, { size: 36, color: "#e8ecf2", align: "center" });
  }
  function drawScreen() {
    const g = screenC.getContext("2d"), w = 128, h = 96;
    if (awake) drawFilm(g, vidT % VLEN);
    else if (beat > 0) { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); }
    else {                            // snow, and the film coming through it the nearer you are
      const im = g.createImageData(w, h);
      for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 150; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; }
      g.putImageData(im, 0, 0);
      if (near > 0.05) { const c = TEX.canvas(w, h); drawFilm(c.getContext("2d"), 6); g.globalAlpha = near * 0.5; g.drawImage(c, 0, 0); g.globalAlpha = 1; }
    }
    g.globalCompositeOperation = "multiply"; g.fillStyle = "#8dffc4"; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "source-over";   // her phosphor is green
    g.fillStyle = "rgba(0,0,0,0.3)"; for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
    screenT.update();
  }
  drawScreen();
  filmM.emissiveTexture = screenT;
  // The signal cuts: no static, no sound, her screen black for one beat. Then the film, and the avenue answers.
  function wake() {
    if (awake || beat > 0) return;
    beat = 1.25; K.fx.noise = 0; K.fx.kick = 0.18; K.fx.hush = 1.25; drawScreen();
  }
  function play() {
    awake = true; vidT = 0; waveT = 0; K.sfx("power"); ringF.setEnabled(true); swing.go(); if (!K.did("h_slab")) K.once("h_slab", true, slabGo); if (S.lines && S.lines.near) K.say(S.lines.near);
    if (videoTex) {
      const v = videoTex.video; filmM.emissiveTexture = videoTex;
      v.currentTime = 0; v.muted = !(window.SOUND && SOUND.on);
      const p = v.play(); if (p && p.catch) p.catch(() => { videoTex = null; filmM.emissiveTexture = screenT; });
    }
  }
  const setSlit = (k) => { slit.scaling.x = 1 + 7 * k; streak.scaling.x = 1 + 4 * k; slitH.visibility = 0.5 + 0.5 * k; if (redL) redL.intensity = red0 + 1.8 * k; };
  // Give the nave its own cue before the first skip. The threshold still
  // controls the ceiling, water and red wash. Collapse takes over the lamps.
  let bladeTime = 0;
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  function lightBlades(dt, z) {
    if (bladeTime >= 2 || (!bladeTime && z < FINS[2].z + BAY/2 && !slitOpen)) return;
    bladeTime = slitOpen ? 2 : Math.min(2, bladeTime + dt);
    const stagger = reducedMotion?.matches ? 0 : .18;
    finRed.forEach((m, i) => {
      const age = bladeTime - (FINS.length - 1 - i) * stagger;
      m.alpha = Math.max(0, Math.min(1, age / .5));
    });
  }

  function redStep(dt) {
    redT += dt;
    const k = Math.min(1, redT / 3.5); K.fx.red = k;
    skyM.emissiveColor.set(0.93 * (1 - 0.16 * k), 0.97 * (1 - 0.42 * k), 1 - 0.4 * k);      // dimmer and warmer, never darker than the air round it
    if (rings < 5 && (ringT -= dt) <= 0) {               // rings out from her plinth
      ringT = 0.7; rings++;
      for (let a = 0; a < 6; a++) { const p = { x: Math.sin(a * 1.047 + rings) * 2.6, z: BZ + Math.cos(a * 1.047 + rings) * 2.6 }; water.disturb(p.x, p.z, 0.12, 0.5); if (a % 2 === rings % 2) K.ring(p, WL, true); }
    }
  }
  function openSlit(instant) {
    if (slitOpen) return;
    slitOpen = true;
    if (instant) { swing2.settle(); knock(crts[crts.length - 2], false); redT = 8; rings = 9; K.once("h_slab", true, () => { slabDown = true; slabFall.setEnabled(true); slabFall.position.set(SLX, WL - 0.12, SLZ); slabFall.rotation.set(0.16, 0.56, 0.24); }); return setSlit(1); }      // redStep then runs once and leaves the room fully red
    K.sfx("thump"); K.sfx("stone"); K.sfx("low");
    K.tween(3.5, (k) => setSlit(K.ease(k)), () => K.solved(3, S.lines && S.lines.opened));
  }

  // where the view goes by itself: her screen on the way in, the red once it has opened
  K.look({ x: 0, y: HEADY, z: BZ, r: 44, up: 0.3, when: (x, y, z) => z > Z0 + 2 && z < BZ - 6 && !broken && !drum });      // v38: on her until the drum goes (was: until the red opened, which tipped you to the floor first)
  K.look({ x: 0, y: HF + 2.5, z: Z1, r: 40, up: 0.1, when: (x, y, z) => broken && z > Z0 });

  return {
    spawn: { x: 0, y: HF, z: 49, a: 0 },
    kinds: {
      beth: () => {
        if (awake || beat) return null;
        const L = S.lines && S.lines.beth;
        return { sfx: "thump", glitch: true, line: L && L.length ? L[Math.floor(Math.random() * L.length)] : null };
      },
      slit: () => (slitOpen ? { sfx: "thump", secret: true } : { sfx: "hum", line: S.locked && S.locked[3] }),
    },
    panels: {},
    lights(merged) {
      backplane(merged.hall);
      // The roof slot lights the inner arris of each blade. The concrete
      // falls into shade where the blade meets the stepped outer shell.
      K.shelter(merged.hallMass, (x,y,z) => {
        const bay = FINS[Math.max(0,Math.min(FINS.length-1,Math.round((z-58)/BAY)))];
        return 1.16-.82*Math.min(1,Math.max(0,x-bay.x)/5);
      });
      K.shelter(merged.hall, (x,y,z) => {
        if (z<=Z0 || z>=Z1 || x<11) return 1;
        const gap = Math.abs(z-58-BAY*Math.round((z-58)/BAY));
        return .78-.42*Math.max(0,1-gap/4);
      });
      const meshes = [merged.hall, merged.hallMass, merged.socketSupports, merged.hallCab, water.mesh, beth, fill, wire, plinth, ...crownParts, ...herRopes.map((r) => r.mesh), ...frags.map((f) => f.m), ...crtMeshes, ...bethCables.getChildMeshes(), ...rubble].filter(Boolean);
      K.hemi("h4", new C3(0.72, 0.77, 0.86), new C3(0.13, 0.16, 0.22), 0.66, meshes);
      const top = new BABYLON.DirectionalLight("hTop", new V3(0, -1, 0.12), scene);
      top.intensity = 0.42; top.diffuse = new C3(0.8, 0.88, 1); top.specular = new C3(0.5, 0.55, 0.65); top.includedOnlyMeshes = meshes;
      redL = new BABYLON.PointLight("redL", new V3(0, -44, Z1 - 4), scene);
      redL.diffuse = red; redL.specular = red; redL.intensity = slitOpen ? red0 + 1.8 : red0; redL.range = 80; redL.includedOnlyMeshes = meshes;
      greenL = new BABYLON.PointLight("hGreen", new V3(0, HEADY, BZ - 2.5), scene);
      greenL.diffuse = GREEN; greenL.specular = GREEN; greenL.intensity = 0; greenL.range = 34; greenL.includedOnlyMeshes = meshes;
    },
    update(dt, t, ctx) {
      if (ctx.room !== 3) { K.fx.noise = 0; K.fx.warp = 0; K.fx.pace = 1; K.fx.lens = 1; K.fx.pull = null; ringPh = 0; }
      if (ctx.room < 2) return;
      water.update(dt);
      slit.material.emissiveColor = red.scale(1 + Math.sin(t * 0.7) * 0.1 + (Math.random() < 0.01 ? -0.6 : 0));
      if (ctx.room !== 3) return;
      eyeNow.copyFrom(ctx.eye);
      const e = ctx.eye, dx = e.x - beth.position.x, dz = e.z - BZ, dist = Math.hypot(dx, dz);
      const glint = Math.max(0,1-Math.abs(e.z-66)/6);
      trace.level = .48*glint*glint*(3-2*glint);
      if (glint && !reducedMotion?.matches) trace.uOffset = .012*Math.sin(3*t);
      K.once("hallStrain", e.z>69 && e.z<74 && !awake, () => K.sfx("strain"));
      swingStep(dt, t, ctx.eye.z);
      // what comes down (see above)
      K.once("h_in", e.z > 51.5, () => { K.sfx("low"); K.fx.shake = 0.14; K.dustFall(0, HF + 13, 68, 34, 3, -3); });       // the hall takes your weight
      K.once("h_block", e.z > 61, () => { blockFall.setEnabled(true); blockFall.position.set(BLX, HF + 30, BLZ); blockFall.rotation.set(0.3, 0.2, 0.1); K.dustFall(BLX, HF + 16, BLZ, 40, 1.6, -5);
        K.fallIn(blockFall, { vy: -6, floor: WL - 0.05, spin: [0.4, 0.1, 0.5], land: () => { blockDown = true; blockFall.rotation.set(0.2, 0.3, 0.33); wet(BLX, BLZ, true); K.sfx("crash"); K.sfx("splash"); K.fx.shake = 0.5; drop(BLX - 1.8, BLZ + 1.5, 0.3, false); drop(BLX - 3.2, BLZ - 2, 0.6, false); } }); });
      K.once("h_dust", e.z > 79, () => { K.dustFall(e.x * 0.5, HF + 13, 92, 46, 3, -3.5); K.sfx("stone"); K.fx.shake = 0.18; [[-2.9, 92, 0.5], [3.5, 96, 0.9], [-1.2, 100, 1.5], [2.4, 90, 1.9], [0.5, 105, 2.6]].forEach(([x, z, d], i) => drop(x, z, d, i === 0 || i === 3)); });
      if (liftK > 0 && liftK < 1) { liftDust -= dt; if (liftDust <= 0) { liftDust = 0.45; const a = Math.random() * 6.3; K.dustFall(Math.sin(a) * 2.5, HF + 12 + Math.random() * 6, BZ + Math.cos(a) * 2.5, 16, 2.2, -4); if (Math.random() < 0.6) drop(Math.sin(a) * (3 + Math.random() * 3), BZ - 2 - Math.abs(Math.cos(a)) * (3 + Math.random() * 4), 0.2, Math.random() < 0.4); } if (ringF.isEnabled() && liftK > 0.42) ringF.setEnabled(false); }
      // the lens: as it is until she wakes (the warp does the work); then it draws in on her, longer the nearer you come;
      // when the red opens it lets go, and goes wide as you walk under her into it
      K.fx.lens = !awake ? 1 : slitOpen ? (e.z > BZ - 5 ? 1.14 : 0.94) : 0.8 + 0.2 * Math.max(0, Math.min(1, (dist - OPEN) / (WAKE - OPEN)));
      // the screens wake as you pass
      crts.forEach((c) => {
        if (c.film) return;
        if (!c.on && e.z > c.z - 10) { c.on = true; c.t = 0; K.sfx("click"); }
        if (c.on && c.t < 0.7) { c.t += dt; const lit = c.t >= 0.7 || Math.random() < c.t * 1.4; c.glass.material = lit ? liveM : deadM; c.h.visibility = lit ? 0.8 : 0; }
      });
      // her film runs down the avenue, from her feet back to the door
      if (waveT >= 0 && waveT < 3) {
        waveT += dt;
        votives.concat(crts).forEach((c) => { if (!c.film && waveT > (BZ - c.z) / 86 * 2.2) { c.film = c.on = true; c.glass.material = filmM; if (c.h) c.h.visibility = 0.8; if (c.h) K.sfx("click"); } });
      }
      lightBlades(dt, e.z);
      if (slitOpen && redT < 9) redStep(dt);
      // the signal: light at the door, heavy just before she wakes, nothing once she has
      K.fx.noise = awake || beat > 0 ? 0 : 0.07 + 0.93 * Math.pow(Math.max(0, Math.min(1, (BZ - Z0 - 4 - dist) / (BZ - Z0 - 4 - WAKE))), 1.7);
      // the warp rides the signal: the hall draws out and leans. Twice, deep in it, the tape skips: you are a bay back
      // (every bay is alike), so for a while she does not come nearer. All of it lets go the moment the signal cuts.
      K.fx.warp = Math.max(0, (K.fx.noise - 0.22) / 0.78);
      if (!awake && beat <= 0 && skips < 2 && e.z > 101 && e.z < 104 && Math.abs(e.x) < 6) { skips++; K.fx.shift = -BAY; K.fx.kick = 0.16; K.sfx("static"); }
      K.fx.pace = awake && !shown ? .26 : 1;                           // and once she is awake you come on slowly
      if (awake && liftK < 1 && crts.at(-1).knocked && crts.at(-2).knocked) {
        if (!liftK) { K.sfx("stone"); K.sfx("low"); K.fx.shake = .3; }
        liftK = Math.min(1, liftK + dt / 5.5);
        setLift(liftK, dt);
      }
      fragStep(dt);
      if (beat > 0 && (beat -= dt) <= 0) play();
      liveAcc += dt; if (liveAcc > 0.1) { liveAcc = 0; drawLive(t); }
      // her
      near = Math.max(0, Math.min(1, (WAKE + 30 - dist) / 30));
      if (!awake && dist < WAKE) wake();
      if (awake && !swing2.on && crts.at(-1).knocked && vidT >= 3.65) { swing2.go(); K.sfx("stone"); }
      if (awake) { vidT += dt; if (!slitOpen && (vidT > 4 || dist < OPEN || (!videoTex && vidT >= VLEN))) openSlit(false); }      // the red opens a few seconds after she wakes, while the blades are still ahead of you
      scrAcc += dt; if (scrAcc > 0.1) { scrAcc = 0; if (!(awake && videoTex)) drawScreen(); }
      glowK += ((awake ? 1 : near * 0.25) - glowK) * Math.min(1, dt * 1.5);
      const hum = 0.9 + Math.sin(t * 6) * 0.05 + (Math.random() < 0.03 ? -0.25 : 0);
      const lit = broken ? 0 : 1;      // once she has crumbled her green is gone
      setLook(K.fx.her);
      scanT.vOffset = (scanT.vOffset - dt * 0.22) % 1;                                    // her scanlines roll up her
      if (look === "holo" && !broken && !liftK) {                                         // now and then she slips sideways for a moment
        glitchT -= dt; if (Math.random() < dt * 0.35) glitchT = 0.06 + Math.random() * 0.08;
        beth.position.x = glitchT > 0 ? (Math.random() - 0.5) * 0.3 : 0;
      }
      if (!liftK) setGlow((0.3 + 0.7 * glowK) * hum * (look === "holo" && Math.random() < 0.04 ? 0.55 : 1));      // her lines: dim in the dark, full when she wakes (flicker under the drum: setLift)
      herH.visibility = glowK * hum * lit; if (greenL) greenL.intensity = 1.5 * glowK * hum * lit;
      skyH.forEach((h) => (h.visibility = (0.85 + Math.sin(t * 0.4) * 0.15) * (1 - 0.6 * K.fx.red)));
      // she turns to keep you in view, slowly
      let want = Math.atan2(dx, dz) + Math.PI, d = Math.atan2(Math.sin(want - beth.rotation.y), Math.cos(want - beth.rotation.y));
      if (dist > 2.5) beth.rotation.y += d * Math.min(1, dt * 0.7);
      // into the red: the secret shows by itself, once each time you walk up to it
      // THE THRESHOLD. Past where she stood, a curtain of red across the way. Step through it and you are taken: shot
      // on into the red, faster and faster, the hall stretching and shaking, the picture filling with static, and at the
      // red, BOOM: a wall of static, a crash, and RETURN (K.secret).
      fieldStep(dt, t, e);
      const inRing = ringStep(dt, t, e);
      if (broken && !shown) collapseStep(dt, t, e, !!zap);
      if (slitOpen && broken && !zap && !shown && (inRing || (Math.abs(e.x) < 3.2 && e.z > FIELDZ))) { zap = { t: 0 }; if (inRing && S.lines && S.lines.ring) K.say(S.lines.ring, 3); if (inRing) wet(0, BZ, true); K.sfx("surge"); K.sfx("power"); K.sfx("snap"); K.fx.kick = Math.max(K.fx.kick, 0.25); }
      if (zap && !shown) {
        zap.t += dt;
        K.fx.shift = Math.min(70, 5 + zap.t * zap.t * 45) * dt;                 // it carries you, faster every moment
        K.fx.warp = Math.min(1, zap.t * 1.6); K.fx.noise = Math.min(0.85, zap.t * 0.7); K.fx.red = 1; K.fx.shake = Math.max(K.fx.shake, 0.25 + zap.t * 0.3);
        if (Math.random() < dt * 6) K.sfx("static");
      }
      if (slitOpen && !shown && ((zap && e.z > Z1 - 4) || (Math.abs(e.x) < 2.6 && e.z > Z1 - 2.6))) {
        shown = true; zap = null; K.fx.noise = 1; K.fx.kick = 0.7; K.fx.shake = 1; K.sfx("crash"); K.sfx("static"); K.sfx("thump"); K.secret();
      }
      else if (e.z < Z1 - 9) shown = false;
    },
    solve: openSlit,
    answers: { her: { x: 0, z: BZ }, lift: () => liftK, slit: () => slitOpen, awake: () => awake, crts, votives, filmM },
  };
});
