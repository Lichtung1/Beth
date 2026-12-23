/* 02 THE DESCENT: one tall concrete void, 26 x 46 m and 26 m high, and the way down through it. No puzzle.
   The altar stair (church.js, K.stair) comes through the ceiling and runs on, free in the air and then on the back
   of a dark block, to landing A against the back wall, under a slot of light. There you turn round: two flights
   go down either side of the block to landing B, and one last flight goes down the middle to the floor, facing
   the reliquary door, which glows green the whole way.
   The lights go out behind you: the slot when you are well down the side flights, the slit in the block when you
   are on the last flight. At the foot only the door is left (SITE.lines.dark is said, and the room counts as done).
   Walk back up and they come on again.
   THE FLOOR: the door wall is ribbed (thin fins) and catches the green. Twelve dark cabinets (the stacks) stand in
   rows facing the door like a congregation; one green lamp on each, blinking in a wave that runs toward the door.
   Cables fall out of the dark above onto them, and trunks run along the floor, up the wall and through it:
   everything here feeds the reliquary. Two faint green lines in the floor run from the stair foot to the door.
   THE SCREEN (the reveal): hung on the back wall, straight ahead as the tunnel lets you out, is one enormous
   monitor, 10 m across: her, or what speaks for her. It shows snow and, in letters a metre high, SITE.crt one line
   at a time ("are you still there"). The stair takes you down toward it until you stand under it on landing A.
   THE CONGREGATION: all through the void, dead monitors hang on single cables at every height, their glass faintly
   alive (one shared 4 x 4 atlas of small pictures, `atlas`), turned toward the stair.
   Both obey the room's rule, the lights go out behind you: the screen collapses to a line and a dot with the slot,
   the upper monitors die with it, the middle ones with the slit; the lowest stay, with the door. */
