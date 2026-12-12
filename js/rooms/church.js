/* 01 CHAPEL: a concrete church alone in the snow, on a podium above a white forecourt; a broad stair up to it.
   Outside is pale, flat daylight and falling snow (ROOMS[0] in main.js); inside is the dark (ROOMS[0].inside).
   LOOK: the sky glows silver straight behind the building (ROOMS[0].sky in main.js), so the front is a
   dark mass with one cut in it: an inverted cross. Inside, the same cross is cut through the end wall and
   is the only real light; it lies down the floor toward you. Clerestory slits, bare benches, a block altar.
   CHECKPOINT: the hymn board by the cross gives two numbers. Key them into the terminal on the altar and
   the floor behind the altar parts; under it a straight stair runs down, back under the nave, through the
   stairwell ceiling to its platform. You walk it both ways: no fall. Code: SITE.code.
   THE STAIR HEAD: the altar has NOT been moved (it sits where the cross's light meets the dais; 2 m forward it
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
    g.fillStyle = "rgba(0,0,0,0.38)"; g.fillRect(0, 0, 1, n); g.fillRect(n >> 1, 0, 1, n);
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
  const farC = K.mat("farC", { tex: panels(41, { bands: 4, streaks: 14 }), color: new C3(0.8, 0.86, 1), spec: new C3(0.06, 0.07, 0.09), pow: 18 }); farC._dwNoWarp = true;   // the city: its faces are huge and never cut up, so the PS1 texture sliding swam on them
  K.part("church", shell); K.part("far", farC); K.part("nave", inner); K.part("plaza", snow); K.part("naveFloor", paving); K.part("pew", K.dark);
  const E = (...a) => K.slab("church", ...a), N = (...a) => K.slab("nave", ...a);
  const SILVER = new C3(0.86, 0.92, 1), GREEN = new C3(0.35, 1, 0.6);
  const lightM = (c, fog) => { const m = K.glow("lightM", c); m.backFaceCulling = false; m.fogEnabled = !!fog; return m; };
  const white = lightM(SILVER), halos = [];
  const glowPlane = (w, h, x, y, z, ry, m) => { const p = mesh.CreatePlane("glow", { width: w, height: h }, scene); p.position.set(x, y, z); p.rotation.y = ry || 0; p.material = m || white; p.isPickable = false; return p; };
  const halo = (c, sx, sy, x, y, z, bill) => { const h = K.halo(c, 1, bill); h.scaling.set(sx, sy, 1); h.position.set(x, y, z); halos.push(h); return h; };

  // ---------------- ground ----------------
  // the forecourt lies 1.8 m below the church; a retaining wall, and a broad stair cut into it
  const LOW = -1.8, SZ0 = -6, SZ1 = -2, SX = 10;
  K.slab("plaza", -140, 140, -3, LOW, -90, SZ0); K.slab("plaza", -140, 140, -3, 0, SZ1, 10);
  K.slab("plaza", -140, -SX - 0.05, -3, 0, SZ0, SZ1); K.slab("plaza", SX + 0.05, 140, -3, 0, SZ0, SZ1);      /* clear of the retaining walls' faces */
  for (let i = 0; i < 10; i++) K.slab("plaza", -SX + 0.03, SX - 0.03, -3,      /* 3 cm in from the walls either side: flush, they flickered */ LOW + 0.18 * (i + 1), SZ0 + 0.4 * i, SZ0 + 0.4 * (i + 1));
  K.slab("church", -140, -SX, LOW - 0.2, 0.12, SZ0 - 0.2, SZ0); K.slab("church", SX, 140, LOW - 0.2, 0.12, SZ0 - 0.2, SZ0);
  [-1, 1].forEach((s) => { K.slab("church", s < 0 ? -SX - 0.6 : SX, s < 0 ? -SX : SX + 0.6, LOW - 0.2, 0.7, SZ0 - 0.8, SZ1 + 0.4); K.slab("plaza", s < 0 ? -SX - 0.6 : SX, s < 0 ? -SX : SX + 0.6, 0.7, 0.82, SZ0 - 0.8, SZ1 + 0.4); });
  // drifts against the foot of the building
  for (let k = 0; k < 22; k++) { const x = (D() < 0.5 ? -1 : 1) * (2.8 + D() * 15), w = 1.5 + D() * 4; K.box("plaza", w, 0.2 + D() * 0.35, 0.8 + D() * 1.4, x, 0.05, 8.7 - D() * 0.5, (D() - 0.5) * 0.3); }
  K.slab("plaza", -26, -13.5, 4.5, 4.62, 2, 3.2);
  K.slab("plaza", -140, -9, -1, 0, 10, 220); K.slab("plaza", 9, 140, -1, 0, 10, 220); K.slab("plaza", -9, 9, -1, 0, 46, 220);

  // ---------------- the church, outside ----------------
  E(-12, -1.2, 0, 20, 9.2, 10); E(1.2, 12, 0, 20, 9.2, 10); E(-1.2, 1.2, 6, 20, 9.2, 10);      // the front: one wall, one door
  E(-3.2, -2.2, 0, 15, 3.5, 9.2); E(2.2, 3.2, 0, 15, 3.5, 9.2); E(-2.2, 2.2, 6, 6.7, 4.5, 9.2); // blades either side of the door, a slab between
  E(-6.4, -5.8, 0, 23, 6.5, 9.2); E(5.8, 6.4, 0, 23, 6.5, 9.2);                                 // taller, thinner blades
  E(-9, -8, 0, 18, 10, 46); E(8, 9, 0, 18, 10, 46); E(-9, 9, 17, 18, 10, 46);                   // the body
  E(-17, -9, 0, 9, 10.4, 44); E(9, 17, 0, 9, 10.4, 44);                                         // low shoulders
  for (let z = 14; z < 42; z += 6) { E(-18, -17, 0, 12, z, z + 1); E(17, 18, 0, 12, z, z + 1); } // their fins
  E(13.5, 17, 0, 36, 4, 8); E(17.6, 19, 0, 27, 5, 7.5); E(17, 17.6, 22, 23, 5.5, 7);            // the bell tower: two slabs and a tie
  E(15.2, 15.3, 36, 41, 5.9, 6.1);                                                              // its mast
  E(-26, -13.5, 0, 4.5, 2, 3.2);                                                                // a screen wall to the left
  // SNOW ON THE BUILDING. You are always below these ledges, so what you see is the lip: each cap is a little wider
  // than the concrete under it and has some thickness, a white line along every top edge, uneven from piece to piece.
  const SN = TEX.rng(91);
  const cap = (x0, x1, top, z0, z1, seg) => {
    const alongX = x1 - x0 >= z1 - z0, len = alongX ? x1 - x0 : z1 - z0, n = Math.max(1, Math.round(len / (seg || 3.2)));
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1) / n, t = 0.1 + SN() * 0.16, o = 0.05 + SN() * 0.05;
      if (alongX) K.slab("plaza", x0 + (x1 - x0) * a - (i ? 0 : o), x0 + (x1 - x0) * b + (i === n - 1 ? o : 0), top, top + t, z0 - o, z1 + o);
      else K.slab("plaza", x0 - o, x1 + o, top, top + t, z0 + (z1 - z0) * a - (i ? 0 : o), z0 + (z1 - z0) * b + (i === n - 1 ? o : 0));
    }
  };
  cap(-12, 12, 20, 9.2, 10);                                                                    // the front wall
  [-1, 1].forEach((s) => {
    const X = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    cap(...X(2.2, 3.2), 15, 3.5, 9.2); cap(...X(5.8, 6.4), 23, 6.5, 9.2);                         // the blades
    cap(...X(9, 17), 9, 10.4, 44, 4.2);                                                         // the shoulders
    for (let z = 14; z < 42; z += 6) cap(...X(17, 18), 12, z, z + 1);                            // their fins
  });
  cap(-2.2, 2.2, 6.7, 4.5, 9.2); cap(13.5, 17, 36, 4, 8); cap(17.6, 19, 27, 5, 7.5); cap(17, 17.6, 23, 5.5, 7);
  K.slab("plaza", -1.36, 1.36, 9.6, 9.67, 9.1, 9.2);                                          // a sill of snow on the arm of the front cross
  // SNOW BLOWN IN: one low tongue of drift through the doorway and a few metres down the nave. A single soft mound
  // (a displaced grid, not boxes), in the daylight with the rest of the snow, its vertex colours falling away from
  // white at the sill to almost nothing at its tip, so it is bright where the door's light lands and lost in the dark.
  {
    const Z_A = 8.6, LEN = 8.4, NX = 10, NZ = 16, pos = [], uv = [], col = [], idx = [];
    const halfW = (k) => (k < 0.26 ? 1.16 : 1.16 + Math.sin(Math.min(1, (k - 0.26) / 0.3) * Math.PI / 2) * 0.75) * (k > 0.55 ? 1 - Math.pow((k - 0.55) / 0.45, 1.6) * 0.86 : 1);
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const k = j / NZ, u = i / NX * 2 - 1, w = halfW(k), edge = 1 - u * u, lump = 0.75 + SN() * 0.5;
      const h = i === 0 || i === NX || j === NZ ? 0 : (k < 0.12 ? k / 0.12 : Math.pow(1 - (k - 0.12) / 0.88, 1.25)) * 0.2 * Math.pow(edge, 0.7) * lump;
      pos.push(u * w + (k > 0.3 ? Math.sin(k * 5) * 0.25 * (k - 0.3) : 0), h - 0.012, Z_A + k * LEN); uv.push(u * w / 3, k * LEN / 3);
      const c = Math.max(0.14, k < 0.3 ? 1 : 1 - (k - 0.3) / 0.7 * 0.9); col.push(c, c, c * 1.02 > 1 ? 1 : c * 1.02, 1);
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const p = j * (NX + 1) + i; idx.push(p, p + NX + 1, p + 1, p + 1, p + NX + 1, p + NX + 2); }
    const nrm = []; BABYLON.VertexData.ComputeNormals(pos, idx, nrm);
    if (nrm[1] < 0) { for (let q = 0; q < idx.length; q += 3) { const t = idx[q + 1]; idx[q + 1] = idx[q + 2]; idx[q + 2] = t; } BABYLON.VertexData.ComputeNormals(pos, idx, nrm); }
    const m = new BABYLON.Mesh("drift", scene), vd = new BABYLON.VertexData(); vd.positions = pos; vd.normals = nrm; vd.uvs = uv; vd.colors = col; vd.indices = idx; vd.applyToMesh(m);
    K.put("plaza", m);
  }

  // the inverted cross on the front, lit from inside; a slit in the tower
  glowPlane(0.3, 9, 0, 12.5, 9.14); glowPlane(2.6, 0.3, 0, 9.8, 9.13); glowPlane(0.22, 11, 15.25, 26, 3.95);
  halo(new C3(0.3, 0.36, 0.5), 3, 12, 0, 12.5, 9.0); halo(new C3(0.3, 0.36, 0.5), 6, 2.4, 0, 9.8, 9.0); halo(new C3(0.2, 0.25, 0.36), 2.4, 13, 15.25, 26, 3.8);
  // low lamps up the approach
  const posts = [], lampRows = [];        // THE LAMPS KNOW YOU: each pair comes on as you reach it and goes out behind you (lampStep)
  [-27, -18, -9].forEach((z) => [-4.2, 4.2].forEach((x) => {
    let row = lampRows.find((q) => q.z === z); if (!row) lampRows.push(row = { z, m: lightM(SILVER.clone()), hs: [], k: 0, on: false, ft: 0 });
    K.box("church", 0.32, 0.9, 0.32, x, LOW + 0.45, z); glowPlane(0.24, 0.1, x, LOW + 0.78, z - 0.165, 0, row.m); K.box("plaza", 0.36, 0.08, 0.36, x, LOW + 0.94, z);
    row.hs.push(halo(new C3(0.2, 0.25, 0.36), 2.6, 2.2, x, LOW + 0.6, z - 0.3, true)); posts.push([x, z]);
  }));
  // the city, far off: slabs and blades dissolving into the glow
  for (let i = 0; i < 22; i++) {
    const back = i < 8, x = back ? (D() - 0.5) * 240 : (D() < 0.5 ? -1 : 1) * (55 + D() * 110), z = back ? 110 + D() * 110 : -40 + D() * 190;
    const w = 10 + D() * 18, h = 30 + D() * 85, d = 10 + D() * 18;
    K.box("far", w, h, d, x, h / 2 - 2, z, 0, 8);
    if (D() < 0.7) K.box("far", w * 0.3, h * 1.18, d * 1.15, x + (D() - 0.5) * w * 0.6, h * 0.59, z, 0, 8);
    if (D() < 0.5) K.box("far", w * 1.5, 3, d * 0.5, x + w * 0.6, h * (0.45 + D() * 0.3), z, 0, 8);
    if (D() < 0.5) K.box("far", 0.5, 16, 0.5, x, h + 8, z);
  }

  // THE CITY. The church stands in the bottom of it. All round, close enough to lean over you and half lost in the
  // snow, things too big to be buildings, after the photographs the band sent:
  //   SHAFTS   a cluster of tall plain shafts of different heights pushed together, a black slit where two meet, one
  //            foot leaning out (battered), a closed box hung off the side with a few small square holes in it
  //   BOXES    a core with long boxes cantilevered off it at different heights, a black strip of window along each,
  //            and ramps running diagonally between them
  //   GATES    two legs and a slab across them          MASSES   wider at each storey as they rise
  //   VIADUCTS two road decks on flared piers crossing overhead, one of them right over the church steps; now and
  //            then a few lights go along the upper one, slowly, and are gone
  // All plain boxes (12 triangles) or tapered ones, never the cut-up kind: there are many and they are only seen in fog.
  const lite = (w, h, d, x, y, z, ry, part) => { const m = mesh.CreateBox("fb", { width: w, height: h, depth: d }, scene), uv = m.getVerticesData("uv"); for (let i = 0; i < uv.length; i++) uv[i] *= (i % 2 ? h : Math.max(w, d)) / 9; m.setVerticesData("uv", uv); m.position.set(x, y, z); m.rotation.y = ry || 0; return K.put(part || "far", m); };
  // a box whose top and bottom are scaled: top > 1 flares upward (a pier head), bot > 1 spreads the foot (a battered wall)
  const taper = (w, h, d, x, y, z, ry, top, bot, part) => { const m = lite(w, h, d, x, y, z, ry, part), P = m.getVerticesData("position"); for (let i = 0; i < P.length; i += 3) { const k = P[i + 1] > 0 ? top : bot; P[i] *= k; P[i + 2] *= k; } m.setVerticesData("position", P); return m; };
  K.part("farWin", K.dark);
  const movers = [];
  {
    const BR = TEX.rng(1977), N = K.mobile ? 20 : 26, tops = [];
    for (let i = 0; i < N; i++) {
      const a = (i + BR() * 0.6) / N * Math.PI * 2, near = i % 3 === 0, dist = near ? 56 + BR() * 10 : 70 + BR() * 28, cx = Math.sin(a) * dist, cz = -6 + Math.cos(a) * dist;
      if (Math.abs(cx) < 32 && cz > 0 && cz < 72) continue;                                      // not on top of the church
      const ca = Math.cos(a), sa = Math.sin(a), at = (lx, lz) => [cx + ca * lx + sa * lz, cz - sa * lx + ca * lz];   // local x = along its front, local -z = toward you
      const put = (w, h, d, lx, y, lz, part) => { const [x, z] = at(lx, lz); return lite(w, h, d, x, y, z, a, part); };
      const h = (near ? 50 : 72) + BR() * 70, kind = BR();
      if (kind < 0.4) {                                                                          // SHAFTS
        const n = 3 + (BR() * 3 | 0); let lx = -n * 3.4;
        for (let k = 0; k < n; k++) {
          const w = 5 + BR() * 5, d = 9 + BR() * 7, hh = h * (0.62 + BR() * 0.5), lz = (BR() - 0.5) * 5;
          put(w, hh, d, lx + w / 2, hh / 2 - 3, lz);
          if (k) put(0.9, hh * 0.78, 0.8, lx, hh * 0.52, lz - d / 2 + 0.2, "farWin");             // the slit where it meets its neighbour
          if (k === 1) { const [x, z] = at(lx + w / 2, lz - d / 2 - 1.5); taper(w, hh * 0.42, 5, x, hh * 0.21 - 3, z, a, 0.55, 1.5); }   // the leaning foot
          lx += w + 0.2;
        }
        const bw = 9 + BR() * 5, by = h * (0.5 + BR() * 0.25), bx = (BR() < 0.5 ? -1 : 1) * (n * 3.4 + bw * 0.3);
        put(bw, h * 0.2, 9, bx, by, -3.5); for (let q = 0; q < 6; q++) put(1.3, 1.3, 0.5, bx - 2.2 + (q % 3) * 2.2, by + 1.5 - (q / 3 | 0) * 2.6, -8.05, "farWin");
        for (let q = 0; q < 3; q++) put(0.3, 9 + q * 3, 0.3, -6 + q * 5, h * 1.05 + 3, 0);
      } else if (kind < 0.72) {                                                                  // BOXES
        put(8, h, 9, 0, h / 2 - 3, 0); put(4, h * 0.8, 4, 6, h * 0.4 - 3, 3);
        let prev = null;
        for (let k = 0, n = 3 + (BR() * 2 | 0); k < n; k++) {
          const sgn = k % 2 ? 1 : -1, len = 14 + BR() * 9, y = h * (0.22 + 0.66 * k / (n - 1)) , lx = sgn * (len / 2 + 1), lz = -3 - BR() * 4;
          put(len, 6.5, 9, lx, y, lz); put(len * 0.82, 1.5, 0.5, lx, y + 0.8, lz - 4.6, "farWin"); put(0.5, 1.5, 6.5, lx + sgn * len / 2, y + 0.8, lz, "farWin");
          put(len + 1.5, 0.8, 10, lx, y + 3.6, lz);                                             // its roof slab, oversailing
          if (prev) { const [x, z] = at(0, lz - 1), rise = y - prev, run = Math.hypot(rise, 16), r = mesh.CreateBox("ramp", { width: run, height: 1.3, depth: 4 }, scene); r.position.set(x, (y + prev) / 2 - 2, z); r.rotation.set(0, a, Math.atan2(rise, 16) * sgn); K.put("far", r); }
          prev = y;
        }
      } else if (kind < 0.86) {                                                                  // GATES
        const span = 22 + BR() * 12, d = 10 + BR() * 6;
        [-1, 1].forEach((q) => { const [x, z] = at(q * span / 2, 0); taper(5, h, d * 0.7, x, h / 2 - 3, z, a, 0.8, 1.25); });
        put(span + 14, 9 + BR() * 9, d, 0, h - 3, 0); put(span + 6, 2.4, d * 0.4, 0, h * 0.5, 0); put(span * 0.7, 1.4, 0.5, 0, h - 2, -d / 2 - 0.1, "farWin");
      } else {                                                                                   // MASSES
        const w = 12 + BR() * 10, d = 11 + BR() * 8, n = 3 + (BR() * 2 | 0);
        for (let k = 0; k < n; k++) { put(w * (0.55 + k * 0.3), h / n + 0.5, d * (0.55 + k * 0.26), 0, h / n * (k + 0.5) - 3, 0); put(w * (0.5 + k * 0.3), 1.1, 0.5, 0, h / n * (k + 0.75) - 3, -d * (0.55 + k * 0.26) / 2 - 0.1, "farWin"); }
      }
      tops.push([cx, h, cz]);
    }
    for (let i = 0; i < tops.length; i++) {                                                      // bridges from each to the next but one
      const A = tops[i], B = tops[(i + 2) % tops.length], len = Math.hypot(B[0] - A[0], B[2] - A[2]); if (len > 85 || BR() < 0.5) continue;
      const y = Math.min(A[1], B[1]) * (0.35 + BR() * 0.4); lite(len, 2.6, 4, (A[0] + B[0]) / 2, y, (A[2] + B[2]) / 2, -Math.atan2(B[2] - A[2], B[0] - A[0]));
    }
    // VIADUCTS
    [[[-150, -92], [160, -28], 44, 10], [[-130, 58], [140, -66], 66, 12]].forEach(([p0, p1, y, w], vi) => {
      const dx = p1[0] - p0[0], dz = p1[1] - p0[1], len = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx), nx = -dz / len, nz = dx / len;
      lite(len, 3.2, w, (p0[0] + p1[0]) / 2, y, (p0[1] + p1[1]) / 2, ry); lite(len, 1.2, w * 0.45, (p0[0] + p1[0]) / 2, y - 2.2, (p0[1] + p1[1]) / 2, ry);
      [-1, 1].forEach((q) => lite(len, 1.5, 0.5, (p0[0] + p1[0]) / 2 + nx * q * w / 2, y + 2.3, (p0[1] + p1[1]) / 2 + nz * q * w / 2, ry));
      for (let d0 = 20; d0 < len; d0 += 46) { const x = p0[0] + dx * d0 / len, z = p0[1] + dz * d0 / len; if (Math.abs(x) < 49 && z > -49 && z < 52) continue; taper(5.5, y - 1, 4.2, x, (y - 1) / 2 - 2, z, ry, 1.9, 1.15); }
      if (vi) for (let k = 0; k < 3; k++) { const hl = K.halo(new C3(0.5, 0.56, 0.7), 1, true); hl.scaling.set(2.6, 2.6, 1); hl.visibility = 0; movers.push({ hl, p0, dx, dz, len, y: y + 3.2, off: k * 7 }); }
    });
  }
  let moverT = -6;                                                                               // the lights on the upper viaduct: one pass about every 50 s
  function moverStep(dt) {
    moverT += dt; if (moverT > 50) moverT = -4 - Math.random() * 20;
    movers.forEach((q) => { const d = moverT * 7 + 12 - q.off, on = moverT > 0 && d > 0 && d < q.len; q.hl.visibility = on ? 0.9 : 0; if (on) q.hl.position.set(q.p0[0] + q.dx * (0.34 + d / q.len * 0.4), q.y, q.p0[1] + q.dz * (0.34 + d / q.len * 0.4)); });
  }
  // THE FRONT, worked up: the door sits in three stepped reveals; a battered buttress leans on the wall either side;
  // black slits run up the face; a closed box hangs off the tower.
  [-1, 1].forEach((q) => {
    const X = (a0, b0) => (q < 0 ? [-b0, -a0] : [a0, b0]);
    E(...X(1.75, 2.2), 0, 6, 7.0, 9.2); E(...X(1.45, 1.75), 0, 5.6, 8.1, 9.2);                    // reveals
    taper(2.6, 15, 2.6, q * 9.6, 7.5, 8.2, 0, 0.5, 1.5, "church"); taper(2.2, 10, 2.2, q * 11.3, 5, 8.4, 0, 0.5, 1.4, "church");   // buttresses
    K.box("pew", 0.45, 11, 0.12, q * 7.4, 11.5, 9.16); K.box("pew", 0.45, 7, 0.12, q * 4.6, 14.5, 9.16); K.box("pew", 0.3, 5, 0.12, q * 8.3, 13, 9.16);   // slits
  });
  E(-1.75, 1.75, 5.6, 6, 8.1, 9.2); E(-2.2, 2.2, 6, 6.2, 7.0, 9.2);
  E(11.4, 13.5, 21, 27.5, 4.4, 7.6); K.box("pew", 0.12, 1.2, 2.2, 11.36, 24.6, 6); K.box("pew", 1.5, 1.2, 0.12, 12.4, 24.6, 4.36);              // the box on the tower, and its strip of window
  // THE NARTHEX, under the organ loft: you come in between two pairs of fins; a slot of cold light in the soffit either
  // side of the way; in each side bay a block basin, black water in it.
  [-1, 1].forEach((q) => {
    const X = (a0, b0) => (q < 0 ? [-b0, -a0] : [a0, b0]);
    N(...X(1.95, 2.3), 0, 6.8, 10.8, 12.7); N(...X(3.75, 4.1), 0, 6.8, 10.8, 12.3); N(...X(1.95, 4.1), 5.9, 6.8, 12.3, 12.7);
    N(...X(2.6, 3.45), 0, 0.92, 11.45, 12.25); K.box("pew", 0.62, 0.04, 0.6, q * 3.02, 0.93, 11.85);
    const sl = glowPlane(0.14, 1.5, q * 1.6, 6.77, 11.7, 0, lightM(new C3(0.5, 0.56, 0.68))); sl.rotation.x = Math.PI / 2; halo(new C3(0.06, 0.07, 0.1), 1.6, 5, q * 1.6, 4.4, 11.7);
  });

  // THE LINES. Two pylons stand either side of the church and cables come down from them, and from the city behind
  // you, into the roof. Each span is a handful of separate strands hanging in a true sag (a little different each,
  // so they cross and gap like real ones), held apart by spreaders, and each span swings on its two ends in the
  // wind: slowly, out of step with the others, harder in the gusts that blow the snow in at the door.
  const spans = [];
  {
    const WR = TEX.rng(55);
    function span(a, b, sag, r, n) {
      const A = new V3(...a), B = new V3(...b), ax = B.subtract(A), len = ax.length(), side = V3.Cross(ax, new V3(0, 1, 0)).normalize(), parts = [];
      const hang = (t, s) => { const c = 4 * s * t * (1 - t); return c * (1 + 0.18 * (2 * t - 1) * (2 * t - 1)); };       // close to a catenary: flatter in the middle, steeper at the ends
      for (let k = 0; k < (n || 4); k++) {
        const off = (k - ((n || 4) - 1) / 2) * 0.38, sk = sag * (0.9 + WR() * 0.25), pts = [];
        for (let i = 0; i <= 20; i++) { const t = i / 20, q = ax.scale(t).add(side.scale(off * (0.35 + 0.65 * Math.sin(Math.PI * t)))); q.y -= hang(t, sk); pts.push(q); }
        parts.push(mesh.CreateTube("strand", { path: pts, radius: r * (0.8 + WR() * 0.5), tessellation: 6 }, scene));
      }
      for (let j = 1; j < 5; j++) { const t = j / 5, q = ax.scale(t); q.y -= hang(t, sag * 1.02); const sp = mesh.CreateBox("spreader", { width: 0.12, height: 0.34, depth: 0.38 * (n || 4) * (0.35 + 0.65 * Math.sin(Math.PI * t)) + 0.2 }, scene); sp.position.copyFrom(q); sp.rotation.y = Math.atan2(ax.x, ax.z) + Math.PI / 2; parts.push(sp); }
      [0, 1].forEach((e) => { for (let j = 0; j < 4; j++) { const c = mesh.CreateCylinder("ins", { height: 0.16, diameter: 0.7 - j * 0.08, tessellation: 7 }, scene); c.position.copyFrom(ax.scale(e ? 1 - 0.006 * (j + 1) * 100 / len : 0.006 * (j + 1) * 100 / len)); c.position.y -= hang(e ? 0.98 : 0.02, sag) * 0.3; c.rotationQuaternion = BABYLON.Quaternion.RotationAxis(side, Math.PI / 2); parts.push(c); } });   // insulators at each end
      const m = BABYLON.Mesh.MergeMeshes(parts, true, true); m.material = K.dark; m.isPickable = false; m.position.copyFrom(A); m.rotationQuaternion = new BABYLON.Quaternion();
      spans.push({ m, axis: ax.normalize(), ph: WR() * 6.3, sp: 0.35 + WR() * 0.3, amp: Math.min(0.09, 0.9 / Math.sqrt(sag + 2)) });
    }
    [[-41, 24, 96], [45, 38, 82]].forEach(([px, pz, ph], i) => {
      const sg = px < 0 ? -1 : 1;
      K.box("far", 2.2, ph, 7, px - 3.4, ph / 2 - 2, pz, 0, 8); K.box("far", 2.2, ph, 7, px + 3.4, ph / 2 - 2, pz, 0, 8);
      [0.28, 0.5, 0.72, 0.94].forEach((k) => K.box("far", 15 + k * 5, 1.6, 3, px, ph * k, pz, 0, 8));
      K.box("far", 0.5, 22, 0.5, px, ph + 9, pz);
      span([px - sg * 6, ph * 0.72, pz], [sg * 6, 18.9, 16 + i * 14], 11, 0.085); span([px - sg * 7, ph * 0.5, pz], [sg * 8.5, 18.9, 30 + i * 8], 7, 0.07, 3);
      span([px + sg * 9, ph * 0.94, pz], [px + sg * 90, ph * 0.6, pz + 30], 16, 0.09);
      if (i) span([px - sg * 8, ph * 0.94, pz], [15.25, 40.5, 6], 13, 0.06, 2);
    });
    span([-16, 62, -112], [-3.4, 19.2, 12], 17, 0.085); span([19, 70, -112], [3.4, 19.2, 12], 19, 0.085);                     // from the city behind you, over the forecourt
    span([-60, 44, -40], [-13, 17.6, 20], 9, 0.06, 3); span([58, 52, -30], [15.25, 39, 6], 10, 0.06, 3);                    // and in from the sides
    K.part("wires", K.dark); [-3.4, 3.4, -6, 6].forEach((x, i) => K.box("wires", 0.9, 1.5, 0.9, x, 18.6, i < 2 ? 12 : 16));  // where they enter the roof
  }
  function windStep(t) {
    const gustK = 0.5 + Math.max(0, Math.sin(t * 0.43) + Math.sin(t * 1.13) * 0.6) * 0.7;         // the same gusts that blow the snow in at the door
    spans.forEach((s) => BABYLON.Quaternion.RotationAxisToRef(s.axis, (Math.sin(t * s.sp + s.ph) * 0.7 + Math.sin(t * s.sp * 2.3 + s.ph * 2) * 0.3) * s.amp * gustK + s.amp * 0.5 * gustK, s.m.rotationQuaternion));
  }

  // ---------------- the nave ----------------
  N(-8, -1.2, 0, 16, 10, 10.8); N(1.2, 8, 0, 16, 10, 10.8); N(-1.2, 1.2, 6, 16, 10, 10.8);     // inside of the front wall
  [-1, 1].forEach((s) => {
    const X = (a, b) => (s < 0 ? [-b, -a] : [a, b]);
    N(...X(7, 8), 0, 6, 10.8, 45); N(...X(6, 8), 6, 12.6, 10.8, 45); N(...X(6, 8), 13.8, 16, 10.8, 45);   // wall, the heavier wall leaning over it, the band above the slit
    for (let z = 16; z < 44; z += 6) N(...X(6, 8), 12.6, 13.8, z, z + 0.8);                               // piers across the slit
    glowPlane(34.2, 1.2, s * 6.25, 13.2, 27.9, Math.PI / 2, lightM(new C3(0.62, 0.68, 0.82)));
    halo(new C3(0.1, 0.12, 0.18), 3, 34, s * 5.9, 13.2, 27.9).rotation.set(Math.PI / 2, 0, Math.PI / 2);
  });
  N(-8, 8, 16, 16.5, 10, 45.8);
  for (let z = 14; z < 44; z += 4) N(-6, 6, 15.2, 16, z, z + 0.6);                              // beams
  // the end wall, and the cross cut clean through it
  N(-8, -1.6, 0, 16, 44, 45); N(1.6, 8, 0, 16, 44, 45);
  N(-1.6, -0.2, 0, 5.6, 44, 45); N(0.2, 1.6, 0, 5.6, 44, 45); N(-1.6, -0.2, 6, 16, 44, 45); N(0.2, 1.6, 6, 16, 44, 45);
  N(-0.2, 0.2, 0, 4, 44, 45); N(-0.2, 0.2, 13, 16, 44, 45);
  glowPlane(4, 10, 0, 8.5, 45.4);
  const crossH = [halo(new C3(0.42, 0.48, 0.62), 2.6, 13, 0, 8.5, 43.9), halo(new C3(0.42, 0.48, 0.62), 6.5, 2.6, 0, 5.8, 43.88)];
  // its light lying down the floor
  const streak = (sx, sy, y, z, c) => (halo(c, sx, sy, 0, y, z).rotation.x = Math.PI / 2);
  streak(1.5, 26, 0.03, 22, new C3(0.16, 0.19, 0.27));
  const daisGlow = [halo(new C3(0.2, 0.24, 0.33), 2.2, 9, 0, 0.33, 39.4), halo(new C3(0.12, 0.14, 0.2), 7, 3, 0, 0.33, 41.6)];
  daisGlow.forEach((h) => (h.rotation.x = Math.PI / 2));

  const doorGlow = halo(new C3(0.2, 0.235, 0.24), 2.6, 9, 0, 0.035, 13.2); doorGlow.rotation.x = Math.PI / 2;                                         // daylight through the door, lying on the floor and the drift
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
  for (let i = 2; i < NS; i++) K.slab(i < 100 ? "stair" : "descent", -1.3, 1.3, stepY(i + 1) - 0.5, stepY(i + 1), stepZ(i + 1), stepZ(i));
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
    if (k) A(-1.3, 1.3, yHi + HEAD, top, zLo, zHi);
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
  // From the second one on, the dark it leaves shows a word (SITE.writing), in order: each new word is said; at the last, the whole line.
  const words = S.writing && S.writing.length ? S.writing : [];
  const setLight = (d, k) => { if (d.k === k) return; d.k = k; d.m.emissiveColor.set(0.8 * d.b * k, 0.87 * d.b * k, d.b * k); d.h.visibility = k; };
  function killLight(d, j) {
    d.dead = true; setLight(d, 0); K.sfx("static");
    const i = j - 1; if (i < 0 || i >= words.length) return;
    const c = TEX.canvas(256, 64), g = c.getContext("2d");
    PX.text(g, words[i].toUpperCase(), 128, 34, { font: PX.LABEL, size: 40, color: "#dfe8f6", align: "center" });
    const m = K.glow("stairWord" + i, C3.Black()); m.emissiveTexture = K.dyn(c); m.opacityTexture = m.emissiveTexture; m.alpha = 0; m.fogEnabled = false;
    glowPlane(2.4, 0.6, 0, d.y + 0.62, d.z, Math.PI, m);
    K.tween(0.9, (k) => (m.alpha = k)); K.say(i === words.length - 1 ? words.join(" ") : words[i], i === words.length - 1 ? 4 : 2.2);   // only the new word; the last one, the whole line once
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
  // the cross's light falls down the first steps once the floor is open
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
  function drawScreen(t) { terminal.draw(faceC.getContext("2d"), t || 0); faceT.update(); }

  // THE LOOP. After the ending you stand outside again. The door is shut: two steel leaves. Your own prints lead
  // up the forecourt and the podium to it; none come back. Inside, the organ's note, far off. Come close and the
  // leaves grind apart again (K.loop is called from main.js when the B-SIDE sheet closes).
  const doorM = K.mat("cDoorLeaf", { color: new C3(0.2, 0.23, 0.3), spec: new C3(0.55, 0.6, 0.72), pow: 50 });
  const doorLeaves = [-1, 1].map((s) => { const m = K.box(null, 1.2, 6, 0.22, s * 0.6, 3, 9.62); m.material = doorM; m.setEnabled(false); return m; });
  const prints = (function () {
    const ms = [], put = (x, y, z) => { const p = mesh.CreatePlane("print", { width: 0.17, height: 0.36 }, scene); p.rotation.x = Math.PI / 2; p.position.set(x, y, z); ms.push(p); };
    for (let i = 0, z = -29.6; z < SZ0 - 1; z += 0.72, i++) put(0.5 * Math.max(0, 1 - (z + 29.6) / 14) + (i % 2 ? 0.17 : -0.17), LOW + 0.03, z);
    for (let i = 0, z = SZ1 + 0.5; z < 9; z += 0.72, i++) put(i % 2 ? 0.17 : -0.17, 0.035, z);
    const m = BABYLON.Mesh.MergeMeshes(ms, true, true), pm = K.glow("printM", new C3(0.3, 0.35, 0.36)); pm.alpha = 0.6; m.material = pm;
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
  K.part("organ", K.mat("organPipe", { color: new C3(0.5, 0.56, 0.68), spec: new C3(0.85, 0.9, 1), pow: 70 }));
  N(-7.2, 7.2, 7.3, 7.9, 10, 13.4); N(-6.2, 6.2, 6.8, 7.3, 10, 12.3); N(-2.6, 2.6, 7.3, 7.9, 13.4, 14.5); N(-1.9, 1.9, 6.8, 7.3, 12.3, 13.7);   // the loft and its prow
  N(-7.2, -2.6, 7.9, 8.7, 13.15, 13.4); N(2.6, 7.2, 7.9, 8.7, 13.15, 13.4); N(-2.6, 2.6, 7.9, 8.5, 14.25, 14.5);                               // parapets
  N(-5.9, -3.5, 7.9, 9.3, 10.6, 12.2); N(3.5, 5.9, 7.9, 9.3, 10.6, 12.2); N(-1.5, 1.5, 7.9, 9.0, 11.2, 13.4);                                  // wind chests
  const mouthM = K.glow("organMouth", new C3(0.8, 0.88, 1)); mouthM.alpha = 0; mouthM.fogEnabled = false;
  const pipe = (x, z, y0, h, d) => {
    const c = mesh.CreateCylinder("pipe", { height: h, diameter: d, tessellation: 7 }, scene); c.position.set(x, y0 + h / 2, z); K.put("organ", c);
    const m = mesh.CreatePlane("mouth", { width: d * 0.62, height: 0.09 + d * 0.25 }, scene); m.position.set(x, y0 + 0.5 + d, z + d / 2 + 0.012); m.rotation.y = Math.PI; m.material = mouthM; m.isPickable = false;
    K.put("pew", K.box(null, d * 0.7, 0.05, 0.03, x, y0 + 0.42 + d, z + d / 2));                                                              // the lip under the mouth
  };
  [-4.7, 4.7].forEach((cx) => { for (let k = -3; k <= 3; k++) pipe(cx + k * 0.33, 12.25 + (k % 2 ? 0.04 : 0), 9.3, 6.9 - Math.abs(k) * 0.72, 0.28); for (let k = -2; k <= 2; k++) pipe(cx + k * 0.42, 11.75, 9.3, 7.5 - Math.abs(k) * 0.3, 0.2); });
  for (let k = -4; k <= 4; k++) pipe(k * 0.34, 13.45, 9.0, 3.4 + Math.abs(k) * 0.42, 0.26);                                                    // centre: a V, tallest at its edges
  for (let k = -3; k <= 3; k++) pipe(k * 0.42, 12.9, 9.0, 7.7 - Math.abs(k) * 0.55, 0.34);
  [-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) pipe(s * (2.05 + k * 0.27), 12.9, 7.9, 2.2 + k * 0.38, 0.17); });                        // low ranks between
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

  // benches
  const benches = [15.5, 18.5, 21.5, 24.5, 27.5];
  benches.forEach((z) => [-3.6, 3.6].forEach((x) => { K.box("pew", 4.4, 0.1, 0.55, x, 0.5, z); K.box("pew", 0.12, 0.45, 0.5, x - 1.9, 0.225, z); K.box("pew", 0.12, 0.45, 0.5, x + 1.9, 0.225, z); }));
  // LIGHT through the clerestory: the sun is on the left side of the church, so the slit there lets six shafts in,
  // one between each pair of piers, down across the nave onto the benches and the floor right of the aisle. Dust
  // turns in them. (K.shaft, K.motes in world.js. Strength `k`: raise it for more, 0.2 is already a lot.)
  const naveShafts = [[10.8, 16], [16.8, 22], [22.8, 28], [28.8, 34], [34.8, 40], [40.8, 45]].map(([z0, z1], i) => K.shaft({
    name: "naveShaft", p: new V3(-6.2, 13.2, (z0 + z1) / 2), u: new V3(0, 0, (z1 - z0) / 2 - 0.15), v: new V3(0, 0.55, 0),
    d: new V3(0.6, -1, 0.22).normalize().scale(15.5), spread: 1.25, k: 0.16 }));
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

  // THE HYMN BOARD, left of the cross: a split-flap board. It stands at 00 / 00 until you come in through the door;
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
  const low = K.W(-45, 45, -45, SZ0, LOW);
  K.W(-SX + 0.2, SX - 0.2, SZ0, SZ1, LOW, 0, "z"); K.W(-45, -SX - 0.8, SZ0 + 0.4, SZ1, 0); K.W(SX + 0.8, 45, SZ0 + 0.4, SZ1, 0);
  const fore = K.W(-45, 45, SZ1, 9.0, 0);
  [[-3.4, -2.0, 3.3, 9], [2.0, 3.4, 3.3, 9], [-6.6, -5.6, 6.3, 9], [5.6, 6.6, 6.3, 9], [13.2, 19.3, 3.7, 8.3], [-26.3, -13.2, 1.7, 3.5], [-2.3, -1.35, 6.9, 9], [1.35, 2.3, 6.9, 9], [-13.2, -7.4, 5.8, 9], [7.4, 13.2, 5.8, 9]].forEach(([x0, x1, z0, z1]) => K.hole(fore, { x0, x1, z0, z1 }));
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

  // where the view goes by itself: the two crosses, the hymn board, the terminal
  // Outside the view is scripted by where you stand (it must be first in this list). Level for the first few steps;
  // then it lifts to the cross; it comes back down, slowly, well before the stair, and stays level up the steps,
  // across the porch and through the door. Nothing else may tip it out here.
  K.look({ when: (x, y, z) => y > -4 && z < 11.6, p: (x, y, z) => { const sm = (a, b, v) => { const k = Math.max(0, Math.min(1, (v - a) / (b - a))); return k * k * (3 - 2 * k); }; return -0.36 * sm(-27, -21.5, z) * (1 - sm(-16, -8, z)); } });
  // (v16: the glance up at the inner cross as you reached the door is gone. The view stays level from the top of the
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
  function press(i) {
    if (i < 0 || open) return null;
    pressI = i; pressT = performance.now();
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
    draw(g, t) {
      const now = performance.now(), wrong = now < badT, G = "#8dffc0", GD = "#2f9c68";
      PANEL.plate(g, 176, 272);
      // head: the mark, the name, a mains lamp and a state lamp
      PANEL.cross(g, 17, 10, 2, PANEL.steel); PANEL.label(g, "HYMNAL", 28, 16);
      PANEL.led(g, 141, 13, true, "#3fae78"); PANEL.led(g, 153, 13, open || wrong, wrong ? PANEL.red : PANEL.green);
      // the hood's shadow, then the glass
      g.fillStyle = "#04060a"; g.fillRect(QX - 6, QY - 6, QW + 12, 4); g.fillStyle = "#2b3546"; g.fillRect(QX - 6, QY - 7, QW + 12, 1);
      PANEL.well(g, QX, QY, QW, QH, "screen");
      if (open) {
        PANEL.cross(g, QX + 60, QY + 10, 8, "#b6ffd6");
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
        const r = keyRect(i), dn = i === pressI && now - pressT < 150, o = PANEL.key(g, r.x, r.y, r.w, r.h, dn), c = dn ? PANEL.green : k === "C" || k === "<" ? PANEL.dim : "#c5d0e0";
        if (k === "<") { g.fillStyle = c; for (let j = 0; j < 5; j++) g.fillRect(r.x + 15 + j * 2, r.y + 11 + o - j, 2, 2 + j * 2); g.fillRect(r.x + 23, r.y + 10 + o, 6, 4); }
        else PANEL.glyphs(g, k, r.x + 17, r.y + 5 + o, 3, c);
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
      b.position.set(15.2 + (D() - 0.5) * 5, 36 + D() * 3, 6 + (D() - 0.5) * 5);
      birds.push({ b, v: new V3((D() - 0.5) * 10, 3 + D() * 5, (D() - 0.7) * 10), ph: D() * 6, t: 0 });
    }
  }

  // THE LENS (focal length; main.js eases between them). Long in the porch so the door frames the cross; wide in the
  // nave for its height; long again on the stair so the tunnel closes round you.
  // (v31: the long lens in the porch and the wide one in the nave are gone: the change read as a glitch, not a room opening.)
  K.lens({ when: (x, y, z) => y > CEIL_STAIR && Math.abs(x) < 1.7 && z < 42.4 && y < 0.3 - (42.4 - z) * (RISE / RUN) + 3.2 && y < 1.2, f: 0.84 });

  let crossL = null, padL = null, topL = null, acc = 0, termK = 0, termT = -1;
  return {
    spawn: { x: 0.5, y: LOW, z: -31, a: 0 },
    kinds: {
      pad: () => ({ panel: "terminal" }),
      lid: () => (open ? null : { sfx: "thump", line: S.locked && S.locked[0] }),
    },
    empty: (ctx) => (ctx.eye.z < 9 ? (flock(), { sfx: "wings" }) : null),
    panels: { terminal },
    lights(merged) {
      const out = [merged.church, merged.plaza, merged.far, merged.farWin, merged.wires, ...doorLeaves, ...spans.map((q) => q.m)].filter(Boolean);
      const inn = [merged.nave, merged.naveFloor, merged.pew, merged.stair, merged.organ, altar, sitter, ...termParts, ...leaves].filter(Boolean);
      // outside: dim blue from the sky, a cold rim from the glow behind, a breath of fill so the front has form
      K.hemi("cOut", new C3(0.76, 0.85, 0.85), new C3(0.41, 0.48, 0.51), 1.0, out);
      const rim = new BABYLON.DirectionalLight("cRim", new V3(-0.25, -0.3, -0.92), scene);
      rim.intensity = 0.45; rim.diffuse = new C3(0.75, 0.84, 1); rim.specular = new C3(0.8, 0.88, 1); rim.includedOnlyMeshes = out;
      const fill = new BABYLON.DirectionalLight("cFill", new V3(0.45, -0.5, 0.74), scene);
      fill.intensity = 0.3; fill.diffuse = new C3(0.4, 0.5, 0.75); fill.specular = C3.Black(); fill.includedOnlyMeshes = out;
      const door = new BABYLON.PointLight("cDoor", new V3(0, 5.2, 6.4), scene);
      door.diffuse = new C3(0.7, 0.8, 1); door.specular = new C3(0.6, 0.7, 0.9); door.intensity = 1.1; door.range = 15; door.includedOnlyMeshes = [merged.church, merged.plaza].filter(Boolean);
      // inside: almost nothing, then the cross
      K.hemi("cIn", new C3(0.15, 0.19, 0.3), new C3(0.05, 0.06, 0.09), 0.7, inn);
      crossL = new BABYLON.PointLight("cCross", new V3(0, 7.5, 42.2), scene);
      crossL.diffuse = new C3(0.82, 0.9, 1); crossL.specular = new C3(0.9, 0.95, 1); crossL.intensity = 1.7; crossL.range = 46; crossL.includedOnlyMeshes = inn;
      const top = topL = new BABYLON.DirectionalLight("cTop", new V3(0, -1, 0.1), scene);
      top.intensity = 0.28; top.diffuse = new C3(0.6, 0.68, 0.85); top.specular = C3.Black(); top.includedOnlyMeshes = inn;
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
      const ez = ctx.eye.z, nearDoor = ctx.room === 0 && ez > -14 && ez < 36 && ctx.eye.y > -2;
      gust.emitRate = nearDoor && shutK < 0.5 && K.fx.snow ? (K.mobile ? 22 : 45) * (0.35 + Math.max(0, Math.sin(t * 0.43) + Math.sin(t * 1.13) * 0.6) * 1.1) : 0;
      if (looped && (doorK > 0 || (ez > 3.2 && ctx.room === 0 && ctx.eye.y > -1))) { if (!doorK) K.sfx("stone"); doorK = Math.min(1, doorK + dt / 3.2); setDoor(doorK); if (doorK >= 1) { looped = false; doorLeaves.forEach((m) => m.setEnabled(false)); } }
      if (K.fx.snow !== snowWas) { snowWas = K.fx.snow; if (snowWas) snow.diffuseColor.set(0.96, 0.98, 1); else snow.diffuseColor.set(0.4, 0.43, 0.48); }      // FOG: the white ground goes to bare wet concrete
      if (ctx.room !== 0) return;
      // the approach lamps: on when you are within reach of them, out again once you are well past
      const outside = ez < 9.6 && ctx.eye.y > -2;
      if (outside || ez < 14) { windStep(t); moverStep(dt); }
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
      const breathe = 0.93 + Math.sin(t * 0.5) * 0.07;                                         // the light behind the cross drifts, never cuts out
      crossH.forEach((h) => (h.visibility = breathe));
      if (crossL) crossL.intensity = 1.7 * breathe;
      const hum = 0.85 + Math.sin(t * 7) * 0.05 + (Math.random() < 0.02 ? -0.2 : 0);
      padH.visibility = hum * termK; if (padL) padL.intensity = 0.7 * hum * termK;
      acc += dt; if (acc > (performance.now() < badT + 300 ? 0.08 : 0.25)) { acc = 0; drawScreen(t); }
    },
    solve: openLid,
    answers: { code: CODE },
  };
});
