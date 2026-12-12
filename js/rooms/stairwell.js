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
  T(-13, -12, SF - 1, CEIL, Z0, Z1); T(12, 13, SF - 1, CEIL, Z0, Z1); T(-13, 13, SF - 1, CEIL, Z0, Z0 + 1);
  T(-13, -3, SF - 1, CEIL, 20, 21); T(3, 13, SF - 1, CEIL, 20, 21); T(-3, 3, -51, CEIL, 20, 21);
  T(-13, 13, SF - 1, SF, Z0, Z1);
  // ceiling: a slot along the back wall, and the strip the altar stair comes down through
  T(-13, 13, CEIL, CEIL + 1, Z0 + 1.9, -4.8); T(-13, -1.8, CEIL, CEIL + 1, -4.8, 6); T(1.8, 13, CEIL, CEIL + 1, -4.8, 6); T(-13, 13, CEIL, CEIL + 1, 6, Z1);

  // ---------------- the block, and the stair on its back ----------------
  const first = Math.round((ST.z(0) - ZB) / ST.RUN);             // the altar-stair step over the front face of the block
  for (let i = first; i < ST.NS; i += 2) M(-MX, MX, SF, ST.y(i + 2) - 0.5, ST.z(i + 2), ST.z(i));
  M(-MX, MX, SF, YA - 0.5, Z0 + 1, ZA);
  // upstands either side of the altar stair once it is out of the ceiling
  for (let i = 117; i < ST.NS; i++) [-1, 1].forEach((s) => M(s < 0 ? -MX : 1.3, s < 0 ? -1.3 : MX, ST.y(i + 1) - 0.5, ST.y(i + 1) + 1.0, ST.z(i + 1), ST.z(i)));

  // landing A
  T(-FX, FX, YA - 0.5, YA, Z0 + 1, ZA);
  [-1, 1].forEach((s) => {
    const X = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    T(...X(FX - 0.15, FX), YA, YA + 1, Z0 + 1, ZA);
    // side flight, cantilevered off the block, and its upstand
    for (let i = 0; i < N2; i++) {
      const top = YA - R2 * (i + 1), z = ZA + ST.RUN * i;
      T(...X(MX, FX), top - 0.5, top, z, z + ST.RUN); T(...X(FX - 0.15, FX), top, top + 1.0, z, z + ST.RUN);
    }
    T(...X(FX - 0.15, FX), YB, YB + 1, ZB, ZB1); T(...X(1.6, FX), YB, YB + 1, ZB1 - 0.15, ZB1);        // landing B's edges
  });
  T(-FX, FX, YB - 0.5, YB, ZB, ZB1);                                                                     // landing B
  for (let i = 0; i < N3; i++) M(-1.6, 1.6, SF, YB - R3 * (i + 1), ZB1 + ST.RUN * i, ZB1 + ST.RUN * (i + 1));   // the last flight, solid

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
  K.relDoor = { get k() { return doorK; } };

  // ---------------- walking ----------------
  K.W(-FX + 0.3, FX - 0.3, Z0 + 1.4, ZA, YA);
  [-1, 1].forEach((s) => K.W(s < 0 ? -FX + 0.3 : MX + 0.25, s < 0 ? -MX - 0.25 : FX - 0.3, ZA, ZB, YA, YB, "z"));
  K.W(-FX + 0.3, FX - 0.3, ZB, ZB1 - 0.3, YB); K.W(-1.4, 1.4, ZB1 - 0.3, ZB1, YB);
  K.W(-1.4, 1.4, ZB1, ZF, YB, SF, "z");
  const floor = K.W(-11.6, 11.6, Z0 + 1.4, 20, SF);
  K.hole(floor, { x0: -MX - 0.3, x1: MX + 0.3, z0: Z0, z1: ZB + 0.3 });
  K.hole(floor, { x0: -1.9, x1: 1.9, z0: ZB1 - 0.3, z1: ZF - 0.1 });
  K.W(-2.4, 2.4, 19.9, 21.8, SF, SF, null, () => doorK > 0.8);                                          // through the door to the reliquary, once it has opened
  K.look({ x: 0, y: SF + 2, z: 20, r: 60, when: (x, y, z) => y < CEIL && z < 19 });


  // ---------------- the floor of the void: ribs, the stacks, cables ----------------
  const few = K.mobile ? 0.6 : 1, R = K.R;
  // the door wall is ribbed to 14 m, with a ledge on top; the green rakes across it
  for (let x = 3.75; x < 11.6; x += 0.65) [-1, 1].forEach((s) => T(s < 0 ? -x - 0.3 : x, s < 0 ? -x : x + 0.3, SF, -41.5, 19.62, 20));
  T(-12, 12, -41.5, -41, 19.4, 20);
  [-1, 1].forEach((s) => T(s < 0 ? -3.7 : 3.2, s < 0 ? -3.2 : 3.7, SF, -50.4, 19.5, 20));          // the door's jambs stand proud
  T(-3.7, 3.7, -50.9, -50.4, 19.5, 20);
  // the stacks
  const tube = (pts, r) => K.put("stacks", mesh.CreateTube("c", { path: BABYLON.Curve3.CreateCatmullRomSpline(pts, 5, false).getPoints(), radius: r, tessellation: 5 }, scene));
  const ledOn = K.glow("ledOn", new C3(1, 0.6, 0.24)), ledOff = K.glow("ledOff", new C3(0.16, 0.08, 0.03));   // the one warm thing here: a votive lamp on each ledOn.fogEnabled = false;
  const leds = [], ROWS = [6.2, 10, 13.8], COLS = [-7.6, -4.7, 4.7, 7.6];
  ROWS.forEach((z, r) => COLS.forEach((x, c) => {
    const h = 2.1 + ((r * 5 + c * 3) % 4) * 0.22;
    T(x - 0.7, x + 0.7, SF, SF + 0.14, z - 0.55, z + 0.55);                                           // a concrete foot
    K.box("stacks", 1.1, h, 0.8, x, SF + 0.14 + h / 2, z);
    for (let y = 0.35; y < h - 0.5; y += 0.3) K.box("stacks", 0.94, 0.05, 0.04, x, SF + 0.14 + y, z - 0.41);   // louvres on the side you come down facing
    K.box("stacks", 1.18, 0.07, 0.88, x, SF + 0.14 + h, z);
    const led = plane(0.1, 0.1, x + 0.38, SF + 0.14 + h - 0.22, z - 0.425, ledOff); leds.push({ led, r, ph: R() });
    K.hole(floor, { x0: x - 0.85, x1: x + 0.85, z0: z - 0.7, z1: z + 0.7 });
    // a cable down out of the dark onto each one
    if ((r + c) % 2 === 0 || !K.mobile) { const ox = (R() - 0.5) * 5, oz = (R() - 0.5) * 5; tube([new V3(x + ox, CEIL, z + oz), new V3(x + ox * 0.5, CEIL - 9, z + oz * 0.6), new V3(x + ox * 0.12, SF + 9, z + oz * 0.2), new V3(x, SF + 0.2 + h, z + 0.1)], 0.03 + R() * 0.02); }
    // and a feed off its foot into the trunk between the two columns
    const tx = (x < 0 ? -1 : 1) * 6.15;
    tube([new V3(x + (tx > x ? 0.5 : -0.5), SF + 0.5, z + 0.3), new V3(x + (tx > x ? 0.75 : -0.75), SF + 0.07, z + 0.6), new V3(tx, SF + 0.06, z + 1.5)], 0.035);
  }));
  // the trunks: along the floor between the columns, up the ribs, through the wall beside the door
  [-1, 1].forEach((s) => {
    for (let k = 0; k < Math.round(5 * few); k++) {
      const o = (k - 2) * 0.09, w = () => (R() - 0.5) * 0.12;
      tube([new V3(s * 6.15 + o, SF + 0.06, 5), new V3(s * 6.15 + o + w(), SF + 0.06, 9), new V3(s * 6.15 + o + w(), SF + 0.06, 13.5), new V3(s * 6.0 + o, SF + 0.06, 17.6), new V3(s * 5.6 + o * 0.6, SF + 0.1, 19.1),
        new V3(s * 5.45 + o * 0.5, SF + 1.4, 19.5), new V3(s * 5.4 + o * 0.4, SF + 3.2, 19.52), new V3(s * 5.4 + o * 0.3, SF + 4.3, 19.6)], 0.04 + R() * 0.02);
    }
    K.box("stacks", 1.0, 0.8, 0.34, s * 5.4, SF + 4.5, 19.5);                                          // where they go through
    K.box("stacks", 0.7, 0.1, 0.4, s * 5.45, SF + 1.5, 19.48); K.box("stacks", 0.6, 0.1, 0.4, s * 5.4, SF + 3.0, 19.48);   // straps
  });
  // two lines of green let into the floor, from the foot of the stair to the door
  const lineM = glowM("dLine", new C3(0.17, 0.2, 0.29));   // silver: green is kept for the door
  [-1, 1].forEach((s) => plane(0.07, 19.5 - ZF - 0.3, s * 2.3, SF + 0.015, (ZF + 0.3 + 19.5) / 2, lineM, Math.PI / 2));

  // ---------------- the screen on the back wall ----------------
  const BW = 10.4, BH = 7.8, BY = -35.3, BZf = Z0 + 3.1;                 // housing width, height, centre height, its front face
  const S_ = (...q) => K.slab("stacks", ...q);
  S_(-BW / 2 - 0.5, BW / 2 + 0.5, BY - BH / 2 - 0.5, BY + BH / 2 + 0.5, Z0 + 1, BZf - 0.35);                       // the housing
  S_(-BW / 2 - 0.5, BW / 2 + 0.5, BY + BH / 2, BY + BH / 2 + 0.5, BZf - 0.35, BZf); S_(-BW / 2 - 0.5, BW / 2 + 0.5, BY - BH / 2 - 0.5, BY - BH / 2, BZf - 0.35, BZf);   // bezel, top and bottom
  [-1, 1].forEach((s) => {
    S_(s < 0 ? -BW / 2 - 0.5 : BW / 2, s < 0 ? -BW / 2 : BW / 2 + 0.5, BY - BH / 2, BY + BH / 2, BZf - 0.35, BZf);   // bezel, sides
    for (let y = BY - 2.8; y < BY + 3; y += 0.5) K.box("stacks", 0.12, 0.16, 1.6, s * (BW / 2 + 0.56), y, Z0 + 2.1);   // vents down its flanks
    [1.9, 4.2].forEach((x) => K.box("stacks", 0.22, CEIL - (BY + BH / 2 + 0.5), 0.22, s * x, (CEIL + BY + BH / 2 + 0.5) / 2, Z0 + 2.4));   // hung from the ceiling on four rods
    // its cables: out of the flank and down to the floor like hair, and a pair up into the ceiling
    for (let k = 0; k < (K.mobile ? 3 : 5); k++) {
      const x0 = s * (BW / 2 + 0.45), y0 = BY + 2.6 - k * 1.3, fx = s * (7.4 + K.R() * 3.6), fz = Z0 + 2 + K.R() * 5;
      K.put("stacks", mesh.CreateTube("c", { path: BABYLON.Curve3.CreateCatmullRomSpline([new V3(x0, y0, Z0 + 2.2), new V3(x0 + s * 0.9, y0 - 1.6, Z0 + 2.3), new V3((x0 + fx) / 2 + s * 0.5, (y0 + SF) / 2 - 2, (Z0 + 2 + fz) / 2), new V3(fx, SF + 0.4, fz), new V3(fx + s * 0.4, SF + 0.06, fz + 1.2)], 5, false).getPoints(), radius: 0.07 + K.R() * 0.05, tessellation: 5 }, scene));
    }
  });
  K.box("stacks", 0.5, 0.12, 0.1, BW / 2 - 0.6, BY - BH / 2 - 0.25, BZf + 0.02);                                   // a plate under the glass, and its lamp
  const bigLamp = K.glow("bigLamp", new C3(0.8, 0.88, 1)); bigLamp.fogEnabled = false;
  { const p = mesh.CreatePlane("bl", { width: 0.16, height: 0.07 }, scene); p.position.set(BW / 2 - 0.6, BY - BH / 2 - 0.25, BZf + 0.08); p.material = bigLamp; p.isPickable = false; }
  const bigC = TEX.canvas(96, 72), bg = bigC.getContext("2d"), bigT = K.dyn(bigC), bigM = K.glow("bigCRT", C3.Black()); bigM.emissiveTexture = bigT; bigM.fogEnabled = false; bigM.backFaceCulling = false;
  { const p = mesh.CreatePlane("bigGlass", { width: BW, height: BH }, scene); p.position.set(0, BY, BZf - 0.2); p.rotation.y = Math.PI; p.material = bigM; p.isPickable = false; }
  const bigH = K.halo(new C3(0.085, 0.105, 0.16), 1); bigH.scaling.set(21, 16, 1); bigH.position.set(0, BY, BZf + 0.25);
  const bigFloor = K.halo(new C3(0.07, 0.088, 0.135), 1); bigFloor.scaling.set(9, 7, 1); bigFloor.position.set(0, YA + 0.04, ZA - 2.2); bigFloor.rotation.x = Math.PI / 2;   // its light on landing A
  // what it says: SITE.crt, a line at a time, typed out, held, wiped; snow and a ghost of the cross between
  const SAY = (S.crt && S.crt.length ? S.crt : ["are you still there"]).map((l) => { const out = [""]; String(l).split(" ").forEach((w) => { const i = out.length - 1; if ((out[i] + " " + w).trim().length > 15 && out[i]) out.push(w); else out[i] = (out[i] + " " + w).trim(); }); return out; });
  let bigK = 1, bigOn = true, bigAcc = 0, bigDrawn = 1, sayI = 0, sayT0 = -1;
  // CAM 02. When you stand on landing A, under it, the screen stops showing the chapel and shows the landing instead,
  // from high behind you: the parapets, the two stair heads, the glow of the screen itself on the floor, and one
  // small figure standing in it, which moves when you move. It cuts back when you leave.
  let camYou = 0, youX = 0, youZ = 0;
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
    for (let i = 0; i < 160; i++) { g.fillStyle = Math.random() < 0.3 ? "#6c7890" : "#2a3142"; g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1, 1); }
    PX.text(g, "CAM 02", 4, 6, { font: PX.LABEL, size: 5, color: "#c9d4ea" }); if ((t * 1.2 | 0) % 2) { g.fillStyle = "#c9d4ea"; g.fillRect(W - 8, 4, 3, 3); }
    g.fillStyle = "rgba(0,0,0,0.34)"; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    bigT.update();
  }
  function drawBig(t) {
    const g = bg, W = 96, H = 72;
    g.fillStyle = "#020305"; g.fillRect(0, 0, W, H);
    if (bigK >= 0.999 && camYou > 0) return drawYou(t);
    if (bigK < 0.999) {                                              // switching off (or on): the picture folds to a line, the line to a dot
      const k = bigK, w = k > 0.35 ? W : Math.max(2, W * (k / 0.35)), h = k > 0.35 ? Math.max(1, H * (k - 0.35) / 0.65) : 1;
      if (k > 0.02) { g.fillStyle = k > 0.35 ? "#222b3d" : "#e6eeff"; g.fillRect((W - w) / 2, (H - h) / 2, w, h); g.fillStyle = "#e6eeff"; g.fillRect((W - w) / 2, H / 2 - 0.5, w, 1); }
      return bigT.update();
    }
    // The chapel above, as a camera high in the nave sees it: the cross of light in the end wall, its spill down
    // the floor, the benches. Empty. The picture hunts and rolls a little; her words come up under it like subtitles.
    const cx = W / 2 + (Math.random() < 0.05 ? ((Math.random() * 3) | 0) - 1 : 0), roll = Math.random() < 0.012 ? 6 + Math.random() * 20 : 0;
    g.save(); g.translate(0, roll);
    g.fillStyle = "#070910"; g.fillRect(0, -30, W, H + 30);
    g.fillStyle = "rgba(150,172,215,0.07)"; g.beginPath(); g.moveTo(cx - 3, 47); g.lineTo(cx + 3, 47); g.lineTo(cx + 15, 72); g.lineTo(cx - 15, 72); g.fill();   // spill on the floor
    for (let r = 0; r < 4; r++) { const y = 50 + r * 5, bw = 12 + r * 5, o = 5 + r * 3; g.fillStyle = "#11151f"; g.fillRect(cx - o - bw, y, bw, 2); g.fillRect(cx + o, y, bw, 2); }   // benches
    const br = 0.86 + Math.sin(t * 7) * 0.05 + (Math.random() < 0.05 ? -0.3 : 0);
    g.fillStyle = `rgba(165,188,232,${0.16 * br})`; g.fillRect(cx - 5, 5, 9, 43); g.fillRect(cx - 14, 28, 27, 9);
    g.fillStyle = `rgba(232,240,255,${br})`; g.fillRect(cx - 2, 7, 3, 39); g.fillRect(cx - 11, 31, 21, 3);                                                        // the cross, arm low
    g.restore();
    for (let i = 0; i < 230; i++) { g.fillStyle = Math.random() < 0.3 ? "#6c7890" : "#2a3142"; g.fillRect((Math.random() * W) | 0, (Math.random() * H) | 0, 1 + ((Math.random() * 2) | 0), 1); }
    if ((t * 1.2 | 0) % 2) { g.fillStyle = "#c9d4ea"; g.fillRect(W - 8, 4, 3, 3); }                                                                              // it is recording
    if (sayT0 < 0) sayT0 = t;
    const lines = SAY[sayI % SAY.length], age = t - sayT0, HOLD = 4.2, GAP = 3.4;
    if (age > HOLD + GAP) { sayI++; sayT0 = t; }
    if (age < HOLD) { const al = Math.max(0, Math.min(1, age * 2, (HOLD - age) * 2)), y0 = 67 - (lines.length - 1) * 8; lines.forEach((ln, i) => PX.text(g, ln, W / 2, y0 + i * 8, { size: 9, color: "#eef2fa", align: "center", alpha: al })); }
    if (Math.random() < 0.12) { const y = (Math.random() * H) | 0; g.drawImage(bigC, 0, y, W, 4, ((Math.random() - 0.5) * 12) | 0, y, W, 4); }   // a tear
    g.fillStyle = "rgba(0,0,0,0.34)"; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    const ry = (t * 14) % (H + 20) - 10; g.fillStyle = "rgba(190,205,240,0.1)"; g.fillRect(0, ry, W, 5);                                    // a band rolling down
    bigT.update();
  }
  K.look({ x: 0, y: BY, z: BZf, r: 32, up: 0.55, when: (x, y, z) => bigOn && y < CEIL + 1.2 && y > YA + 1 && z < ST.z(112) && Math.abs(x) < 5 });   // on the way down to it, and standing under it

  // ---------------- the congregation: monitors hung through the void ----------------
  const HR = TEX.rng(203), bandGlass = [[], [], []];
  const atlasC = [0, 1, 2].map(() => TEX.canvas(64, 48)), atlasT = atlasC.map((c) => K.dyn(c));
  for (let n = 0; n < 7; n++) for (let q = 0; q < 4; q++) {      // two ranks a side, seven deep, stepping down toward the door like lamps hung down a nave
    const side = q < 2 ? -1 : 1, outer = q % 2, z = -16 + n * 5.5, x = side * (outer ? 10.3 : 7.1), y = (outer ? -34.2 : -37) - n * 1.85, sc = outer ? 1.0 : 1.3;
    const w = 1.2 * sc, h = 0.95 * sc, d = 1.0 * sc, aim = Math.atan2(-x, -6),                    // every one turned in to the axis and back up the way you come
      dx = Math.sin(aim), dz = Math.cos(aim);
    K.box("stacks", w, h, d, x, y, z, aim + Math.PI); K.box("stacks", 0.05, CEIL - (y + h / 2), 0.05, x, (CEIL + y + h / 2) / 2, z);     // the body, and the one cable it hangs by
    K.box("stacks", 0.3 * sc, 0.12 * sc, 0.3 * sc, x, y + h / 2 + 0.06 * sc, z);
    const cell = (HR() * 16) | 0, u = (cell % 4) / 4, v = (cell >> 2) / 4, uv = new BABYLON.Vector4(u + 0.004, v + 0.004, u + 0.246, v + 0.246);
    const gl = mesh.CreatePlane("hg", { width: w * 0.8, height: h * 0.76, sideOrientation: BABYLON.Mesh.DOUBLESIDE, frontUVs: uv, backUVs: uv }, scene);
    gl.position.set(x + dx * (d / 2 + 0.012), y, z + dz * (d / 2 + 0.012)); gl.rotation.y = aim + Math.PI;
    bandGlass[n < 2 ? 0 : n < 5 ? 1 : 2].push(gl);                // they go out rank by rank behind you; the last two ranks stay with the door
  }
  const bandM = bandGlass.map((list, k) => {
    const m = K.glow("hung" + k, C3.Black()); m.emissiveTexture = atlasT[k]; m.fogEnabled = false; m.backFaceCulling = false;
    if (list.length) { const merged = BABYLON.Mesh.MergeMeshes(list, true, true); merged.material = m; merged.isPickable = false; merged.freezeWorldMatrix(); }
    return m;
  });
  const cellSeed = [...Array(48)].map(() => HR());
  function drawAtlas(k, live, t) {            // 16 small pictures: snow at different strengths, some showing the mark, a few dead; `live` 0..1 dims the lot
    const g = atlasC[k].getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, 64, 48);
    if (live > 0.03) for (let c = 0; c < 16; c++) {
      const s = cellSeed[k * 16 + c], x0 = (c % 4) * 16, y0 = (c >> 2) * 12;
      if (s < 0.16 || Math.random() > live + 0.15) continue;                                       // dead, or dropping out as the band dies
      const br = (0.35 + s * 0.65) * live * (Math.random() < 0.06 ? 0.4 : 1);
      g.fillStyle = `rgb(${(26 * br) | 0},${(32 * br) | 0},${(47 * br) | 0})`; g.fillRect(x0, y0, 16, 12);
      for (let i = 0; i < 12; i++) { g.fillStyle = `rgb(${(140 * br) | 0},${(156 * br) | 0},${(190 * br) | 0})`; g.fillRect(x0 + ((Math.random() * 16) | 0), y0 + ((Math.random() * 12) | 0), 1, 1); }
      if (((s * 97 + t * 0.2) | 0) % 4 === 0) { g.fillStyle = `rgb(${(222 * br) | 0},${(232 * br) | 0},${(255 * br) | 0})`; g.fillRect(x0 + 7, y0 + 2, 2, 8); g.fillRect(x0 + 4, y0 + 6, 8, 2); }   // the mark
    }
    atlasT[k].update();
  }
  [0, 1, 2].forEach((k) => drawAtlas(k, 1, 0)); drawBig(0);
  [wallM, massM].forEach((m) => (m.maxSimultaneousLights = 5));                                   // the screen's green is the fifth light on the concrete here

  // ---------------- v16: found things, marks, the lens, and the ones that fall ----------------
  // the lens: wide as the tunnel lets you out into the void (it falls away under you), easing back by the floor
  K.lens({ when: (x, y, z) => y < CEIL + 1.7 && y > YB + 1 && z < Z1, f: 1.17 });
  K.lens({ when: (x, y, z) => y <= YB + 1 && y > SF + 4.5 && z < Z1, f: 1.07 });
  // THE ONES THAT FALL. Over the foot of each side flight one more monitor hangs on its single cable, low, right over
  // where you are about to walk, its glass alive and turned up the stair at you. When you are a few steps above it the
  // cable parts: a spark, and it comes down on landing B in front of you and breaks. It lies there; you go round it.
  const fallGlassM = glowM("fallGlass", TUBE);
  const fallers = [-1, 1].map((s) => {
    const x = s * 3.95, z = ZB + 2.2, y = YB + 3.7, body = K.box(null, 1.35, 1.08, 1.15, 0, 0, 0); body.material = K.dark; body.isPickable = false; body.position.set(x, y, z); body.rotation.set(-0.25, Math.PI, 0);
    const gl = plane(1.06, 0.8, 0, 0, 0.59, fallGlassM, 0, Math.PI); gl.parent = body;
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
        K.fallIn(f.body, { floor: YB + 0.5, spin: [0.9, 0.2, 0.7 * f.s], land: () => { f.state = 2; f.gl.setEnabled(false); f.body.rotation.set(0.3, Math.PI + 0.4 * f.s, 0.42 * f.s); K.sfx("crash"); K.fx.shake = 0.5; K.spark(f.x, YB + 0.8, f.z, 3.2, true); K.dustFall(f.x, YB + 0.5, f.z, 24, 1, 0.4); } });
      }
    });
  }

  let slotL = null, slitL = null, doorL = null, bigL = null, a = 1, b = 1, done = false, hungAcc = 0;
  const lit = (m, k) => m.emissiveColor.set(m._c.r * k, m._c.g * k, m._c.b * k);
  return {
    spawn: { x: 3.2, y: YA, z: ZA - 2.2, a: 0, pitch: 0.3 },
    kinds: {},
    panels: {},
    lights(merged) {
      const inc = [merged.descent, merged.mass, merged.stacks, ...leaves, ...ribs, ...fallers.map((f) => f.body), ...fallers.map((f) => f.cable)].filter(Boolean);
      K.hemi("dHemi", new C3(0.1, 0.13, 0.22), new C3(0.03, 0.04, 0.06), 0.8, inc);
      slotL = new BABYLON.PointLight("dSlot", new V3(0, CEIL - 2.5, Z0 + 4), scene);
      slotL.diffuse = COLD; slotL.specular = COLD; slotL.range = 46; slotL.includedOnlyMeshes = inc;
      slitL = new BABYLON.PointLight("dSlit", new V3(0, YB + 5, ZB + 3.5), scene);
      slitL.diffuse = COLD; slitL.specular = COLD; slitL.range = 30; slitL.includedOnlyMeshes = inc;
      doorL = new BABYLON.PointLight("dDoor", new V3(0, SF + 2.6, 17.5), scene);
      doorL.diffuse = GREEN; doorL.specular = GREEN; doorL.intensity = 1.1; doorL.range = 26; doorL.includedOnlyMeshes = inc;
      bigL = new BABYLON.PointLight("dBig", new V3(0, BY - 0.5, BZf + 4.5), scene);
      bigL.diffuse = TUBE; bigL.specular = TUBE; bigL.intensity = 1.5; bigL.range = 36; bigL.includedOnlyMeshes = [merged.descent, merged.mass].filter(Boolean);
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
      if (ctx.room !== 1 || !slotL) return;
      fallStep(dt, t, e);
      { const on = Math.abs(e.y - 1.65 - YA) < 0.6 && e.z < ZA - 0.4 ? 1 : 0; if (on && !camYou) { K.sfx("static"); K.fx.kick = Math.max(K.fx.kick, 0.08); } camYou = on; youX = e.x; youZ = e.z; }
      const y = ctx.eye.y - 1.65, k = Math.min(1, dt * 1.2);
      const wantA = y > YA - 4 ? 1 : 0, wantB = y > YB - 1.5 ? 1 : 0;
      if ((wantA < 0.5 && a > 0.98) || (wantB < 0.5 && b > 0.98)) K.sfx("clank");                        // a breaker goes, somewhere above you
      a += (wantA - a) * k; b += (wantB - b) * k;
      slotL.intensity = 1.5 * a; lit(slotM, a); slotH.visibility = a;
      slitL.intensity = 1.0 * b; lit(slitM, b); slitH.visibility = b;
      // the screen: dies with the slot (folds to a line, then a dot), wakes again if you climb back
      bigOn = wantA > 0.5; const bk0 = bigK; bigK = Math.max(0, Math.min(1, bigK + (bigOn ? dt / 0.9 : -dt / 0.45)));
      if (bk0 > 0.999 && bigK <= 0.999) { K.sfx("static"); K.fx.kick = Math.max(K.fx.kick, 0.12); }
      const flick = bigK > 0.999 ? 0.88 + Math.sin(t * 9) * 0.05 + (Math.random() < 0.04 ? -0.3 : 0) : bigK * 0.5;
      bigL.intensity = 1.5 * flick; bigH.visibility = flick; bigFloor.visibility = flick; bigLamp.emissiveColor.set(0.8 * bigK, 0.88 * bigK, bigK);
      bigAcc += dt; if ((bigK > 0 && bigAcc > (bigK < 0.999 ? 0.03 : 0.1)) || (bigK === 0 && bigDrawn !== 0)) { bigAcc = 0; bigDrawn = bigK; drawBig(t); }
      hungAcc += dt; if (hungAcc > 0.16) { hungAcc = 0; drawAtlas(0, a, t); drawAtlas(1, b, t); drawAtlas(2, 1, t); }
      const breathe = 0.9 + Math.sin(t * 0.9) * 0.1; doorL.intensity = 1.1 * breathe; doorH.visibility = breathe; lit(lineM, 0.6 + breathe * 0.4);
      // on the floor: each row of the stacks loses its lamps as you pass it. Behind you there is nothing left on.
      if (e.y < SF + 2.2) ROWS.forEach((z, r) => K.once("row" + r, e.z > z + 1.4, () => { leds.forEach((q) => { if (q.r === r) q.off = true; }); K.sfx("relay"); K.fx.kick = Math.max(K.fx.kick, 0.06); }));
      leds.forEach((q) => { q.led.material = q.off ? ledOff : Math.sin(t * (2.3 + q.ph * 3) + q.ph * 40) > -0.94 && Math.random() > 0.012 ? ledOn : ledOff; });   // they burn steadily, and gutter now and then
      if (!done && y < SF + 0.3) { done = true; K.solved(1, S.lines && S.lines.dark); }
    },
    solve() { done = true; },
    answers: {},
  };
});