BETH_ROOM(1, function (K) {
  const { scene, S, V3, C3 } = K, ST = K.stair, mesh = BABYLON.MeshBuilder;
  const wallM = K.mat("descentC", { tex: K.panels(47, { bands: 4, streaks: 20 }), color: new C3(0.74, 0.82, 1), spec: new C3(0.12, 0.13, 0.16), pow: 30 });
  const massM = K.mat("descentMass", { tex: K.panels(53, { bands: 2, streaks: 6 }), color: new C3(0.42, 0.47, 0.6), spec: new C3(0.3, 0.33, 0.4), pow: 48 });   // the block: darker, smoother
  K.part("descent", wallM); K.part("mass", massM); K.part("stacks", K.dark);
  const T = (...a) => K.slab("descent", ...a, 4), M = (...a) => K.slab("mass", ...a, 4);

  const SF = -55.6, CEIL = -30, Z0 = -25, Z1 = 21;               // floor, ceiling, back and front walls (the reliquary is beyond z 21)
  const YA = ST.Y_END, ZA = ST.Z_END;                            // landing A: where the altar stair ends
  const N2 = 30, R2 = 0.28, ZB = ZA + N2 * ST.RUN, YB = YA - N2 * R2;   // side flights, down to landing B
  const N3 = 15, ZB1 = ZB + 3.6, R3 = (YB - SF) / N3, ZF = ZB1 + N3 * ST.RUN;   // the last flight, to the floor
  const MX = 1.45, FX = 4.8;                                     // half width of the block; outer edge of flights and landings

  // ---------------- the shell ----------------
  // Open two machinery bays above the solid foundation.
  for(const s of [-1,1]){
    const a=s<0?-13:12;
    T(a,a+1,SF-1,CEIL,Z0,-21.55);T(a,a+1,SF-1,CEIL,-3.95,Z1);
    T(a,a+1,SF-1,-47.8,-21.55,-3.95);T(a,a+1,-30.2,CEIL,-21.55,-3.95);
  }
  T(-13, 13, SF - 1, CEIL, Z0, Z0 + 1);
  // The reverse of this wall closes the Reliquary even when the Descent is culled.
  K.part("relPartition", wallM);
  const partition = (...a) => K.slab("relPartition", ...a, 4);
  partition(-13, -3, SF - 1, CEIL, 20, Z1);
  partition(3, 13, SF - 1, CEIL, 20, Z1);
  partition(-3, 3, -51, CEIL, 20, Z1);
  partition(-3, 3, SF - 1, SF, 20, Z1);
  T(-13, 13, SF - 1, SF, Z0, 20);
  // ceiling: a slot along the back wall, and the strip the altar stair comes down through
  T(-13, 13, CEIL, CEIL + 1, Z0 + 1.9, -4.8); T(-13, -1.8, CEIL, CEIL + 1, -4.8, 6); T(1.8, 13, CEIL, CEIL + 1, -4.8, 6); T(-13, 13, CEIL, CEIL + 1, 6, Z1);

  // A vertical section through a sloping pour. Shear instead of rotating a box
  // so its ends butt vertically against the landings. UVs follow the shuttering.
  function pour(part, left, right, z0, z1, y0, y1, depth, grounded=false) {
    const m = K.box(part, right-left, depth, Math.abs(z1-z0), (left+right)/2,
      (y0+y1-depth)/2, (z0+z1)/2, 0, 4);
    const slope = (y1-y0)/(z1-z0);
    const p = m.getVerticesData("position"), n = m.getVerticesData("normal");
    const uv = m.getVerticesData("uv"), col = m.getVerticesData("color");
    for (let i=0; i<p.length/3; i++) {
      const y = p[3*i+1], z = p[3*i+2];
      const weight = grounded ? y/depth+.5 : 1;
      p[3*i+1] += slope*z*weight;
      if (n[3*i+1] && weight) {
        n[3*i+1] /= Math.hypot(1,slope);
        n[3*i+2] = -slope*n[3*i+1];
      }
      if (n[3*i]) {
        uv[2*i] = (m.position.z+z)/4;
        uv[2*i+1] = (y-depth/2)/4;
      }
      const shade = n[3*i+1]<0 ? .42 : y<0 ? .69 : 1;
      for(let j=0;j<3;j++) col[4*i+j] *= shade;
    }
    for (const [kind,data] of [["position",p],["normal",n],["uv",uv],["color",col]]) m.setVerticesData(kind,data);
  }

  // One continuous cap and sill. Deep, regularly spaced voids reveal the
  // machinery without putting a post in the middle of each view.
  function parapet(left,right,z0,z1,y0,y1,bays) {
    const cast = (a,b,top,depth) => pour("descent",left,right,
      z0+(z1-z0)*a,z0+(z1-z0)*b,y0+(y1-y0)*a+top,y0+(y1-y0)*b+top,depth);
    cast(0,1,.27,1.02);
    cast(0,1,1.02,.26);
    for(let i=0;i<=bays;i++) cast(Math.max(0,(i-.22)/bays),Math.min(1,(i+.22)/bays),.76,.49);
  }

  // One mesh for the exposed treads and risers. The eight wear strips run
  // from the shaded back edge across the nosing and down the vertical face.
  const treadMat = K.mat("wornConcrete", { tex: TEX.treads(), color: new C3(.78,.86,1) });
  treadMat._dwNoWarp = true;
  K.part("flight",treadMat);
  const treadData = new BABYLON.VertexData();
  const pos=[], idx=[], uv=[], normals=[];
  function flight(left,right,z0,y0,count,run,rise,solid=false) {
    const dir = Math.sign(run);
    const face = (z,y,Z,Y,ny,nz,row,end) => {
      const base = pos.length/3;
      for (const [u,v] of [[0,0],[1,0],[0,1],[1,1]]) {
        pos.push(u ? right : left,v ? Y : y,v ? Z : z);
        normals.push(0,ny,nz);
        uv.push((u ? 254.5 : 1.5)/256,1-(v ? end : row)/256);
      }
      for(const j of (dir>0 ? [0,1,2,1,3,2] : [0,2,1,1,2,3])) idx.push(base+j);
    };
    for(let i=0;i<count;i++) {
      const z=z0+run*i, y=y0-rise*(i+1), row=(i*5%8)*32;
      face(z,y+rise,z,y,0,dir,row+21.5,row+30.5);
      if (!solid || i<count-1) face(z,y,z+run,y,1,0,row+1.5,row+19.5);
    }
    if (!solid) pour("descent",left,right,z0,z0+run*count,y0-rise,y0-rise*(count+1),.46);
  }

  // The altar flight is carried by a central spine. Its exposed end bridges
  // the last stretch of tunnel. The side flights cantilever from the spine.
  const first = (ST.z(0)-ZB)/ST.RUN;
  M(-MX,MX,SF,YA-.65,Z0+1,ZA);
  pour("mass",-MX,MX,ZB,ZA,ST.y(first)-.65,YA-.65,(ST.y(first)+YA)/2-.65-SF,true);
  const exposed = 100;
  // At the first tread below the soffit, recess the cap into the tunnel
  // return. The top is still buried here, but the sill closes the gap.
  const railStart = Math.floor((ST.y(0)-CEIL)/ST.RISE);
  flight(-1.3,1.3,ST.z(exposed),ST.y(exposed),ST.NS-exposed,-ST.RUN,ST.RISE);
  T(-FX,FX,YA-.84,YA,Z0+1,ZA);
  T(-FX,FX,YB-.84,YB,ZB,ZB1);
  for (const s of [-1,1]) {
    const X = (a,b) => s<0 ? [-b,-a] : [a,b];
    parapet(...X(1.31,1.56),ST.z(railStart),ZA,ST.y(railStart),YA,5);
    parapet(...X(FX-.15,FX+.23),ZA,ZB,YA,YB,3);
    for (const [z0,z1,y] of [[Z0+1,ZA,YA],[ZB,ZB1,YB]]) {
      T(...X(FX-.15,FX+.23),y-.84,y+1.02,z0,z1);
    }
    T(...X(1.6,FX-.15),YB,YB+1.02,ZB1-.22,ZB1);
    flight(...X(MX,FX-.15),ZA,YA,N2,ST.RUN,R2);
    // Solid cheeks on the short flight die into the server floor.
    pour("mass",...X(1.6,1.86),ZB1,ZF-.1,YB+.12,SF,(YB+.12-SF)/2+.05,true);
  }
  M(-1.6,1.6,SF,YB-.84,ZB1-.29,ZB1);
  flight(-1.6,1.6,ZB1,YB,N3,ST.RUN,R3,true);
  Object.assign(treadData,{positions:pos,indices:idx,normals,uvs:uv});
  treadData.applyToMesh(K.put("flight",new BABYLON.Mesh("flight",scene)));

  // ---------------- light ----------------
  const COLD = new C3(0.82, 0.9, 1), GREEN = new C3(0.35, 1, 0.6), TUBE = new C3(0.62, 0.72, 1);   // TUBE: the light of a dead channel. Green is the door, and nothing else in this room
  const glowM = (n, c) => { const m = K.glow(n, c.clone()); m.backFaceCulling = false; m.fogEnabled = false; m._c = c; return m; };
  const plane = (w, h, x, y, z, m, rx, ry) => { const p = mesh.CreatePlane("dl", { width: w, height: h }, scene); p.position.set(x, y, z); p.rotation.set(rx || 0, ry || 0, 0); p.material = m; p.isPickable = false; return p; };
  const halo = (c, sx, sy, x, y, z, bill) => { const h = K.halo(c, 1, bill); h.scaling.set(sx, sy, 1); h.position.set(x, y, z); return h; };
  // the slot over the back wall
  const slotM = glowM("slotM", COLD); plane(24, 0.9, 0, CEIL + 0.9, Z0 + 1.45, slotM, Math.PI / 2);
  const slotH = halo(new C3(0.2, 0.24, 0.34), 26, 22, 0, CEIL - 7, Z0 + 1.1);
  // a slit of light down the front face of the block, over landing B
  const slitM = glowM("slitM", COLD); plane(0.22, 11, 0, YB + 7.5, ZB + 0.02, slitM, 0, Math.PI);
  const slitH = halo(new C3(0.18, 0.22, 0.32), 5, 15, 0, YB + 7.5, ZB + 0.2);
  // the reliquary door: a green line round the opening, and its glow
  const doorM = glowM("doorM", GREEN);
  plane(0.1, 4.6, -3.06, SF + 2.3, 19.98, doorM); plane(0.1, 4.6, 3.06, SF + 2.3, 19.98, doorM); plane(6.22, 0.1, 0, -50.95, 19.98, doorM);
  const doorH = halo(new C3(0.08, 0.3, 0.17), 13, 10, 0, SF + 2.6, 19.7);
  halo(new C3(0.05, 0.2, 0.11), 7, 16, 0, SF + 0.04, 15).rotation.x = Math.PI / 2;                     // lying on the floor toward you
  // the door itself: two heavy leaves with a seam of green between them. They draw apart into the wall when you
  // come near, from either side, and close again behind you.
  const leaves = [-1, 1].map((sg) => { const l = K.box(null, 3, 4.6, 0.5, sg * 1.5, SF + 2.3, 20.5, 0, 4); l.material = massM; l.isPickable = false; return l; });
  const ribs = leaves.map((l, i) => [0.9, 2.1, 3.3].map((y) => { const r = K.box(null, 2.6, 0.12, 0.62, 0, y - 2.3, 0); r.material = K.dark; r.parent = l; r.isPickable = false; return r; })).flat();
  const seamM = glowM("seamM", GREEN), seam = plane(0.07, 4.6, 0, SF + 2.3, 20.22, seamM), seamH = halo(new C3(0.06, 0.26, 0.14), 1.6, 6.5, 0, SF + 2.3, 20.1);
  let doorK = 0, doorWant = 0;
  K.relDoor = { get k() { return doorK; }, meshes: [...leaves, ...ribs, seam, seamH] };

  // ---------------- walking ----------------
  K.W(-FX + 0.3, FX - 0.3, Z0 + 1.4, ZA, YA);
  [-1, 1].forEach((s) => K.W(s < 0 ? -FX + 0.3 : MX + 0.25, s < 0 ? -MX - 0.25 : FX - 0.3, ZA, ZB, YA, YB, "z"));
  K.W(-FX + 0.3, FX - 0.3, ZB, ZB1 - 0.3, YB); K.W(-1.4, 1.4, ZB1 - 0.3, ZB1, YB);
  K.W(-1.4, 1.4, ZB1, ZF, YB, SF, "z");
  const floor = K.W(-11.6, 11.6, Z0 + 1.4, 20, SF);
  K.hole(floor, { x0: -MX - 0.3, x1: MX + 0.3, z0: Z0, z1: ZB + 0.3 });
  K.hole(floor, { x0: -1.9, x1: 1.9, z0: ZB1 - 0.3, z1: ZF - 0.1 });
  K.W(-2.4, 2.4, 19.9, 21.8, SF, SF, null, () => doorK > 0.8);                                          // through the door to the reliquary, once it has opened
  K.look({ x: 0, y: SF + 1.65, z: 20, r: 60, when: (x, y, z) => y < CEIL && z < 19 });      // v39: at eye height (SF + 2 tipped you up at the door, the "flick" into the reliquary)
  // turned round on landing A, the view tips down the side flight you are facing, to landing B, so you see the way on
  [-1, 1].forEach((s) => K.look({ x: s * (MX + FX) / 2, y: YB + 2.6, z: ZB - 0.5, r: 40, arc: 0.9, when: (x, y, z) => y < YA + 2.4 && y > YB + 1.6 && z > ZA - 3.5 && z < ZB - 0.5 }));


  // ---------------- the floor of the void: ribs, the stacks, cables ----------------
  const R = K.R;
  // the door wall is ribbed to 14 m, with a ledge on top; the green rakes across it
  for (let x = 3.75; x < 11.6; x += 0.65) [-1, 1].forEach((s) => T(s < 0 ? -x - 0.3 : x, s < 0 ? -x : x + 0.3, SF, -41.5, 19.62, 20));
  T(-12, 12, -41.5, -41, 19.4, 20);
  [-1, 1].forEach((s) => T(s < 0 ? -3.7 : 3.2, s < 0 ? -3.2 : 3.7, SF, -50.4, 19.5, 20));          // the door's jambs stand proud
  T(-3.7, 3.7, -50.9, -50.4, 19.5, 20);
  // the stacks
  const ledOn = K.glow("ledOn", new C3(1, 0.6, 0.24)), ledOff = K.glow("ledOff", new C3(0.16, 0.08, 0.03));   // the one warm thing here: a votive lamp on each ledOn.fogEnabled = false;
  const leds = [], ROWS = [6.2, 10, 13.8], COLS = [-7.6, -4.7, 4.7, 7.6];
  ROWS.forEach((z, r) => COLS.forEach((x, c) => {
    const h = 2.1 + ((r * 5 + c * 3) % 4) * 0.22;
    T(x - 0.7, x + 0.7, SF, SF + 0.14, z - 0.55, z + 0.55);                                           // a concrete foot
    const led = plane(0.1, 0.1, x + 0.20, SF + 0.14 + h - 0.265, z - 0.65, ledOff); leds.push({ led, r, ph: R() });
    K.hole(floor, { x0: x - 1.13, x1: x + 1.13, z0: z - 1.01, z1: z + 0.91 });
  }));
  // two lines of green let into the floor, from the foot of the stair to the door
  const lineM = glowM("dLine", new C3(0.17, 0.2, 0.29));   // silver: green is kept for the door
  [-1, 1].forEach((s) => plane(0.07, 19.5 - ZF - 0.3, s * 2.3, SF + 0.015, (ZF + 0.3 + 19.5) / 2, lineM, Math.PI / 2));

  // Cold air pools below eye height, with a thin veil across the rack tops.
  const mistC = TEX.canvas(128, 128);
  { const g = mistC.getContext("2d"), im = g.createImageData(128, 128), rnd = TEX.rng(77);
    const oct = [8, 16, 32].map((n) => ({ n, v: [...Array(n * n)].map(() => rnd()) }));
    const val = (o, x, y) => { const n = o.n, fx = x / 128 * n, fy = y / 128 * n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
      const a = (i, j) => o.v[((j + n) % n) * n + ((i + n) % n)], sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
      return (a(x0, y0) * (1 - sx) + a(x0 + 1, y0) * sx) * (1 - sy) + (a(x0, y0 + 1) * (1 - sx) + a(x0 + 1, y0 + 1) * sx) * sy; };
    for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
      const v = val(oct[0], x, y) * 0.55 + val(oct[1], x, y) * 0.3 + val(oct[2], x, y) * 0.15, k = Math.round(255 * Math.pow(Math.max(0, v - 0.18) / 0.82, 1.6)), i = (y * 128 + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = k; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); }
  const MZ0 = Z0 + 1.4, MZ1 = 19.6, mists = [[0.72, 0.32, 1.4, 0.011, 0.004], [1.35, 0.28, 2.1, -0.007, 0.006], [2.38, 0.25, 3.0, 0.005, -0.009]].map(([h, k, sc, vx, vz], i) => {
    const t = new BABYLON.DynamicTexture("mistT" + i, mistC, scene, false, BABYLON.Texture.BILINEAR_SAMPLINGMODE); t.update(); t.wrapU = t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; t.uScale = sc; t.vScale = sc * (MZ1 - MZ0) / 23.2;
    const m = new BABYLON.StandardMaterial("mist" + i, scene); m.disableLighting = true; m.diffuseTexture = t; m.diffuseColor = C3.Black(); m.specularColor = C3.Black();
    m.emissiveColor = new C3(0.26, 0.46, 0.75).scale(k); m.alphaMode = BABYLON.Engine.ALPHA_ADD; m.alpha = 0.999; m.disableDepthWrite = true; m.backFaceCulling = false; m.fogEnabled = false;
    const p = mesh.CreatePlane("mist", { width: 23.2, height: MZ1 - MZ0 }, scene); p.rotation.x = Math.PI / 2; p.position.set(0, SF + h, (MZ0 + MZ1) / 2); p.material = m; p.isPickable = false;
    return { t, m, vx, vz, base: m.emissiveColor.clone() };
  });
  function mistStep(dt, t) { if (reduced?.matches) return; mists.forEach((q, i) => { q.t.uOffset = (q.t.uOffset + q.vx * dt) % 1; q.t.vOffset = (q.t.vOffset + q.vz * dt) % 1; q.m.emissiveColor.copyFrom(q.base.scale(0.85 + 0.15 * Math.sin(t * 0.2 + i * 2))); }); }

  // Shadow the feet and the wall pockets
  // without darkening the tread edges, silver tracks or green lamps.
  function shelterNest(x,y,z) {
    if (Math.abs(y-SF)<.02) {
      const dx=Math.min(...COLS.map(u=>Math.abs(x-u)));
      const dz=Math.min(...ROWS.map(v=>Math.abs(z-v)));
      return 1-.76*Math.max(0,1-Math.hypot(dx/1.9,dz/1.6));
    }
    if (z>=19.98 && x>3.7) return .48;
    return x>11.9 ? .64 : 1;
  }

  // THE STACKS' FACES: a strip of tiny status lights high on the face of each one you come down toward, cold, most
  // burning steady, some blinking, a few dead; three patterns shared round the twelve. Each row's go out with its lamps.
  const rackC = [0, 1, 2].map(() => TEX.canvas(24, 6)), rackT = rackC.map((c) => K.dyn(c));
  const rackOn = rackT.map((t, k) => { const m = K.glow("rackOn" + k, C3.Black()); m.emissiveTexture = t; m.fogEnabled = false; return m; });      /* black: an emissive texture adds to the colour */
  const rackOff = K.glow("rackOff", new C3(0.01, 0.012, 0.016));
  const rackBits = [0, 1, 2].map(() => [...Array(36)].map(() => ({ on: Math.random() < 0.7, rate: Math.random() < 0.2 ? 4 + Math.random() * 8 : Math.random() < 0.5 ? 0.3 : 0, dead: Math.random() < 0.12, c: Math.random() < 0.85 ? [150, 170, 210] : [235, 240, 255] })));
  const strips = [];
  ROWS.forEach((z, r) => COLS.forEach((x, c) => { const h = 2.1 + ((r * 5 + c * 3) % 4) * 0.22; strips.push({ p: plane(0.6, 0.15, x, SF + 0.14 + h - 0.48, z - 0.652, rackOn[(r + c) % 3]), r, k: (r + c) % 3 }); }));
  // On a return, 07 briefly answers before the second row receives power.
  // Ignore the approach once ordinary shutter motion has started.
  const seven = 6;
  const response = K.opts.returning ? halo(new C3(.82,.44,.14), 1.1,.66, 4.7, SF+2.49, 9.24, false) : null;
  if (response) response.setEnabled(false);
  let answer = 0, lastZ = null;
  function answerStep(dt, ctx) {
    const e = ctx.eye;
    const here = ctx.room === 1 && e.y < SF+4.5 && Math.abs(e.x)<3.5;
    if (!here || K.did("lid1")) answer = 0;
    else if (lastZ !== null && e.z > lastZ && e.z > -.8 && e.z < 3.8) {
      K.once("answer07", true, () => { answer = 2.25; K.sfx("relay"); });
    }
    lastZ = here ? e.z : null;
    answer = Math.max(0,answer-dt);
    const k = K.ease(Math.min(1,answer/.85,(2.25-answer)/.55));
    response.setEnabled(k>0);
    response.visibility = k;
    if (K.answerSeven) K.answerSeven(reduced?.matches ? 0 : k);
  }
  let rackAcc = 0;
  function rackStep(dt, t) {
    rackAcc += dt; if (rackAcc < 0.09) return; rackAcc = 0;
    rackC.forEach((cv, k) => { const g = cv.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 24, 6);
      rackBits[k].forEach((b, i) => { if (b.rate && Math.random() < b.rate * 0.09) b.on = !b.on; if (b.dead || !b.on) return; const f = 0.35 + Math.random() * 0.15; g.fillStyle = `rgb(${b.c[0] * f | 0},${b.c[1] * f | 0},${b.c[2] * f | 0})`; g.fillRect((i % 12) * 2, ((i / 12) | 0) * 2, 1, 1); });
      rackT[k].update(); });
    strips.forEach((q,i) => {
      const waiting = response && i === seven && !K.did("lid1");
      q.p.material = waiting ? (answer ? ledOn : rackOff) : leds[i].off ? rackOff : rackOn[q.k];
    });
  }

  // ---------------- the screen on the back wall ----------------
  const BW = 10.4, BH = 7.8, BY = -35.3, BZf = Z0 + 3.1;                 // housing width, height, centre height, its front face
  const S_ = (...q) => K.slab("stacks", ...q);
  S_(-BW / 2 - 0.5, BW / 2 + 0.5, BY - BH / 2 - 0.5, BY + BH / 2 + 0.5, Z0 + 1, BZf - 0.35);                       // the housing
  S_(-BW / 2 - 0.5, BW / 2 + 0.5, BY + BH / 2, BY + BH / 2 + 0.5, BZf - 0.35, BZf); S_(-BW / 2 - 0.5, BW / 2 + 0.5, BY - BH / 2 - 0.5, BY - BH / 2, BZf - 0.35, BZf);   // bezel, top and bottom
  [-1, 1].forEach((s) => {
    S_(s < 0 ? -BW / 2 - 0.5 : BW / 2, s < 0 ? -BW / 2 : BW / 2 + 0.5, BY - BH / 2, BY + BH / 2, BZf - 0.35, BZf);   // bezel, sides
    [1.9, 4.2].forEach((x) => K.box("stacks", 0.22, CEIL - (BY + BH / 2 + 0.5), 0.22, s * x, (CEIL + BY + BH / 2 + 0.5) / 2, Z0 + 2.4));   // hung from the ceiling on four rods
    // its cables: out of the flank and down to the floor like hair, and a pair up into the ceiling
    for (let k = 0; k < 2; k++) {
      const x0 = s * (BW / 2 + 0.45), y0 = BY + 2.6 - k * 1.3, fx = s * (7.4 + K.R() * 3.6), fz = Z0 + 2 + K.R() * 5;
      K.put("stacks", mesh.CreateTube("c", { path: BABYLON.Curve3.CreateCatmullRomSpline([new V3(x0, y0, Z0 + 2.2), new V3(x0 + s * 0.9, y0 - 1.6, Z0 + 2.3), new V3((x0 + fx) / 2 + s * 0.5, (y0 + SF) / 2 - 2, (Z0 + 2 + fz) / 2), new V3(fx, SF + 0.4, fz), new V3(fx + s * 0.4, SF + 0.06, fz + 1.2)], 5, false).getPoints(), radius: 0.07 + K.R() * 0.05, tessellation: 5 }, scene));
    }
  });
  const bigLamp = K.glow("bigLamp", new C3(0.8, 0.88, 1)); bigLamp.fogEnabled = false;
  { const p = mesh.CreatePlane("bl", { width: 0.16, height: 0.07 }, scene); p.position.set(BW / 2 - 0.6, BY - 4.12, BZf + 0.255); p.rotation.y = Math.PI; p.material = bigLamp; p.isPickable = false; }
  // THE MAKER'S PLATE (an easter egg, SITE.maker). The plate under the glass is the one thing on the landing you can
  // touch that isn't the way on. Tap it: the screen stops what it is doing and shows who built the place (`makerT`
  // s), and the line is said. Tap it again while it shows: the menu opens at the credit, with the links.
  let makerT = 0;
  if (S.maker) { const p = mesh.CreatePlane("makerPlate", { width: 1.5, height: 0.7 }, scene); p.position.set(BW / 2 - 0.6, BY - 4.12, BZf + 0.32); p.rotation.y = Math.PI; p.visibility = 0; K.tap(p, "maker", {live:()=>bigOn && scene.activeCamera.position.y < -22 && scene.activeCamera.position.y > -46}); }
  const bigC = TEX.canvas(96, 72), bg = bigC.getContext("2d"), bigT = K.dyn(bigC), bigM = K.glow("bigCRT", C3.Black()); bigM.emissiveTexture = bigT; bigM.fogEnabled = false; bigM.backFaceCulling = false;
  window.bethGlass(scene, bigM, BY, BZf);
  const bigH = K.halo(new C3(0.085, 0.105, 0.16), 1); bigH.scaling.set(21, 16, 1); bigH.position.set(0, BY, BZf + 0.66);
  const bigFloor = K.halo(new C3(0.07, 0.088, 0.135), 1); bigFloor.scaling.set(9, 7, 1); bigFloor.position.set(0, YA + 0.04, ZA - 2.2); bigFloor.rotation.x = Math.PI / 2;   // its light on landing A
  // its light thrown out into the haze over the void, toward the stair, dust turning in it; it dies with the screen
  const screenShaft = K.shaft({ name: "screenShaft", p: new V3(0, BY, BZf + 0.61), u: new V3(BW * 0.45, 0, 0), v: new V3(0, BH * 0.45, 0), d: new V3(0, -7, 18), spread: 1.35, k: 0.075, color: new C3(0.62, 0.7, 0.95) });
  const screenDust = K.motes([screenShaft], 70);
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  // what it says: SITE.crt, a line at a time, typed out, held, wiped; snow and a ghost of the symbol between
  const SAY = (S.crt && S.crt.length ? S.crt : ["are you still there"]).map((l) => { const out = [""]; String(l).split(" ").forEach((w) => { const i = out.length - 1; if ((out[i] + " " + w).trim().length > 15 && out[i]) out.push(w); else out[i] = (out[i] + " " + w).trim(); }); return out; });
  let markOff = 0, markSet = false;                               // the mark's clock (drawBig), set as you come out of the ceiling
  let bigK = 1, bigOn = true, bigAcc = 0, bigDrawn = 1, sayI = 0, sayT0 = -1;
  // CAM 02. When you stand on landing A, under it, the screen stops showing the chapel and shows the landing instead,
  // from high behind you: the parapets, the two stair heads, the glow of the screen itself on the floor, and one
  // small figure standing in it, which moves when you move. It cuts back when you leave.
  let visitorTime = 0, camYou = 0, youX = 0, youZ = 0;
  function drawYou(t) {
    const g = bg, W = 96, H = 72, jit = Math.random() < 0.06 ? 1 : 0;
    g.fillStyle = "#06080e"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#121722"; g.beginPath(); g.moveTo(30, 20); g.lineTo(66, 20); g.lineTo(90, 66); g.lineTo(6, 66); g.fill();                    // the landing
    g.fillStyle = "rgba(150,172,215,0.16)"; g.beginPath(); g.moveTo(36, 20); g.lineTo(60, 20); g.lineTo(68, 40); g.lineTo(28, 40); g.fill();    // the screen's own light on it
    g.fillStyle = "#c9d6f2"; g.fillRect(34, 6, 28, 12); g.fillStyle = "#06080e"; g.fillRect(36, 8, 24, 8); g.fillStyle = "#c9d6f2"; g.fillRect(47, 11, 2, 3);   // the screen, and in it, the screen
    g.fillStyle = "#04050a"; g.fillRect(6, 62, 22, 10); g.fillRect(68, 62, 22, 10);                                                             // stair heads
    const k = Math.max(0, Math.min(1, (youZ - (Z0 + 1.4)) / (ZA - Z0 - 1.4))), fy = 24 + k * 38, fx = 48 - youX / FX * (14 + k * 22) + jit, sc = 0.6 + k * 0.7;
    g.fillStyle = "rgba(0,0,0,0.5)"; g.fillRect(fx - 2 * sc, fy, 5 * sc, 2);
    g.fillStyle = "#dfe8fa"; g.fillRect(fx - sc, fy - 7 * sc, 2 * sc + 1, 7 * sc); g.fillRect(fx - sc * 0.5, fy - 9.5 * sc, sc + 1, 2.5 * sc);   // you
    // An impossible second visitor descends the other stair, on the monitor only.
    const age=t+markOff-visitorTime;
    if (age>.5 && age<4.7) {
      const x=fx>48?25:70, y=Math.floor(61-(age-.5)*6);
      g.fillStyle="#acb9cd";g.fillRect(x,y-8,3,3);g.fillRect(x-1,y-5,5,7);
      g.fillRect(x,y+2,1,3);g.fillRect(x+2,y+2,1,age*7%2<1?2:4);
    }
    for (let i = 0; i < 160; i++) { g.fillStyle = Math.random() < 0.3 ? "#6c7890" : "#2a3142"; g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1); }
    PX.text(g, "CAM 02", 4, 6, { font: PX.LABEL, size: 5, color: "#c9d4ea" }); if ((t * 1.2 | 0) % 2) { g.fillStyle = "#c9d4ea"; g.fillRect(W - 8, 4, 3, 3); }
    g.fillStyle = "rgba(0,0,0,0.34)"; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    bigT.update();
  }
  function drawMaker(t) {            // the plate's answer: snow, and who made this, as if the screen had a maker's card in it
    const g = bg, W = 96, H = 72, M = S.maker;
    g.fillStyle = "rgba(2,3,6,0.6)"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const v = 30 + Math.random() * 60; g.fillStyle = `rgb(${v * 0.75 | 0},${v * 0.85 | 0},${v | 0})`; g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1); }
    const a = Math.min(1, (7 - makerT) * 3, makerT * 2) * (Math.random() < 0.06 ? 0.4 : 1);
    const handle = String(M.handle || "").replace(/^@/, "").replace(/\./g, " ").toUpperCase();
    PX.text(g, handle, W / 2, 30, { size: 9, color: "#e6eeff", align: "center", alpha: a });
    PX.text(g, M.siteLabel || "", W / 2, 44, { size: 9, color: "#9fb0d0", align: "center", alpha: a * 0.85 });
    if (makerT < 5.5) PX.text(g, "tap again", W / 2, 60, { size: 9, color: "#5c6a88", align: "center", alpha: a * (0.6 + 0.4 * Math.sin(t * 5)) });
    g.fillStyle = "rgba(0,0,0,0.3)"; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    bigT.update();
  }
  function drawBig(t) {
    if (makerT > 0 && bigK >= 0.999) return drawMaker(t);
    t -= markOff;                                                    // the mark's clock, set as you come out of the ceiling (update)
    const g = bg, W = 96, H = 72;
    g.fillStyle = "#020305"; g.fillRect(0, 0, W, H);
    if (bigK >= 0.999 && camYou > 0) return drawYou(t);
    if (bigK < 0.999) {                                              // switching off (or on): the picture folds to a line, the line to a dot
      const k = bigK, w = k > 0.35 ? W : Math.max(2, W * (k / 0.35)), h = k > 0.35 ? Math.max(1, H * (k - 0.35) / 0.65) : 1;
      if (k > 0.02) { g.fillStyle = k > 0.35 ? "#222b3d" : "#e6eeff"; g.fillRect((W - w) / 2, (H - h) / 2, w, h); g.fillStyle = "#e6eeff"; g.fillRect((W - w) / 2, H / 2 - 0.5, w, 1); }
      return bigT.update();
    }
    // ON: it sleeps in dark snow, a slow phosphor that never quite clears (each frame lays only a veil of black over
    // the last); every 16 s the mark surfaces out of the snow, made of the snow, and goes under again; one time in
    // three one of her lines (SITE.crt) comes up under it, small and low. A tear, scan lines, a band rolling down,
    // the corners dark like the glass is curved.
    const cyc = t % 16, show = cyc > 5 && cyc < 12 ? Math.pow(Math.sin((cyc - 5) / 7 * Math.PI), 1.5) : 0;
    g.fillStyle = "rgba(2,3,6,0.5)"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 150; i++) { const v = 30 + Math.random() * 70; g.fillStyle = `rgb(${v * 0.75 | 0},${v * 0.85 | 0},${v | 0})`; g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1); }
    // Registration marks on the tube. A phosphor trace follows the descending visitor.
    const lock = Math.max(0, Math.min(1, (4-youZ)/17));
    const cx0=48+Math.round(7*Math.sin(t*.64)*(1-lock));
    g.fillStyle="#54617a";
    for(let k=0;k<13;k++){
      const x=12+k*6;g.fillRect(x,8,1,k%3?1:3);g.fillRect(x,62,1,1);
    }
    for(let j=0;j<64;j++){
      const a=j*Math.PI/32,x=cx0+Math.round(Math.cos(a)*22),y=35+Math.round(Math.sin(a)*22);
      g.fillStyle=j%4?"#344461":"#a4b5cf";g.fillRect(x,y,1,1);
    }
    for(const sign of [-1,1]){
      g.fillStyle="#aab9d9";g.fillRect(cx0+sign*26,31,1,9);g.fillRect(cx0+sign*26-3,35,7,1);
    }
    g.fillStyle="rgba(150,175,210,.32)";MARK.draw(g,cx0,17,36,2,40,20);
    if (show > 0.02) {
      const cx = W / 2 + (Math.random() < 0.05 ? ((Math.random() * 3) | 0) - 1 : 0);
      g.fillStyle = `rgba(150,170,225,${0.1 * show})`; MARK.draw(g,cx,8,48,6,38,28,5);
      const points=MARK.curved?MARK.mask(48).points:null;
      for (let i = 0; i < 420 * show; i++) {                                     // the mark, out of the snow
        let x,y;
        if(points){
          const point=points[Math.floor(Math.random()*points.length)];
          x=cx+point[0]; y=8+point[1];
        }else if(MARK.style==="cross"){
          const onBar=Math.random()<.6;
          x=onBar?cx-2+Math.random()*4:cx-12+Math.random()*24;
          y=onBar?9+Math.random()*46:39+Math.random()*3;
        }else{
          const t=Math.random();
          y=8+t*48;
          x=cx+(Math.random()<.5?-7:7)+(2*Math.random()-1)*MARK.radius(t,6);
        }
        const v = 150 + Math.random() * 105; g.fillStyle = `rgb(${v * 0.85 | 0},${v * 0.9 | 0},${v | 0})`; g.fillRect(x | 0, y | 0, 1, 1);
      }
      const L = SAY[((t / 48) | 0) % SAY.length];
      if (((t / 16) | 0) % 3 === 2 && cyc > 7 && cyc < 11) L.forEach((ln, i) => PX.text(g, ln, W / 2, 62 - (L.length - 1 - i) * 8, { size: 9, color: "#c9d4ea", align: "center", alpha: 0.75 * Math.min(1, (cyc - 7) * 2, (11 - cyc) * 2) * (Math.random() < 0.08 ? 0.3 : 1) }));
    }
    if (Math.random() < 0.1) { const y = (Math.random() * H) | 0; g.drawImage(bigC, 0, y, W, 4, ((Math.random() - 0.5) * 10) | 0, y, W, 4); }   // a tear
    g.fillStyle = "rgba(0,0,0,0.3)"; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    const ry = (t * 11) % (H + 20) - 10; g.fillStyle = "rgba(170,190,235,0.06)"; g.fillRect(0, ry, W, 6);   // a band rolling down
    const vg = g.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.66); vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,0.55)"); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    if ((t * 1.2 | 0) % 2) { g.fillStyle = "#8d9ab4"; g.fillRect(W - 7, 4, 2, 2); }
    bigT.update();
  }
  // v37 THE WAY DOWN, one look from the top of the altar stair to landing A (going down; going back up it is level):
  // in the tunnel the view hangs low, on the treads (0.55 rad); from step 100 to 124, as the tunnel lets you out into
  // the void, it lifts slowly onto THE SCREEN, then returns to the steps before the landing (tipping up to it, at
  // most 0.42, as you come under it).
  const smooth = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
  K.look({ when: (x, y, z) => Math.abs(x) < 1.4 && z > ZA + 0.05 && z < ST.z(2) && y - 1.65 > YA + 0.25 &&
    // The nave shares this entire footprint. Sample the walking ramp at this z,
    // including its first few treads before the room label changes.
    Math.abs(y - 1.65 - ST.y((ST.z(0) - z) / ST.RUN)) < ST.RISE * 1.25, p: (x, y, z, a) => {
    if (Math.cos(a) > 0.3) return null;                                        // facing back up the stair
    const i = (ST.z(0) - z) / ST.RUN, scr = bigOn ? Math.max(-0.42, -Math.atan2(BY - y, Math.max(0.5, z - BZf))) : 0.3;
    const k = smooth(100, 124, i), land = smooth(132, 146, i); // give the walker eight full treads to see the turn
    return (0.55 * (1 - k) + scr * k) * (1 - land) + 0.38 * land;
  } });
  // On landing A the view is level. Turned round toward a side flight, it tips down as you come up to the top of it
  // (from 3 m short), so the way on opens up under you; on the flight the look above (to landing B) takes over.
  // v39: from anywhere on the landing, heading anywhere near either flight's head (within ~95 degrees), it tips down as
  // you go, from 5.5 m away to full (0.5) at 1 m: so turning round off the screen you are soon looking down the way on
  K.look({ when: (x, y, z) => Math.abs(y - 1.65 - YA) < 0.3 && z > Z0 + 1 && z <= ZA + 0.05, p: (x, y, z, a) => {
    let best = 0;
    [-1, 1].forEach((s) => {
      const hx = s * (MX + FX) / 2 - x, hz = ZA + 0.3 - z, d = Math.hypot(hx, hz);
      const face = smooth(-0.1, 0.5, (Math.sin(a) * hx + Math.cos(a) * hz) / Math.max(0.01, d));
      best = Math.max(best, 0.5 * face * smooth(5.5, 1, d));
    });
    return best;
  } });
  // v38 LANDING B: level, and coming up to the last flight (down the middle, to the door) it tips down at it from
  // about 1.3 m short, so you see the steps before you take them
  // v39 THE LAST FLIGHT: looking down the steps, easing up to the door over the last few
  K.look({ when: (x, y, z) => Math.abs(x) < 1.7 && z > ZB1 + 0.05 && z < ZF + 0.5 && y - 1.65 < YB - 0.05 && y - 1.65 > SF + 0.05, p: (x, y, z, a) => {
    if (Math.cos(a) < 0.3) return null;
    return 0.45 * (1 - smooth(0.7, 1, (z - ZB1) / (ZF - ZB1)));
  } });
  K.look({ when: (x, y, z) => Math.abs(y - 1.65 - YB) < 0.3 && z > ZB - 0.2 && z <= ZB1 + 0.05, p: (x, y, z, a) => {
    if (Math.cos(a) < 0.3 || Math.abs(x) > 2.2) return 0;
    return 0.5 * smooth(ZB1 - 1.6, ZB1 - 0.1, z);
  } });

  // ---------------- the congregation: monitors hung through the void ----------------
  // The TV from blender/kit.blend (crt_body, crt_glass), 28 of them, each on its own cable from the ceiling, turned in
  // to the axis and back up the way you come. They hang a little askew and turn and sway on their cables, slowly,
  // one or two more than the rest. Two per row still show something (snow, now and then the
  // mark), one picture per band, and the bands go out rank by rank behind you as before. Instanced: a few draw calls.
  const HR = TEX.rng(203), hung = [], kitCRT = K.kit && K.kit.crt && K.kit.crt.crt_body && K.kit.crt.crt_glass;
  const bandC = [0, 1, 2].map(() => TEX.canvas(48, 36)), bandT = bandC.map((c) => { const t = K.dyn(c); if (kitCRT) { t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE; t.vScale = -1; } return t; });
  const bandM = bandT.map((t, k) => { const m = K.glow("hung" + k, C3.Black()); m.emissiveTexture = t; m.fogEnabled = false; m.backFaceCulling = false; return m; });
  const deadGlassM = K.mat("hungDead", { color: new C3(0.015, 0.02, 0.026), spec: new C3(0.55, 0.6, 0.7), pow: 80 });
  const srcBody = kitCRT ? K.kit.crt.crt_body.clone("hungBody") : K.box(null, 1.2, 0.95, 1.0, 0, 0, 0);
  srcBody.setEnabled(true); srcBody.rotationQuaternion = null; srcBody.material = K.receiver || K.dark; srcBody.isPickable = false; srcBody.position.set(0, -500, 0);
  const srcGlass = [...bandM, deadGlassM].map((m, k) => {
    const g = kitCRT ? K.kit.crt.crt_glass.clone("hungGlass" + k) : mesh.CreatePlane("hungGlass" + k, { width: 0.96, height: 0.72, sideOrientation: BABYLON.Mesh.DOUBLESIDE }, scene);
    g.setEnabled(true); g.rotationQuaternion = null; g.material = m; g.isPickable = false; g.position.set(0, -500, 0); if (!kitCRT) g.bakeTransformIntoVertices(BABYLON.Matrix.Translation(0, 0, -0.51));
    return g;
  });
  let pewScreen, feed, nextFeed = 0;
  const srcCable = K.box(null, 0.045, 1, 0.045, 0, 0, 0); srcCable.material = K.dark; srcCable.isPickable = false; srcCable.position.set(0, -500, 0);
  for (let n = 0; n < 7; n++) for (let q = 0; q < 4; q++) {      // two ranks a side, seven deep, stepping down toward the door like lamps hung down a nave
    const side = q < 2 ? -1 : 1, outer = q % 2, z = -16 + n * 5.5, x = side * (outer ? 10.3 : 7.1), y = (outer ? -34.2 : -37) - n * 1.85, sc = outer ? 1.0 : 1.3;
    const aim = Math.atan2(-x, -6), band = n < 2 ? 0 : n < 5 ? 1 : 2, alive = outer === ((n + (side > 0 ? 1 : 0)) % 2);
    const pivot = new BABYLON.TransformNode("hungP", scene); pivot.position.set(x, CEIL, z);
    const body = srcBody.createInstance("hb"); body.parent = pivot; body.position.set(0, y - CEIL, 0); body.scaling.setAll(sc);
    body.rotation.set((HR() - 0.5) * 0.22, aim + Math.PI + (HR() - 0.5) * 0.3, (HR() - 0.5) * 0.18 + (n % 3 === 0 && outer ? 0.45 : 0));    // askew; now and then one hangs by a corner
    // One live chapel feed replaces an inner set after RETURN.
    const returning = K.pewView && n===1 && q===2;
    const glass = returning ? srcGlass[0].clone("pewScreen") : srcGlass[alive ? band : 3].createInstance("hg");
    glass.parent = body; glass.position.set(0,0,0);
    if (returning) pewScreen = glass;
    const top = y + 0.5 * sc, cable = srcCable.createInstance("hc"); cable.parent = pivot; cable.scaling.y = CEIL - top; cable.position.set(0, (top - CEIL) / 2, 0);
    // Only sets in the two rotor wakes respond. Keep the cable anchored and
    // let glass, body and cable swing together as one suspended load.
    const radius = Math.hypot(y + 39, z + 12.75);
    const wake = side * Math.max(0, 1 - (radius/8)**2) * (outer ? 1 : .55);
    hung.push({ pivot, wake, ph: HR() * 6.3, amp: 0.008 + HR() * 0.012 + (HR() < 0.08 ? 0.04 : 0), twist: 0.03 + HR() * 0.05 });
  }
  const hungMeshes = [srcBody, ...srcGlass, srcCable];
  function drawBand(k, live, t) {             // one small picture per band: faint snow, a roll, now and then the mark; `live` 0..1 dims it
    const g = bandC[k].getContext("2d"), W = 48, H = 36;
    g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    if (live > 0.03) {
      const br = live * (reduced?.matches ? .75 : .83 + Math.sin(t * .7 + k) * .13);
      g.fillStyle = `rgb(${(32 * br) | 0},${(43 * br) | 0},${(61 * br) | 0})`; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) { const v = (90 + Math.random() * 110) * br; g.fillStyle = `rgb(${v * 0.8 | 0},${v * 0.88 | 0},${v | 0})`; g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1); }
      if (((t * 0.25 + k * 1.7) | 0) % 5 === 0) { g.fillStyle = `rgba(220,230,255,${0.7 * br})`; MARK.draw(g,24,6,22,2,20,12); }      // the mark
      g.fillStyle = "rgba(0,0,0,.32)";
      for (let row=1;row<H;row+=3) g.fillRect(0,row,W,1);
      const ry = reduced?.matches ? 18 : (t * 9 + k * 13) % (H + 10) - 5; g.fillStyle = `rgba(170,185,220,${0.12 * br})`; g.fillRect(0, ry, W, 3);
    }
    bandT[k].update();
  }
  [0, 1, 2].forEach((k) => drawBand(k, 1, 0)); drawBig(0);
  [wallM, massM].forEach((m) => (m.maxSimultaneousLights = 5));                                   // the screen's green is the fifth light on the concrete here

  // ---------------- v16: found things, marks, the lens, and the ones that fall ----------------
  // the lens: wide as the tunnel lets you out into the void (it falls away under you), easing back by the floor
  K.lens({ when: (x, y, z) => y < CEIL + 1.7 && y > YB + 1 && z < Z1, f: 1.17 });
  K.lens({ when: (x, y, z) => y <= YB + 1 && y > SF + 4.5 && z < Z1, f: 1.07 });
  // THE ONES THAT FALL. Over the foot of each side flight one more monitor hangs on its single cable, low, right over
  // where you are about to walk, its glass alive and turned up the stair at you. When you are a few steps above it the
  // cable parts: a spark, and it comes down on landing B in front of you and breaks. It lies there; you go round it.
  // Keep the breakaway pair brightest, with the same rolling signal on the glass.
  const fallGlassM = glowM("fallGlass", new C3(.22,.29,.4));
  fallGlassM.emissiveTexture = bandT[2];
  const fallers = [-1, 1].map((s) => {
    const x = s * 3.95, z = ZB + 2.2, y = YB + 3.7;
    let body, gl;
    if (kitCRT) {                           // the TV from the kit, glass toward you, tilted up the stair
      body = K.kit.crt.crt_body.clone("fallBody"); gl = K.kit.crt.crt_glass.clone("fallGlass");
      [body, gl].forEach((m) => { m.setEnabled(true); m.rotationQuaternion = null; m.isPickable = false; });
      body.position.set(x, y, z); body.rotation.set(0.25, 0, 0); body.scaling.setAll(1.1); gl.parent = body; gl.position.set(0, 0, 0); gl.material = fallGlassM;
    } else {
      body = K.box(null, 1.35, 1.08, 1.15, 0, 0, 0); body.position.set(x, y, z); body.rotation.set(-0.25, Math.PI, 0);
      gl = plane(1.06, 0.8, 0, 0, 0.59, fallGlassM, 0, Math.PI); gl.parent = body;
    }
    body.material = K.receiver || K.dark; body.isPickable = false;
    const cable = K.box(null, 0.06, CEIL - (y + 0.55), 0.06, x, (CEIL + y + 0.55) / 2, z); cable.material = K.dark; cable.isPickable = false;
    const h = halo(new C3(0.1, 0.12, 0.19), 3, 2.4, x, y + 0.2, z - 0.8, true);
    return { s, x, y, z, body, gl, cable, h, state: 0 };
  });
  K.blocker((x, z, y) => Math.abs(y - YB) < 0.5 && fallers.some((f) => f.state === 2 && Math.hypot(x - f.x, z - f.z) < 0.8));
  function fallStep(dt, t, e) {
    fallers.forEach((f) => {
      if (f.state) return;
      const near = Math.max(0, Math.min(1, (16 - Math.hypot(e.x - f.x, e.z - f.z)) / 9));
      f.body.rotation.z = Math.sin(t * 1.1 + f.s) * (0.02 + near * 0.05); f.h.visibility = (0.4 + near * 0.6) * (Math.random() < 0.92 ? 1 : 0.3);
      if (e.x * f.s > 1 && e.z > ZB - 6.2 && e.z < ZB && e.y < YA + 1 && e.y > YB + 1) {
        f.state = 1; K.spark(f.x, f.y + 0.7, f.z, 2.6, true); K.sfx("snap"); setTimeout(() => K.spark(f.x, f.y + 1.6, f.z, 1.3, true), 140);
        f.h.visibility = 0; K.fx.kick = Math.max(K.fx.kick, 0.1);
        K.fallIn(f.body, { floor: YB + 0.5, spin: [0.9, 0.2, 0.7 * f.s], land: () => { f.state = 2; f.gl.setEnabled(false); f.body.rotation.set(0.3, (kitCRT ? 0 : Math.PI) + 0.4 * f.s, 0.42 * f.s); K.sfx("crash"); K.fx.shake = 0.5; K.spark(f.x, YB + 0.8, f.z, 3.2, true); K.dustFall(f.x, YB + 0.5, f.z, 24, 1, 0.4); } });
      }
    });
  }

  let slotL = null, slitL = null, doorL = null, bigL = null, a = 1, b = 1, done = false, hungAcc = 0;
  const lit = (m, k) => m.emissiveColor.set(m._c.r * k, m._c.g * k, m._c.b * k);
  return {
    spawn: { x: 3.2, y: YA, z: ZA - 2.2, a: 0, pitch: 0.3 },
    kinds: {
      maker: () => {
        if (!bigOn) return null;
        if (makerT > 0.3) { makerT = 0; return { sfx: "click", credit: true }; }
        makerT = 7; K.fx.kick = Math.max(K.fx.kick, 0.1);
        return { sfx: "static", line: S.maker.line || S.maker.name };
      },
    },
    panels: {},
    lights(merged) {
      K.shelter(merged.descent, shelterNest);
      if (pewScreen) {
        const eye = new BABYLON.FreeCamera("naveMonitor",new V3(1.25,2.12,16.08),scene);
        eye.layerMask = 0x10000001;
        eye.minZ = .12; eye.maxZ = 36; eye.fov = .94;
        eye.setTarget(new V3(2.53,.99,18.5));
        feed = new BABYLON.RenderTargetTexture("pewFeed",{width:96,height:72},scene,false,false,
          BABYLON.Engine.TEXTURETYPE_UNSIGNED_BYTE,false,BABYLON.Texture.NEAREST_SAMPLINGMODE);
        feed.activeCamera = eye;
        if (kitCRT) { feed.vScale = -1; feed.vOffset = 1; }
        feed.renderList = K.pewView(merged);
        feed.renderParticles = false;
        feed.refreshRate = 0;
        scene.customRenderTargets.push(feed);
        const tv = K.glow("pewPicture",C3.Black());
        tv.fogEnabled = false; tv.backFaceCulling = false; tv.emissiveTexture = feed;
        pewScreen.material = tv;
      }
      const inc = [merged.descent, merged.relPartition, merged.mass, merged.flight, merged.stacks, ...leaves, ...ribs, ...hungMeshes, ...fallers.map((f) => f.body), ...fallers.map((f) => f.cable)].filter(Boolean);
      K.hemi("dHemi", new C3(0.1, 0.13, 0.22), new C3(0.025, 0.032, 0.05), 0.72, inc);
      slotL = new BABYLON.PointLight("dSlot", new V3(0, CEIL - 2.5, Z0 + 4), scene);
      slotL.diffuse = COLD; slotL.specular = COLD; slotL.range = 46; slotL.includedOnlyMeshes = inc;
      slitL = new BABYLON.PointLight("dSlit", new V3(0, YB + 5, ZB + 3.5), scene);
      slitL.diffuse = COLD; slitL.specular = COLD; slitL.range = 30; slitL.includedOnlyMeshes = inc;
      doorL = new BABYLON.PointLight("dDoor", new V3(0, SF + 2.6, 17.5), scene);
      doorL.diffuse = GREEN; doorL.specular = GREEN; doorL.intensity = 1.1; doorL.range = 26; doorL.includedOnlyMeshes = inc;
      bigL = new BABYLON.PointLight("dBig", new V3(0, BY - 0.5, BZf + 4.5), scene);
      bigL.diffuse = TUBE; bigL.specular = TUBE; bigL.intensity = 1.5; bigL.range = 36; bigL.includedOnlyMeshes = [merged.descent, merged.mass, merged.flight].filter(Boolean);
    },
    update(dt, t, ctx) {
      // the door answers anyone within a few steps of it, on either side
      const e = ctx.eye, want = e.y < SF + 4 && Math.abs(e.z - 20.5) < 7.5 && Math.abs(e.x) < 7 ? 1 : 0;
      if (want !== doorWant) { doorWant = want; if (ctx.room === 1 || ctx.room === 2) K.sfx("stone"); }
      if (doorK !== doorWant) {
        doorK = Math.max(0, Math.min(1, doorK + (doorWant ? dt : -dt) / 2.4));
        const o = K.ease(doorK); leaves.forEach((l, i) => (l.position.x = (i ? 1 : -1) * (1.5 + 2.95 * o)));
        seam.visibility = seamH.visibility = 1 - Math.min(1, doorK * 4);
      }
      if (response) answerStep(dt, ctx);
      if (ctx.room !== 1 || !slotL) {
        K.fx.mill = 0;
        screenDust.gravity.x = 0;
        return;
      }
      fallStep(dt, t, e);
      if (feed) {
        // Refresh this small, five-mesh view only while the tube is in sight.
        feed.level = 2.55*a;
        if (a>.04 && t>=nextFeed && ctx.camera.isInFrustum(pewScreen)) {
          nextFeed=t+(K.mobile ? .5 : .33);
          feed.resetRefreshCounter();
        }
      }
      { const on = Math.abs(e.y - 1.65 - YA) < 0.6 && e.z < ZA - 0.4 ? 1 : 0; if (on && !camYou) { visitorTime=t; K.sfx("static"); K.fx.kick = Math.max(K.fx.kick, 0.08); } camYou = on; youX = e.x; youZ = e.z; }
      const y = ctx.eye.y - 1.65, k = Math.min(1, dt * 1.2);
      // A distant joint gives way across the CRT beam on the first descent.
      const tread = (ST.z(0)-e.z)/ST.RUN;
      K.once("beamDust", Math.abs(e.x)<1.35 && tread>=121 && tread<128 &&
        Math.abs(y-ST.y(tread))<ST.RISE*1.25 && ctx.camera.getForwardRay().direction.z<-.3, () => {
        K.sfx("stone");
        if (!reduced?.matches) K.dustFall(3.6, CEIL-.3, BZf+6, 44, .8, -4);
      });
      // the symbol comes up out of the snow just as you come out of the ceiling, and holds while you come down toward it
      // (its 16 s cycle used to run on its own, so you could walk the whole stair and never see it). Once each way down.
      if (!markSet && e.z < ST.z(108) && e.z > ST.z(118) && y > YA) { const c = (t - markOff) % 16; if (c < 5 || c > 12) markOff = t - 4.7; markSet = true; }
      if (e.z > ST.z(104)) markSet = false;
      const wantA = y > YA - 4 ? 1 : 0, wantB = y > YB - 1.5 ? 1 : 0;
      if ((wantA < 0.5 && a > 0.98) || (wantB < 0.5 && b > 0.98)) K.sfx("clank");                        // a breaker goes, somewhere above you
      a += (wantA - a) * k; b += (wantB - b) * k;
      slotL.intensity = 1.8 * a; lit(slotM, a); slotH.visibility = a;
      slitL.intensity = 1.26 * b; lit(slitM, b); slitH.visibility = b;
      // the screen: dies with the slot (folds to a line, then a dot), wakes again if you climb back
      bigOn = wantA > 0.5; const bk0 = bigK; bigK = Math.max(0, Math.min(1, bigK + (bigOn ? dt / 0.9 : -dt / 0.45)));
      if (bk0 > 0.999 && bigK <= 0.999) { K.sfx("static"); K.fx.kick = Math.max(K.fx.kick, 0.12); }
      const flick = bigK > 0.999 ? 0.88 + Math.sin(t * 9) * 0.05 + (Math.random() < 0.04 ? -0.3 : 0) : bigK * 0.5;
      bigL.intensity = 1.5 * flick; bigH.visibility = flick; bigFloor.visibility = flick; bigLamp.emissiveColor.set(0.8 * bigK, 0.88 * bigK, bigK);
      if (makerT > 0) makerT = Math.max(0, makerT - dt);
      bigAcc += dt; if ((bigK > 0 && bigAcc > (bigK < 0.999 ? 0.03 : 0.1)) || (bigK === 0 && bigDrawn !== 0)) { bigAcc = 0; bigDrawn = bigK; drawBig(t); }
      hungAcc += dt; if (hungAcc > 0.16) { hungAcc = 0; drawBand(0, a, t); drawBand(1, b, t); drawBand(2, 1, t); }
      // Nine blade passages per revolution. The two banks have a phase
      // offset, so the dust in the middle of the beam drifts back and forth.
      const beat = (K.rotorPhase || 0) * 9;
      const still = reduced?.matches;
      screenDust.gravity.x = still ? 0 : .19 * Math.sin(beat - .8);
      for (const h of hung) {
        const pressure = still ? 0 : h.wake * (.027 + .019 * Math.sin(beat + (h.wake > 0 ? 1.62 : 0) - h.ph*.2));
        h.pivot.rotation.set(h.amp * Math.sin(t*.41 + h.ph),
          h.twist * Math.sin(t*.13 + h.ph*2) + pressure*.65,
          h.amp * Math.sin(t*.33 + h.ph*1.3) - pressure);
      }
      const range = Math.hypot(13.35 - Math.abs(e.x), e.y + 39, e.z + 12.75);
      K.fx.mill = smooth(0, 1, (20 - range)/10) * (.86 + .14*Math.sin(beat+.81));
      K.once("rackWinding", e.y<SF+2.3 && e.z>7.9 && e.z<9.5, () => K.sfx("winding"));
      mistStep(dt, t); rackStep(dt, t); screenShaft.dim = flick * 0.9 + 0.1 * bigK;
      const breathe = 0.9 + Math.sin(t * 0.9) * 0.1; doorL.intensity = 1.1 * breathe; doorH.visibility = breathe; lit(lineM, 0.6 + breathe * 0.4);
      // on the floor: each row of the stacks loses its lamps as you pass it. Behind you there is nothing left on.
      if (e.y < SF + 2.2) ROWS.forEach((z, r) => K.once("row" + r, e.z > z + 1.4, () => { if(K.closeBrood)K.closeBrood(r); leds.forEach((q) => { if (q.r === r) q.off = true; }); K.sfx("relay"); K.fx.kick = Math.max(K.fx.kick, 0.06); }));
      leds.forEach((q,i) => {
        if (response && i === seven && !K.did("lid1")) { q.led.material = answer ? ledOn : ledOff; return; }
        q.led.material = q.off ? ledOff : Math.sin(t * (2.3 + q.ph * 3) + q.ph * 40) > -0.94 && Math.random() > 0.012 ? ledOn : ledOff; });   // they burn steadily, and gutter now and then
      if (!done && y < SF + 0.3) { done = true; K.solved(1, S.lines && S.lines.dark); }
    },
    solve() { done = true; },
    answers: {},
  };
});
