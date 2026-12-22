/* The world: shared building kit, walking, progress, and the per-frame loop.
   Each chamber lives in its own file in js/rooms/ and registers itself with
   BETH_ROOM(index, build). build(K) gets the kit below and returns
     { spawn, kinds: { tapKind: fn }, panels, lights(merged), update(dt, t, ctx),
       solve(instant), answers }
   Tappable things carry mesh.metadata.tap = "kind". Walkable ground is a list of
   flat or sloped rectangles (K.W) with holes (K.hole); K.gate says why you can't
   pass; K.passage makes a glide (the shaft).
   v16 adds, all in this file:
     GRIME    stains laid over the concrete like stickers. A room says K.grimy("part", amount) and every big face of
              that part gets leaks from its top edge, dirt at its foot, soot at its ends, the odd crack, rust and damp.
              K.decal(...) / K.mark(...) place one by hand (K.mark = a stencilled word from TEX.GRIME_MARKS).
     TONE     every slab is poured a slightly different grey, and wanders a little across its own face.
     PROPS    K.prop(room, name, x, y, z, { ry, s, rx, rz, tint }) stands a model from the prop sheet in a room
              (models/props.json, built by tools/build_props.py). All props of a room become one mesh, lit once at
              load the PS1 way: light is painted into the corners (K.propLight(room, { amb, sun, pts })).
     LENS     K.lens({ when(x, y, z), f }) the focal length changes from place to place (f < 1 = longer lens).
     EVENTS   K.once(key, condition, fn); K.fallIn(mesh, {...}) drops something; K.spark(x, y, z); K.dustFall(...);
              K.fx.shake = seconds. */
(function () {
  const V3 = BABYLON.Vector3, C3 = BABYLON.Color3;
  const TS = 4;          // metres per texture repeat
  let SEG = 3;         // big faces are cut into pieces about this size, so the PS1 warp stays gentle
  const builders = [];
  window.BETH_ROOM = (i, build) => (builders[i] = build);

  window.buildWorld = function (scene, S, opts) {
    const R = TEX.rng(31);
    const parts = {}, partMat = {}, partLayers = {};
    const CHAPEL = 1, DESCENT = 2, RELIQUARY = 4, HALL = 8;
    let buildingLayer = 0;
    if (opts.exportMode) SEG = 1e6;                 // ?export: whole, uncut boxes, for tools/export_world.js to write out for Blender
    const K = { scene, S, opts, kit: opts.kit || null, R, mobile: !!opts.mobile, V3, C3, TS };
    K.night = new Date().getHours() < 4;
    K.say = (l, s) => opts.say && opts.say(l, s);
    K.secret = () => opts.onSecret && opts.onSecret();      // the ending: show RETURN
    // things a room asks of the screen and the sound (main.js reads them every frame): noise 0..1 = static over the
    // view, red 0..1 = the hall's air turning red, kick = seconds of hard glitch (once), hush = seconds of silence (once)
    K.warm = [];             // [material, mesh] pairs to compile behind the loading bar (main.js warmUp): looks a mesh only wears later
    K.fx = { noise: 0, red: 0, kick: 0, hush: 0, warp: 0, pace: 1, shift: 0, shake: 0, lens: 1, snow: true, her: "wire" };   // warp: the view stretches and leans (0..1); pace: multiplies the room's walking pace; shift: move the walker this far along z, once
    K.put = (k, m) => ((parts[k] = parts[k] || []).push(m), m);
    K.part = (k, material) => {
      partLayers[k] = buildingLayer;
      partMat[k] = material;
    };
    K.tap = (m, kind, data) => { m.isPickable = true; m.metadata = Object.assign({ tap: kind }, data || {}); return m; };

    // ---------------- boxes, cut into a grid so big faces don't smear ----------------
    const FACES = [   // normal, u axis, v axis
      [[0, 0, 1], [-1, 0, 0], [0, 1, 0]], [[0, 0, -1], [1, 0, 0], [0, 1, 0]],
      [[1, 0, 0], [0, 0, 1], [0, 1, 0]], [[-1, 0, 0], [0, 0, -1], [0, 1, 0]],
      [[0, 1, 0], [1, 0, 0], [0, 0, 1]], [[0, -1, 0], [1, 0, 0], [0, 0, -1]],
    ];
    function gridBox(w, h, d, ts) {
      const half = [w / 2, h / 2, d / 2], size = [w, h, d], pos = [], nrm = [], uv = [], idx = [], col = [], ox = R(), oy = R();
      const pour = 0.88 + R() * 0.12, warm = (R() - 0.5) * 0.05;      // TONE: this pour's own grey, a touch browner or bluer than the next
      const foot = h >= 2.4 && !opts.exportMode ? Math.min(h, SEG) : 0;        // tall things darken toward their foot: damp, dirt, less sky
      const dim = (v) => (v[0] ? 0 : v[1] ? 1 : 2);
      FACES.forEach(([n, u, v]) => {
        const U = size[dim(u)], Vs = size[dim(v)], nu = Math.min(24, Math.max(1, Math.ceil(U / SEG))), nv = Math.min(24, Math.max(1, Math.ceil(Vs / SEG)));
        const base = pos.length / 3, c = n.map((k, a) => k * half[a]);
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
          const a = (i / nu - 0.5) * U, b = (j / nv - 0.5) * Vs;
          pos.push(c[0] + u[0] * a + v[0] * b, c[1] + u[1] * a + v[1] * b, c[2] + u[2] * a + v[2] * b);
          nrm.push(...n); uv.push(ox + (i / nu) * U / ts, oy + (j / nv) * Vs / ts);
          const py = pos[pos.length - 2] + half[1], g = foot ? 0.5 + 0.5 * Math.min(1, py / foot) : 1;
          const tv = g * pour * (0.93 + 0.07 * R());                 // and it wanders a little from corner to corner
          col.push(Math.min(1, tv * (1 + warm)), tv, Math.min(1, tv * (1 - warm)), 1);
        }
        // pick the winding Babylon treats as front for this normal: normal = (p1 - p2) x (p3 - p2)
        const P = (k) => pos.slice((base + k) * 3, (base + k) * 3 + 3);
        const p1 = P(0), p2 = P(1), p3 = P(nu + 1);
        const A = [p1[0] - p2[0], p1[1] - p2[1], p1[2] - p2[2]], B = [p3[0] - p2[0], p3[1] - p2[1], p3[2] - p2[2]];
        const cr = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]];
        const flip = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] < 0;
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
          const a = base + j * (nu + 1) + i, b = a + 1, cc = a + nu + 1, e = cc + 1;
          if (!flip) idx.push(a, b, cc, b, e, cc); else idx.push(a, cc, b, b, cc, e);
        }
      });
      const m = new BABYLON.Mesh("b", scene), vd = new BABYLON.VertexData();
      vd.positions = pos; vd.normals = nrm; vd.uvs = uv; vd.colors = col; vd.indices = idx; vd.applyToMesh(m);
      return m;
    }
    K.box = (k, w, h, d, x, y, z, ry, ts) => { const m = gridBox(w, h, d, ts || TS); m.position.set(x, y, z); m.rotation.y = ry || 0; if (k && grimy[k] && !ry) autoGrime(k, w, h, d, x, y, z); return k ? K.put(k, m) : m; };
    K.slab = (k, x0, x1, y0, y1, z0, z1, ts) => K.box(k, x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, 0, ts);


    // ---------------- GRIME: stains over the concrete ----------------
    // One sheet (TEX.grime), multiplied onto the wall behind, so a stain is always the wall's own colour, darker.
    // Every decal is two triangles a centimetre off its face; each part's decals are merged into one mesh.
    const grimy = {}, decals = {}, GR = TEX.rng(613), GC = 0.25;
    K.grimy = (k, amount) => (grimy[k] = amount == null ? 1 : amount);
    // c = centre, n = the face's normal, u = the direction the picture's x runs, v = its up; cell = [u0, v0, u1, v1]
    function quad(k, c, n, u, v, w, h, cell, flip) {
      const D = (decals[k] = decals[k] || { pos: [], uv: [], idx: [] }), b = D.pos.length / 3, o = 0.012;
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, e]) => D.pos.push(c[0] + n[0] * o + u[0] * a * w / 2 + v[0] * e * h / 2, c[1] + n[1] * o + u[1] * a * w / 2 + v[1] * e * h / 2, c[2] + n[2] * o + u[2] * a * w / 2 + v[2] * e * h / 2));
      const [u0, v0, u1, v1] = cell, ua = flip ? u1 : u0, ub = flip ? u0 : u1;
      D.uv.push(ua, v1, ub, v1, ub, v0, ua, v0); D.idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    const cellOf = (i) => { const e = 0.004; return [(i % 4) * GC + e, (i >> 2) * GC + e, (i % 4 + 1) * GC - e, ((i >> 2) + 1) * GC - e]; };
    const markOf = (i) => { const e = 0.004; return [(i % 4) * GC + e, 0.75 + (i >> 2) * 0.125 + e, (i % 4 + 1) * GC - e, 0.875 + (i >> 2) * 0.125 - e]; };
    // by hand. kind: "leak" | "rust" | "crack" | "damp" | "edge" | "foot" (or a cell number). (nx, nz) = which way the wall faces.
    const KIND = { leak: [0, 1, 2, 3], rust: [4, 5], crack: [6, 7], damp: [8, 9], edge: [10], foot: [11] };
    const pick = (kind) => (typeof kind === "number" ? kind : KIND[kind][(GR() * KIND[kind].length) | 0]);
    K.decal = (k, kind, x, y, z, w, h, nx, nz, flip) => quad(k, [x, y, z], [nx, 0, nz], [-nz, 0, nx], [0, 1, 0], w, h, cellOf(pick(kind)), flip);
    K.decalFloor = (k, kind, x, y, z, w, d, turn) => { const a = turn || 0; quad(k, [x, y, z], [0, 1, 0], [Math.cos(a), 0, Math.sin(a)], [-Math.sin(a), 0, Math.cos(a)], w, d, cellOf(pick(kind))); };
    K.mark = (k, text, x, y, z, w, nx, nz) => { const i = TEX.GRIME_MARKS.indexOf(text); if (i >= 0) quad(k, [x, y, z], [nx, 0, nz], [-nz, 0, nx], [0, 1, 0], w, w / 2, markOf(i)); };
    // automatic: called for every axis-aligned box put into a part a room has declared grimy
    function autoGrime(k, w, h, d, x, y, z) {
      const amt = grimy[k] * (K.mobile ? 0.7 : 1), top = y + h / 2, bot = y - h / 2;
      [[1, 0, d, w], [-1, 0, d, w], [0, 1, w, d], [0, -1, w, d]].forEach(([nx, nz, len, thick]) => {
        if (len < 2.4 || h < 2.2) return;
        const cx = x + nx * thick / 2, cz = z + nz * thick / 2, ux = -nz, uz = nx;                 // along the face
        const at = (s, yy, ww, hh, kind, flip) => quad(k, [cx + ux * s, yy, cz + uz * s], [nx, 0, nz], [ux, 0, uz], [0, 1, 0], ww, hh, cellOf(pick(kind)), flip);
        for (let i = 0, n = Math.round(len / 4.5 * amt + GR() * 0.9); i < n; i++) {                // leaks from the top edge
          const ww = 0.7 + GR() * 1.5, hh = Math.min(h, (1.6 + GR() * 5) * (h > 12 ? 2 : 1));
          at((GR() - 0.5) * (len - ww), top - hh / 2, ww, hh, "leak", GR() < 0.5);
        }
        for (let s = -len / 2, i = 0; s < len / 2 - 0.5 && GR() < 0.92; i++) {                      // dirt along the foot, in lengths
          const ww = Math.min(len / 2 - s, 2.4 + GR() * 2.6), hh = Math.min(h, 0.7 + GR() * 0.9);
          if (GR() < 0.75 * amt) at(s + ww / 2, bot + hh / 2, ww, hh, "foot", i % 2 === 1);
          s += ww;
        }
        [-1, 1].forEach((e) => { if (GR() < 0.55 * amt) { const ww = Math.min(len / 2, 0.6 + GR() * 0.7), hh = Math.min(h, 14); at(e * (len / 2 - ww / 2), bot + hh / 2 + (h - hh) * GR(), ww, hh, "edge", e > 0); } });   // soot at its ends
        for (let i = 0, n = Math.floor(len * h / 46 * amt + GR()); i < n; i++) {                   // and here and there
          const kind = GR() < 0.4 ? "crack" : GR() < 0.55 ? "damp" : "rust", s0 = kind === "rust" ? 0.5 + GR() * 0.5 : 1.3 + GR() * 2.2, ww = Math.min(len, s0), hh = Math.min(h, s0 * (kind === "rust" ? 2.2 : 1));
          at((GR() - 0.5) * (len - ww), bot + hh / 2 + GR() * (h - hh), ww, hh, kind, GR() < 0.5);
        }
      });
      if (w >= 5 && d >= 5 && h < 3) for (let i = 0, n = Math.floor(w * d / 70 * amt + GR()); i < n && i < 9; i++) {   // floors: damp and cracks
        const s0 = 1.6 + GR() * 2.6; K.decalFloor(k, GR() < 0.6 ? "damp" : "crack", x + (GR() - 0.5) * (w - s0), top, z + (GR() - 0.5) * (d - s0), s0, s0, GR() * 6.3);
      }
    }
    function buildDecals() {
      const keys = Object.keys(decals); if (!keys.length) return;
      const t = K.dyn(TEX.grime(), false); t.wrapU = t.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;       // no mip levels: far off, a small copy of a stain is just a grey box
      const m = new BABYLON.StandardMaterial("grime", scene);
      m.disableLighting = true; m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); m.emissiveColor = C3.Black(); m.emissiveTexture = t;
      m.alphaMode = BABYLON.Engine.ALPHA_MULTIPLY; m.alpha = 0.999; m.backFaceCulling = false; m.disableDepthWrite = true; m.zOffset = -3; m._dwMul = true;
      K.grimeMat = m;
      keys.forEach((k) => {
        const D = decals[k], mesh = new BABYLON.Mesh(k + "_grime", scene), vd = new BABYLON.VertexData();
        vd.positions = D.pos; vd.uvs = D.uv; vd.indices = D.idx; vd.normals = new Array(D.pos.length).fill(0); vd.applyToMesh(mesh);
        mesh.material = m; mesh.isPickable = false; mesh.layerMask = partLayers[k] || mesh.layerMask; mesh.freezeWorldMatrix();
      });
    }

    // ---------------- PROPS: found objects, one mesh per room, light painted in ----------------
    const PD = (window.ASSETS && ASSETS.props) || null, propGeo = {}, propQ = {}, propLights = {};
    const b64 = (s, T) => { const bin = atob(s), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return new T(a.buffer); };
    const geo = (name) => {
      if (propGeo[name] !== undefined) return propGeo[name];
      const d = PD && PD.props[name]; if (!d) return (propGeo[name] = null);
      return (propGeo[name] = { p: b64(d.p, Float32Array), n: b64(d.nr, Int8Array), uv: b64(d.uv, Float32Array), i: b64(d.i, d.wide ? Uint32Array : Uint16Array), c: d.c ? b64(d.c, Uint8Array) : null, size: d.size });
    };
    K.hasProp = (name) => !!geo(name);
    K.propSize = (name) => (geo(name) ? geo(name).size : [0, 0, 0]);
    K.propLight = (room, cfg) => (propLights[room] = cfg);
    let propTex = null;
    K.propMat = (name) => {
      const m = new BABYLON.StandardMaterial(name, scene);
      if (!propTex && window.ASSETS && ASSETS.textures && ASSETS.textures.props) { propTex = new BABYLON.Texture(ASSETS.textures.props, scene, true, false, BABYLON.Texture.NEAREST_SAMPLINGMODE); propTex.hasAlpha = true; propTex.wrapU = propTex.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE; }
      m.disableLighting = true; m.diffuseTexture = propTex; m.diffuseColor = C3.White(); m.specularColor = C3.Black(); m.emissiveColor = C3.White();
      m.backFaceCulling = false; m.transparencyMode = BABYLON.Material.MATERIAL_ALPHATEST; m.alphaCutOff = 0.5;
      return m;
    };
    // turn one prop into world-space triangles with its light painted in; appended to `out`
    function stamp(out, name, x, y, z, o, L) {
      const G = geo(name); if (!G) return;
      o = o || {};
      const s = o.s || 1, M = BABYLON.Matrix.RotationYawPitchRoll(o.ry || 0, o.rx || 0, o.rz || 0), m = M.m, n = G.p.length / 3, base = out.pos.length / 3, t = o.tint || [1, 1, 1];
      L = L || { amb: [0.5, 0.5, 0.55] };
      for (let i = 0; i < n; i++) {
        const px = G.p[i * 3] * s, py = G.p[i * 3 + 1] * s, pz = G.p[i * 3 + 2] * s, nx0 = G.n[i * 3] / 127, ny0 = G.n[i * 3 + 1] / 127, nz0 = G.n[i * 3 + 2] / 127;
        const wx = x + px * m[0] + py * m[4] + pz * m[8], wy = y + px * m[1] + py * m[5] + pz * m[9], wz = z + px * m[2] + py * m[6] + pz * m[10];
        const nx = nx0 * m[0] + ny0 * m[4] + nz0 * m[8], ny = nx0 * m[1] + ny0 * m[5] + nz0 * m[9], nz = nx0 * m[2] + ny0 * m[6] + nz0 * m[10];
        let r = L.amb[0], g = L.amb[1], b = L.amb[2];
        const sky = 0.75 + 0.25 * ny; r *= sky; g *= sky; b *= sky;                                 // undersides a little darker
        if (L.sun) { const k = Math.max(0, -(nx * L.sun.d[0] + ny * L.sun.d[1] + nz * L.sun.d[2])); r += L.sun.c[0] * k; g += L.sun.c[1] * k; b += L.sun.c[2] * k; }
        if (L.pts) for (const q of L.pts) {
          const dx = q.x - wx, dy = q.y - wy, dz = q.z - wz, dd = Math.hypot(dx, dy, dz); if (dd > q.r) continue;
          const k = Math.pow(1 - dd / q.r, 2) * (0.3 + 0.7 * Math.max(0, (nx * dx + ny * dy + nz * dz) / (dd || 1)));
          r += q.c[0] * k; g += q.c[1] * k; b += q.c[2] * k;
        }
        const c = G.c; out.pos.push(wx, wy, wz); out.uv.push(G.uv[i * 2], G.uv[i * 2 + 1]);
        out.col.push(Math.min(1, r * t[0] * (c ? c[i * 3] / 255 : 1)), Math.min(1, g * t[1] * (c ? c[i * 3 + 1] / 255 : 1)), Math.min(1, b * t[2] * (c ? c[i * 3 + 2] / 255 : 1)), 1);
      }
      for (let i = 0; i < G.i.length; i++) out.idx.push(G.i[i] + base);
    }
    const toMesh = (name, out, mat) => {
      const mesh = new BABYLON.Mesh(name, scene), vd = new BABYLON.VertexData();
      vd.positions = out.pos; vd.uvs = out.uv; vd.colors = out.col; vd.indices = out.idx; vd.normals = new Array(out.pos.length).fill(0); vd.applyToMesh(mesh);
      mesh.material = mat; mesh.isPickable = false; mesh.hasVertexAlpha = false; return mesh;
    };
    K.prop = (room, name, x, y, z, o) => (propQ[room] = propQ[room] || []).push([name, x, y, z, o]);
    // a prop on its own (something that moves, or can be tapped): built at the origin, lit flat by `tint`
    K.propMesh = (name, o, mat) => { const out = { pos: [], uv: [], col: [], idx: [] }; o = o || {}; stamp(out, name, 0, 0, 0, o, { amb: o.amb || [0.6, 0.63, 0.7] }); return out.pos.length ? toMesh("prop_" + name, out, mat || K.propsM[o.room || 0] || (K.propsM[o.room || 0] = K.propMat("props" + (o.room || 0)))) : null; };
    K.propsM = {};
    // several props as one mesh of their own (so it can be moved, hidden or parented), lit with a room's painted light
    K.propGroup = (room, items) => { const out = { pos: [], uv: [], col: [], idx: [] }; items.forEach(([name, x, y, z, o]) => stamp(out, name, x, y, z, o, propLights[room])); return out.pos.length ? toMesh("propGroup", out, K.propsM[room] || (K.propsM[room] = K.propMat("props" + room))) : null; };
    // candle flames: two crossed leaves each, all in one mesh (so a whole cluster is lit or put out together)
    K.flames = (pts, h) => {
      if (!K.flameM) { K.flameM = K.glow("flameAll", new C3(1, 0.78, 0.42)); K.flameM.backFaceCulling = false; K.flameM.fogEnabled = false; }
      const pos = [], idx = [], hh = h || 0.11, w = hh * 0.42;
      pts.forEach(([x, y, z, sc]) => [[1, 0], [0, 1]].forEach(([ax, az]) => { const b = pos.length / 3, k = sc || 1; pos.push(x - ax * w * k, y, z - az * w * k, x + ax * w * k, y, z + az * w * k, x + ax * w * 0.3 * k, y + hh * k, z + az * w * 0.3 * k, x - ax * w * 0.3 * k, y + hh * k, z - az * w * 0.3 * k); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }));
      const m = new BABYLON.Mesh("flames", scene), vd = new BABYLON.VertexData(); vd.positions = pos; vd.indices = idx; vd.normals = new Array(pos.length).fill(0); vd.applyToMesh(m);
      m.material = K.flameM; m.isPickable = false; return m;
    };
    function buildProps() {
      Object.keys(propQ).forEach((room) => {
        const out = { pos: [], uv: [], col: [], idx: [] };
        propQ[room].forEach(([name, x, y, z, o]) => stamp(out, name, x, y, z, o, propLights[room]));
        if (!out.pos.length) return;
        const m = toMesh("props" + room, out, K.propsM[room] || (K.propsM[room] = K.propMat("props" + room)));
        if (room !== "test") m.layerMask = 1 << Number(room);
        m.freezeWorldMatrix();
      });
    }

    // ---------------- LENS: the focal length changes from place to place ----------------
    const lenses = [];
    K.lens = (o) => lenses.push(o);                    // { when(x, y, z) -> bool, f: number or (x, y, z) -> number }. First match wins. 1 = the normal lens; < 1 longer, > 1 wider
    function lensAt(x, y, z) { for (const o of lenses) if (o.when(x, y, z)) return typeof o.f === "function" ? o.f(x, y, z) : o.f; return 1; }

    // ---------------- EVENTS: things that happen because you are there ----------------
    const done = {}; let eyeNow = new V3(0, 0, 0);
    K.once = (key, cond, fn) => { if (!done[key] && cond) { done[key] = true; fn(); return true; } return false; };
    K.did = (key) => !!done[key];
    // a spark: a white flash hung in the air for a few frames, and a crack of static
    const sparks = [];
    K.spark = (x, y, z, size, quiet) => {
      let s = sparks.find((q) => q.t <= 0);
      if (!s) { if (sparks.length > 5) return; s = { h: K.halo(new C3(0.75, 0.85, 1), 1, true), t: 0 }; sparks.push(s); }
      s.h.position.set(x, y, z); s.size = size || 1.4; s.t = 0.22; s.h.setEnabled(true); if (!quiet) K.sfx("static");
    };
    // dust let go from overhead: one shared cloud, fired in bursts
    let dustPS = null;
    K.dustFall = (x, y, z, n, spread, fall) => {
      if (!dustPS) {
        dustPS = new BABYLON.ParticleSystem("fallDust", K.mobile ? 220 : 420, scene);
        const t = new BABYLON.DynamicTexture("fdot", TEX.halo(false, 1.5), scene, false); t.hasAlpha = true; t.update(); dustPS.particleTexture = t;
        dustPS.emitter = new V3(0, 0, 0); dustPS.color1 = new BABYLON.Color4(0.74, 0.78, 0.86, 0.5); dustPS.color2 = new BABYLON.Color4(0.56, 0.6, 0.7, 0.32); dustPS.colorDead = new BABYLON.Color4(0.5, 0.54, 0.62, 0);
        dustPS.minSize = 0.12; dustPS.maxSize = 0.5; dustPS.addSizeGradient(0, 0.5); dustPS.addSizeGradient(1, 2.6); dustPS.minLifeTime = 1.6; dustPS.maxLifeTime = 4.2;
        dustPS.blendMode = BABYLON.ParticleSystem.BLENDMODE_STANDARD; dustPS.minEmitPower = 0.1; dustPS.maxEmitPower = 0.8; dustPS.updateSpeed = 0.016; dustPS.manualEmitCount = 0; dustPS.start();
      }
      const sp = spread || 0.6;
      dustPS.emitter.set(x, y, z); dustPS.minEmitBox.set(-sp, -0.2, -sp); dustPS.maxEmitBox.set(sp, 0.2, sp);
      dustPS.gravity.set(0, fall == null ? -2.2 : fall, 0); dustPS.direction1.set(-0.5, -1, -0.5); dustPS.direction2.set(0.5, 0.3, 0.5);
      dustPS.manualEmitCount = Math.round((n || 30) * (K.mobile ? 0.6 : 1));
    };
    // something comes down. o: { vy, spin: [x, y, z], floor: y it stops at, land(mesh) }
    const falling = [];
    K.fallIn = (mesh, o) => falling.push(Object.assign({ mesh, vy: 0, t: 0 }, o));
    // ROPE: a cable that hangs, sways and whips. A chain of points (Verlet: each remembers where it was, gravity pulls,
    // then every link is pulled back to its length a few times over) drawn as a tube reshaped each frame.
    //   const r = K.rope({ pts: [V3...] its shape at rest (world), seg: links, r: radius, mat, a: pin, b: pin,
    //                      g: gravity x, end: weight of the last point (x a link), wind: sway (m/s2), floor: y it lies on, iters })
    // A pin is a V3 (fixed there), a function returning a V3 (follows something), or null (free). r.a / r.b can be
    // changed at any time (a cable parting = r.a = null). Call r.step(dt, t) every frame; r.mesh, r.P (points), r.prev.
    // The links take the length of the rest shape, so a curved rest shape is a slack cable.
    // LIGHT SHAFTS: daylight through a slit, as in a dusty room. Faked: a beam (the opening, swept along `d`) of four
    // see-through faces that add light, soft at their sides, strongest just inside the opening and gone before the
    // floor. No real volume and no shadows: cheap, so fine on a phone. Dust motes drift in them (K.motes).
    //   K.shaft({ p: centre of the opening, u, v: its half-width vectors, d: the beam (direction x length),
    //             spread: how much wider it ends, color, k: strength (0.05..0.2 is subtle), name })
    // Returns the mesh; mesh.shaft = { p, u, v, d, spread } (K.motes uses it). shaftM(k) sets the strength.
    let shaftT = null;
    const shaftTex = () => {
      if (shaftT) return shaftT;
      const c = document.createElement("canvas"); c.width = 32; c.height = 64; const g = c.getContext("2d"), im = g.createImageData(32, 64);
      for (let y = 0; y < 64; y++) for (let x = 0; x < 32; x++) {
        const u = x / 31, v = y / 63, side = Math.pow(Math.sin(Math.PI * u), 1.6), along = Math.min(1, v / 0.12) * Math.pow(1 - v, 1.4);
        const k = Math.round(255 * side * along), i = (y * 32 + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = k; im.data[i + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      shaftT = new BABYLON.DynamicTexture("shaftT", c, scene, false, BABYLON.Texture.BILINEAR_SAMPLINGMODE); shaftT.update(); shaftT.wrapU = shaftT.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;
      return shaftT;
    };
    K.shaft = (o) => {
      const sp = o.spread || 1.2, P0 = o.p, D = o.d, U = o.u, Vv = o.v;
      const c = (a, b, end) => P0.add(end ? D : V3.Zero()).add(U.scale(a * (end ? sp : 1))).add(Vv.scale(b * (end ? sp : 1)));
      const pos = [], uv = [], ind = [];
      [[[-1, -1], [1, -1]], [[1, -1], [1, 1]], [[1, 1], [-1, 1]], [[-1, 1], [-1, -1]]].forEach(([A, B]) => {      // four sides, each a quad: start edge -> end edge
        const base = pos.length / 3;
        [c(A[0], A[1], false), c(B[0], B[1], false), c(B[0], B[1], true), c(A[0], A[1], true)].forEach((q) => pos.push(q.x, q.y, q.z));
        uv.push(0, 1, 1, 1, 1, 0, 0, 0);                  // u across the face, v along the beam (1 at the opening)
        ind.push(base, base + 1, base + 2, base, base + 2, base + 3);
      });
      const m = new BABYLON.Mesh(o.name || "shaft", scene), vd = new BABYLON.VertexData(); vd.positions = pos; vd.uvs = uv.map((x, i) => (i % 2 ? 1 - x : x)); vd.indices = ind; vd.applyToMesh(m);
      const mat = new BABYLON.StandardMaterial((o.name || "shaft") + "M", scene);
      mat.disableLighting = true; mat.diffuseTexture = shaftTex(); mat.emissiveColor = (o.color || new BABYLON.Color3(0.82, 0.88, 0.95)).scale(o.k || 0.1);
      mat.diffuseColor = BABYLON.Color3.Black(); mat.specularColor = BABYLON.Color3.Black(); mat.alphaMode = BABYLON.Engine.ALPHA_ADD; mat.alpha = 0.999;
      mat.backFaceCulling = false; mat.disableDepthWrite = true; mat.fogEnabled = false;
      m.material = mat; m.isPickable = false; m.shaft = { p: P0, u: U, v: Vv, d: D, spread: sp }; m.baseColor = mat.emissiveColor.clone();
      if (!K.shafts) {                     // one slow breathing for them all: cloud going over, each a little out of step
        K.shafts = [];
        scene.onBeforeRenderObservable.add(() => { const t = performance.now() / 1000; K.shafts.forEach((q, i) => { const k = 0.78 + 0.14 * Math.sin(t * 0.11 + i * 0.7) + 0.08 * Math.sin(t * 0.37 + i * 2.1); q.material.emissiveColor.copyFrom(q.baseColor.scale(k * (q.dim == null ? 1 : q.dim))); }); });
      }
      K.shafts.push(m);
      return m;
    };
    // dust in the shafts: specks that drift slowly, born inside the beams (anywhere along them, never at the very ends)
    K.motes = (shafts, n) => {
      if (!shafts.length) return null;
      const ps = new BABYLON.ParticleSystem("motes", Math.round((n || 160) * (K.mobile ? 0.6 : 1)), scene);
      const t = new BABYLON.DynamicTexture("moteT", TEX.halo(false, 1.5), scene, false); t.hasAlpha = true; t.update(); ps.particleTexture = t;
      ps.emitter = V3.Zero(); ps.blendMode = BABYLON.ParticleSystem.BLENDMODE_ADD;
      ps.color1 = new BABYLON.Color4(0.85, 0.9, 1, 0.55); ps.color2 = new BABYLON.Color4(0.7, 0.76, 0.86, 0.35); ps.colorDead = new BABYLON.Color4(0.7, 0.76, 0.86, 0);
      ps.minSize = 0.04; ps.maxSize = 0.09; ps.minLifeTime = 5; ps.maxLifeTime = 10; ps.emitRate = (n || 160) / 7.5;
      ps.minEmitPower = 0.02; ps.maxEmitPower = 0.08; ps.gravity = new V3(0, -0.01, 0); ps.updateSpeed = 0.016;
      ps.startPositionFunction = (wm, out) => {
        const s = shafts[(Math.random() * shafts.length) | 0].shaft, a = 0.15 + Math.random() * 0.7, w = 1 + (s.spread - 1) * a;
        out.copyFrom(s.p.add(s.d.scale(a)).add(s.u.scale((Math.random() * 2 - 1) * w * 0.9)).add(s.v.scale((Math.random() * 2 - 1) * w * 0.9)));
      };
      ps.startDirectionFunction = (wm, out) => out.set(Math.random() - 0.5, Math.random() - 0.4, Math.random() - 0.5);
      ps.start(); return ps;
    };
    K.rope = (o) => {
      const src = o.pts.length > 2 ? BABYLON.Curve3.CreateCatmullRomSpline(o.pts, 12, false).getPoints() : o.pts;
      const n = o.seg || 14, cum = [0];
      for (let i = 1; i < src.length; i++) cum.push(cum[i - 1] + BABYLON.Vector3.Distance(src[i], src[i - 1]));
      const total = cum[cum.length - 1], P = [];
      for (let k = 0, j = 0; k <= n; k++) { const d = total * k / n; while (j < src.length - 2 && cum[j + 1] < d) j++; const f = (d - cum[j]) / Math.max(1e-6, cum[j + 1] - cum[j]); P.push(BABYLON.Vector3.Lerp(src[j], src[j + 1], Math.min(1, f))); }
      const prev = P.map((p) => p.clone()), L = total / n, inv = P.map((_, i) => (i === n && o.end ? 1 / o.end : 1));
      const mesh = BABYLON.MeshBuilder.CreateTube(o.name || "rope", { path: P, radius: o.r || 0.05, tessellation: o.tess || 5, updatable: true }, scene);
      mesh.material = o.mat || K.dark; mesh.isPickable = false; mesh.alwaysSelectAsActiveMesh = true;
      const R = { P, prev, mesh, a: o.a === undefined ? P[0].clone() : o.a, b: o.b === undefined ? null : o.b, n, L, seed: Math.random() * 10 };
      const at = (pin) => (typeof pin === "function" ? pin() : pin);
      R.step = (dt, t) => {
        dt = Math.min(dt, 1 / 30); const g = 9.8 * (o.g || 1) * dt * dt, w = (o.wind || 0) * dt * dt, damp = o.damp || 0.985;
        const A = at(R.a), B = at(R.b);
        for (let i = 0; i <= n; i++) {
          const p = P[i], q = prev[i], vx = (p.x - q.x) * damp, vy = (p.y - q.y) * damp, vz = (p.z - q.z) * damp;
          q.copyFrom(p);
          p.x += vx + w * Math.sin(t * 0.7 + i * 0.35 + R.seed); p.y += vy - g; p.z += vz + w * Math.cos(t * 0.53 + i * 0.29 + R.seed * 2);
          if (o.floor != null && p.y < o.floor) { p.y = o.floor; q.x = p.x - vx * 0.5; q.z = p.z - vz * 0.5; }
        }
        for (let it = 0; it < (o.iters || 8); it++) {
          if (A) P[0].copyFrom(A); if (B) P[n].copyFrom(B);
          for (let i = 0; i < n; i++) {
            const p = P[i], q = P[i + 1], dx = q.x - p.x, dy = q.y - p.y, dz = q.z - p.z, d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
            const wa = (i === 0 && A) ? 0 : inv[i], wb = (i + 1 === n && B) ? 0 : inv[i + 1], sum = wa + wb; if (!sum) continue;
            const k = (d - L) / d / sum;
            p.x += dx * k * wa; p.y += dy * k * wa; p.z += dz * k * wa; q.x -= dx * k * wb; q.y -= dy * k * wb; q.z -= dz * k * wb;
          }
        }
        if (A) P[0].copyFrom(A); if (B) P[n].copyFrom(B);
        BABYLON.MeshBuilder.CreateTube(null, { path: P, instance: mesh });
      };
      R.vel = (i, dt) => P[i].subtract(prev[i]).scale(1 / Math.max(1e-3, dt));
      return R;
    };
    function eventStep(dt) {
      if (K.flameM) { const k = 0.86 + Math.random() * 0.14; K.flameM.emissiveColor.set(k, 0.78 * k, 0.42 * k); }       // every flame gutters together, a little
      for (const s of sparks) if (s.t > 0) { s.t -= dt; const k = Math.random() < 0.6 ? 1 : 0.2; s.h.scaling.set(s.size * (0.6 + Math.random()), s.size * (0.6 + Math.random()), 1); s.h.visibility = s.t > 0 ? k : 0; if (s.t <= 0) s.h.setEnabled(false); }
      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i]; f.t += dt; if (f.delay && f.t < f.delay) continue;
        f.vy -= (f.g || 9.8) * dt; f.mesh.position.y += f.vy * dt;
        if (f.spin) { f.mesh.rotation.x += f.spin[0] * dt; f.mesh.rotation.y += f.spin[1] * dt; f.mesh.rotation.z += f.spin[2] * dt; }
        if (f.mesh.position.y <= f.floor) { f.mesh.position.y = f.floor; falling.splice(i, 1); if (f.land) f.land(f.mesh); }
      }
    }

    // ---------------- walkable ground ----------------
    const walk = [], holes = [], gates = [], passages = [], blockers = [];
    K.W = (x0, x1, z0, z1, y0, y1, axis, when) => { const s = { x0, x1, z0, z1, y0, y1: y1 == null ? y0 : y1, axis, when }; walk.push(s); return s; };
    K.hole = (shape, h) => (h.shape = shape, holes.push(h), h);       // cut out of one walk shape: {x0,x1,z0,z1} or {cx,cz,r}
    K.gate = (g) => gates.push(g);                                     // {x0..z1, y0, y1, open(), line()}
    K.passage = (p) => passages.push(p);                               // {box, to, open(), line(), path, dur, face}
    K.blocker = (fn) => blockers.push(fn);
    // things worth looking at: {x, y, z, r, up, when(x, y, z)}. `up` = the most it may tip you upward (radians, default 0.38). While you walk and aren't dragging, the view tips toward the nearest one ahead.
    const looks = [];
    K.look = (o) => looks.push(o);
    function lookPitch(x, y, z, a) {       // y = eye height; returns pitch (down is +) or null
      let best = null, bs = 1;
      for (const o of looks) {
        if (o.when && !o.when(x, y, z)) continue;
        if (o.p) return o.p(x, y, z, a);                  // a look that gives the pitch itself, by where you stand: it wins over the rest
        const dx = o.x - x, dz = o.z - z, d = Math.hypot(dx, dz); if (d > o.r || d < 0.6) continue;
        const da = Math.atan2(dx, dz) - a; if (Math.abs(Math.atan2(Math.sin(da), Math.cos(da))) > (o.arc || 1.0)) continue;       // `arc`: how far off your heading it may be (radians, default 1)
        if (d / o.r < bs) { bs = d / o.r; best = Math.max(-(o.up == null ? 0.38 : o.up), -Math.atan2(o.y - y, d)); }
      }
      return best;
    }                             // fn(x, z, y) -> true if you can't stand there

    // ---------------- textures and materials ----------------
    // mips = a tiling surface texture. Babylon's canvas textures clamp at the edges by default, which smears the
    // last row of pixels across everything past the first tile: tiling ones must be set to repeat.
    K.dyn = (c, mips) => {
      const t = new BABYLON.DynamicTexture("t", c, scene, !!mips, BABYLON.Texture.NEAREST_SAMPLINGMODE);
      if (mips) t.wrapU = t.wrapV = BABYLON.Texture.WRAP_ADDRESSMODE;
      t.update(); return t;
    };
    K.mat = (name, o) => {
      const m = new BABYLON.StandardMaterial(name, scene);
      m.specularColor = o.spec || new C3(0.04, 0.04, 0.05); m.specularPower = o.pow || 32;
      m.diffuseColor = o.color || new C3(1, 1, 1); m.ambientColor = new C3(1, 1, 1);
      if (o.tex) m.diffuseTexture = K.dyn(o.tex, true);
      return m;
    };
    K.glow = (name, c) => { const m = new BABYLON.StandardMaterial(name, scene); m.disableLighting = true; m.emissiveColor = c; m.diffuseColor = C3.Black(); return m; };
    K.waterMat = (name, c, a) => { const m = new BABYLON.StandardMaterial(name, scene); m.diffuseColor = c; m.specularColor = new C3(0.3, 0.3, 0.3); m.specularPower = 40; m.alpha = a; return m; };
    K.concrete = K.mat("concrete", { tex: TEX.wall(3), spec: new C3(0.05, 0.05, 0.05), pow: 16 });
    K.dark = K.mat("dark", { color: new C3(0.07, 0.065, 0.065), spec: new C3(0.32, 0.3, 0.28), pow: 40 });
    K.stone = K.mat("stone", { tex: TEX.wall(9, { ramp: "stone", plain: true, bands: 2, streaks: 10 }), spec: new C3(0.1, 0.1, 0.09), pow: 20 });
    // a soft glow hung in the air round a light, so it reads through the murk (additive, never lit, never fogged)
    const haloT = K.dyn(TEX.halo(false, 2)); haloT.hasAlpha = true;
    const blobT = K.dyn(TEX.halo(true, 1.6)); blobT.hasAlpha = true;
    K.halo = (color, size, billboard) => {
      const p = BABYLON.MeshBuilder.CreatePlane("halo", { size: size || 1 }, scene), m = new BABYLON.StandardMaterial("haloM", scene);
      m.disableLighting = true; m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); m.emissiveColor = color;
      m.opacityTexture = haloT; m.alphaMode = BABYLON.Engine.ALPHA_ADD; m.fogEnabled = false; m.backFaceCulling = false; m.disableDepthWrite = true;
      p.material = m; p.isPickable = false; if (billboard) p.billboardMode = BABYLON.Mesh.BILLBOARDMODE_ALL;
      return p;
    };
    // Bake shelter into the existing room colours once, after mesh import.
    // Only opaque structure receives it. Keep authored alpha and lamp cues.
    K.shelter = (mesh, exposure) => {
      if (opts.exportMode || !mesh) return;
      const p = mesh.getVerticesData("position"), c = mesh.getVerticesData("color", true);
      if (!c) return;
      for (let i=0,j=0; i<p.length; i+=3,j+=4) {
        const k = exposure(Math.abs(p[i]),p[i+1],p[i+2]);
        c[j]*=k; c[j+1]*=k; c[j+2]*=k;
      }
      mesh.setVerticesData("color",c);
    };
    // a soft dark patch on the ground under something heavy (flat, facing up)
    K.shade = (w, d, x, y, z, a) => {
      const p = BABYLON.MeshBuilder.CreateGround("shade", { width: w, height: d }, scene), m = new BABYLON.StandardMaterial("shadeM", scene);
      m.disableLighting = true; m.diffuseColor = C3.Black(); m.specularColor = C3.Black(); m.emissiveColor = C3.Black();
      m.opacityTexture = blobT; m.alpha = a == null ? 0.7 : a; m.disableDepthWrite = true; m.zOffset = -2;
      p.material = m; p.position.set(x, y, z); p.isPickable = false;
      return p;
    };
    // the sky: a dome that always surrounds you, coloured by PS1.sky (see ps1.js). Indoors it matches the fog.
    const dome = BABYLON.MeshBuilder.CreateSphere("sky", { diameter: 500, segments: 6, sideOrientation: BABYLON.Mesh.BACKSIDE }, scene);
    const domeM = new BABYLON.StandardMaterial("skyM", scene); domeM.disableLighting = true; domeM.fogEnabled = false; domeM._dwSky = true;
    domeM.diffuseColor = C3.Black(); domeM.specularColor = C3.Black(); domeM.disableDepthWrite = true;
    dome.material = domeM; dome.infiniteDistance = true; dome.isPickable = false; dome.renderingGroupId = 0; dome.alwaysSelectAsActiveMesh = true;
    K.hemi = (name, sky, ground, i, meshes) => { const h = new BABYLON.HemisphericLight(name, new V3(0, 1, 0), scene); h.diffuse = sky; h.groundColor = ground; h.intensity = i; h.specular = new C3(0.1, 0.1, 0.1); h.includedOnlyMeshes = meshes; return h; };

    // ---------------- little shared things ----------------
    const anims = [];
    K.tween = (dur, fn, done) => anims.push({ t: 0, dur, fn, done });
    K.ease = (k) => k * k * (3 - 2 * k);
    K.sfx = (n) => window.SOUND && SOUND.sfx(n);
    const rings = [];
    K.ring = (p, y, big) => {      // a ring spreading on water, drawn over the simulated swell
      if (rings.length > 28) { const r = rings.shift(); r.r.dispose(); r.m.dispose(); }
      const r = BABYLON.MeshBuilder.CreateTorus("rip", { diameter: 1, thickness: big ? 0.035 : 0.025, tessellation: 24 }, scene);
      r.position.set(p.x, y + 0.03, p.z); r.scaling.set(0.3, 0.1, 0.3);
      const m = K.glow("ripM", new C3(0.78, 0.8, 0.82)); m.alpha = big ? 0.45 : 0.18; r.material = m; r.isPickable = false;
      rings.push({ r, m, t: 0, a: m.alpha, sp: big ? 3.2 : 1.6, life: big ? 2.2 : 1.6 });
    };
    K.waters = [];
    K.splash = (w, p) => { w.disturb(p.x, p.z, 0.14, 0.4); K.ring(p, w.y, true); return { sfx: "drip" }; };
    // drips: from a point overhead, every few seconds, into whatever water is below
    const drips = [], drops = [], dropM = K.glow("dropM", new C3(0.72, 0.76, 0.8));
    K.drip = (x, y, z, room, every) => drips.push({ x, y, z, room, every: every || 3, next: Math.random() * (every || 3) });
    function dripStep(dt, eye, room) {
      drips.forEach((d) => {
        if (d.room !== room) return;
        d.next -= dt; if (d.next > 0) return;
        d.next = d.every * (0.5 + Math.random());
        const w = K.waters.find((w) => w.contains(d.x, d.z) && w.y < d.y); if (!w) return;
        let m = drops.find((q) => !q.live);
        if (!m) { const mesh = BABYLON.MeshBuilder.CreateBox("drop", { width: 0.025, height: 0.12, depth: 0.025 }, scene); mesh.material = dropM; mesh.isPickable = false; m = { mesh }; drops.push(m); }
        m.live = true; m.vy = 0; m.w = w; m.mesh.position.set(d.x + (Math.random() - 0.5) * 0.2, d.y, d.z + (Math.random() - 0.5) * 0.2); m.mesh.setEnabled(true);
      });
      drops.forEach((m) => {
        if (!m.live) return;
        m.vy -= 9.8 * dt; m.mesh.position.y += m.vy * dt; m.mesh.scaling.y = Math.min(6, 1 + -m.vy * 0.25);
        if (m.mesh.position.y <= m.w.y) {
          m.live = false; m.mesh.setEnabled(false);
          const p = m.mesh.position; m.w.disturb(p.x, p.z, 0.07, 0.22);
          const distance = V3.Distance(p, eye);
          if (distance < 16 && window.SOUND) SOUND.sfx("drip", distance);
        }
      });
    }

    // ---------------- progress ----------------
    let solvedN = 0;
    K.solved = (i, line) => { if (i + 1 > solvedN) { solvedN = i + 1; if (opts.onSolve) opts.onSolve(i, line); } };

    // One nearest-sampled atlas shared by the Hall and foundry castings.
    const equipment = window.ASSETS?.textures?.equipment;
    K.equipment = equipment ? new BABYLON.Texture(equipment, scene, true, true, BABYLON.Texture.NEAREST_SAMPLINGMODE)
      : K.dyn(window.bethEquipmentAtlas(), false);
    K.equipment.wrapU = K.equipment.wrapV = BABYLON.Texture.CLAMP_ADDRESSMODE;

    // One UV projection for every kit receiver. Keep the glass UVs intact.
    if (K.kit?.crt?.crt_body) {
      const body = K.kit.crt.crt_body, p = body.getVerticesData("position");
      const n = body.getVerticesData("normal"), uv = [];
      const clamp = u => Math.min(1,Math.max(0,u));
      for (let i=0;i<p.length;i+=3) {
        const x=p[i], y=p[i+1], z=p[i+2];
        let rect, u=x/1.22+.5, v=.5-y/.88;
        if (z>.43 && n[i+2]>.75) {
          rect=[136,56,118,74]; u=.5-x/.64; v=.5-(y-.04)/.48;
        } else if (Math.abs(n[i])>.65 && z>-.34) {
          rect=[260,148,40,60]; u=(z+.32)/.79;
        } else if (z>-.34 && Math.abs(n[i+1])>.65) {
          rect=[348,148,156,48]; v=(z+.32)/.79;
        } else if (z<-.4 && y<-.34) {
          rect=[120,0,128,22]; v=(-y-.34)/.1;
        } else rect=[120,0,128,6];
        const [l,t,w,h]=rect;
        uv.push((l+.5+(w-1)*clamp(u))/512,1-(t+.5+(h-1)*clamp(v))/256);
      }
      body.setVerticesData("uv",uv);
      K.receiver = K.mat("receiver enamel", {spec:new C3(.22,.24,.28),pow:32});
      K.receiver.diffuseTexture = K.equipment;
    }

    // ---------------- build the rooms ----------------
    // Tag authored room meshes once. Shared effects spawned later retain
    // Babylon's all-camera mask. Don't change puzzle-controlled enabled flags.
    const rooms = builders.map((build, i) => {
      buildingLayer = 1 << i;
      const existing = new Set(scene.meshes);
      const room = build(K);
      for (const m of scene.meshes) if (!existing.has(m)) m.layerMask = buildingLayer;
      return room;
    });
    for (const m of K.relDoor.meshes) m.layerMask = DESCENT | RELIQUARY;
    partLayers.relPartition = DESCENT | RELIQUARY;
    partLayers.stair = CHAPEL | DESCENT;
    const foundryStep = opts.exportMode ? null : window.installFoundry(K);
    const mergedParts = {};
    Object.keys(parts).forEach((k) => {
      parts[k].forEach((q) => { if (!q.isVerticesDataPresent(BABYLON.VertexBuffer.ColorKind)) q.setVerticesData(BABYLON.VertexBuffer.ColorKind, new Array(q.getTotalVertices() * 4).fill(1)); });
      const m = BABYLON.Mesh.MergeMeshes(parts[k], true, true);
      m.name = k; m.layerMask = partLayers[k] || m.layerMask; m.material = partMat[k] || K.concrete; m.isPickable = false; m.freezeWorldMatrix(); mergedParts[k] = m;
    });
    // ---------------- BLENDER: the world as you left it in blender/world.blend ----------------
    // Every static part above (church, nave, hall, far, ...) also exists as an object of the same name in
    // blender/world.blend. If models/w_*.glb (exported from that file) holds an object with a part's name, its shape
    // replaces the one the code built: same material, same lights, same name. The game then (1) cuts big triangles
    // down to about 5 m so the PS1 warp stays gentle, (2) lays the concrete on by itself, 4 m to the tile, by which
    // way each face points (so nothing needs unwrapping in Blender), (3) takes the object's vertex colours as
    // painted light and dirt (white if it has none). Objects whose names start with "_" are guides and are ignored.
    if (K.kit && !opts.exportMode) {
      const over = {}; Object.keys(K.kit).forEach((f) => { if (f.indexOf("w_") === 0) Object.assign(over, K.kit[f]); });
      Object.keys(mergedParts).forEach((k) => { if (over[k] && !["church","plaza","pew","stacks","cablesR3","descent","mass"].includes(k)) fromBlender(mergedParts[k], over[k], k); });
    }
    function fromBlender(dst, src, k) {
      let P = src.getVerticesData("position");
      const Nn = src.getVerticesData("normal"), C = src.getVerticesData("color"), I = src.getIndices(); if (!P || !I || !I.length) return;
      // Legacy Reliquary jambs extend through the Hall wall (Z 45–46).
      // Fit only that version to the joint, leaving the source mesh intact.
      if (k === "rel" && Math.abs(src.getBoundingInfo().boundingBox.maximum.z-46) < .001) {
        P = P.slice();
        for (let j=2; j<P.length; j+=3) if (P[j]>44) P[j] = 44+(P[j]-44)*.5;
      }
      // Match the recessed ceiling end in church.js on the original stair cast.
      // Only the first roof panel lies inside the nave floor at this lip.
      if (k === "stair") {
        P = P.slice();
        for (let j=0; j<P.length; j+=3) {
          if (Math.abs(P[j]) <= 1.301 && P[j+1] > -1 && P[j+1] < -.5 && Math.abs(P[j+2]-37.2) < .001)
            P[j+2] = 37.08;
        }
      }
      const cs = C ? Math.round(C.length / (P.length / 3)) : 0, far = k.indexOf("far") === 0, ts = far ? 9 : TS, maxE = far ? 1e9 : k === "plaza" ? 14 : 5;
      const pos = [], nrm = [], uv = [], col = [];
      const V = (i) => ({ p: [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n: Nn ? [Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]] : null, c: cs ? [C[i * cs], C[i * cs + 1], C[i * cs + 2]] : [1, 1, 1] });
      const mid = (a, b) => ({ p: a.p.map((v, j) => (v + b.p[j]) / 2), n: a.n && b.n ? a.n.map((v, j) => (v + b.n[j]) / 2) : null, c: a.c.map((v, j) => (v + b.c[j]) / 2) });
      const d2 = (a, b) => (a.p[0] - b.p[0]) ** 2 + (a.p[1] - b.p[1]) ** 2 + (a.p[2] - b.p[2]) ** 2;
      // which way round are its faces? A solid's signed volume says; it must match the shape the code built (the same
      // solids), whatever the exporter and loader did to the winding on the way here. If not, turn every face over.
      const vol = (Q, J) => { let v = 0; for (let i = 0; i < J.length; i += 3) { const a = J[i] * 3, b = J[i + 1] * 3, c = J[i + 2] * 3; v += Q[a] * (Q[b + 1] * Q[c + 2] - Q[b + 2] * Q[c + 1]) - Q[a + 1] * (Q[b] * Q[c + 2] - Q[b + 2] * Q[c]) + Q[a + 2] * (Q[b] * Q[c + 1] - Q[b + 1] * Q[c]); } return v; };
      const turn = vol(P, I) * vol(dst.getVerticesData("position"), dst.getIndices()) < 0;
      // The six original blocks framing the nave cross are replaced by the
      // selectable insert. Keep the rest of the imported chapel and its paint.
      const inInsert = i => Math.abs(P[i*3]) <= 1.601 && P[i*3+2] >= 43.999 && P[i*3+2] <= 45.001;
      const stack = [];
      for (let i = 0; i < I.length; i += 3) {
        if (k === "nave" && inInsert(I[i]) && inInsert(I[i+1]) && inInsert(I[i+2])) continue;
        const t = [V(I[i]), V(I[i + 1]), V(I[i + 2]), 0];
        if (turn) { const q = t[1]; t[1] = t[2]; t[2] = q; t.forEach((v) => { if (v && v.n) v.n = v.n.map((x) => -x); }); }
        stack.push(t);
      }
      while (stack.length) {
        const [a, b, c, dep] = stack.pop(), e = [d2(a, b), d2(b, c), d2(c, a)], m = Math.max(e[0], e[1], e[2]);
        if (m > maxE * maxE && dep < 14) { const i = e.indexOf(m), v = [a, b, c], A = v[i], B = v[(i + 1) % 3], Cc = v[(i + 2) % 3], M = mid(A, B); stack.push([A, M, Cc, dep + 1], [M, B, Cc, dep + 1]); continue; }
        const ux = b.p[0] - a.p[0], uy = b.p[1] - a.p[1], uz = b.p[2] - a.p[2], vx = c.p[0] - a.p[0], vy = c.p[1] - a.p[1], vz = c.p[2] - a.p[2];
        let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx; const fl = Math.hypot(fx, fy, fz) || 1; fx /= fl; fy /= fl; fz /= fl;
        const ax = Math.abs(fx), ay = Math.abs(fy), az = Math.abs(fz);
        [a, b, c].forEach((q) => {
          // the site's front face has its normal against (b - a) x (c - a) (left-handed): make each normal agree with the face it is on
          pos.push(q.p[0], q.p[1], q.p[2]); if (q.n) { const sg = q.n[0] * fx + q.n[1] * fy + q.n[2] * fz > 0 ? -1 : 1; nrm.push(q.n[0] * sg, q.n[1] * sg, q.n[2] * sg); } else nrm.push(-fx, -fy, -fz);
          if (ay >= ax && ay >= az) uv.push(q.p[0] / ts, q.p[2] / ts); else if (ax >= az) uv.push(q.p[2] / ts, q.p[1] / ts); else uv.push(q.p[0] / ts, q.p[1] / ts);
          col.push(Math.min(1, q.c[0]), Math.min(1, q.c[1]), Math.min(1, q.c[2]), 1);
        });
      }
      const idx = new Array(pos.length / 3); for (let i = 0; i < idx.length; i++) idx[i] = i;
      const vd = new BABYLON.VertexData(); vd.positions = pos; vd.normals = nrm; vd.uvs = uv; vd.colors = col; vd.indices = idx;
      dst.unfreezeWorldMatrix(); vd.applyToMesh(dst, false); dst.refreshBoundingInfo(); dst.freezeWorldMatrix();
    }
    buildDecals(); buildProps();
    rooms.forEach((r) => r.lights && r.lights(mergedParts));
    const kinds = {}, panels = {};
    rooms.forEach((r) => { Object.entries(r.kinds || {}).forEach(([k, f]) => (kinds[k] = f)); Object.assign(panels, r.panels || {}); });
    kinds.water = (m, hit) => { const w = K.waters.find((w) => w.mesh === m); return w ? K.splash(w, hit.pickedPoint) : null; };

    function restore(n) {           // put the world back as a returning (or skipping) visitor left it
      for (let i = 0; i < Math.min(n, rooms.length); i++) if (rooms[i].solve) rooms[i].solve(true);
      solvedN = Math.max(solvedN, n);
    }

    function handle(hit, ctx) {
      const m = hit ? hit.pickedMesh : null, kind = m && m.metadata ? m.metadata.tap : null;
      if (!kind) { const r = rooms[ctx.room]; return r && r.empty ? r.empty(ctx) : null; }
      return kinds[kind] ? kinds[kind](m, hit, ctx) : null;
    }

    // ---------------- walking ----------------
    function inHole(x, z, s) {
      for (const h of holes) {
        if (h.shape !== s || (h.when && !h.when())) continue;
        if (h.r != null ? (x - h.cx) ** 2 + (z - h.cz) ** 2 < h.r * h.r : x > h.x0 && x < h.x1 && z > h.z0 && z < h.z1) return true;
      }
      return false;
    }
    // the ground under (x, z) closest to height cy, within a step; null if you can't stand there
    function floorAt(x, z, cy) {
      let best = null, bd = 0.8;
      for (const s of walk) {
        if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1 || (s.when && !s.when())) continue;
        const y = s.axis === "x" ? s.y0 + (s.y1 - s.y0) * (x - s.x0) / (s.x1 - s.x0) : s.axis === "z" ? s.y0 + (s.y1 - s.y0) * (z - s.z0) / (s.z1 - s.z0) : s.y0;
        const d = Math.abs(y - cy);
        if (d >= bd || inHole(x, z, s) || blockers.some((f) => f(x, z, y))) continue;
        bd = d; best = y;
      }
      return best;
    }
    const inBox = (g, x, z, y) => (g.r != null ? (x - g.cx) ** 2 + (z - g.cz) ** 2 < g.r * g.r : x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1) && y > g.y0 && y < g.y1;
    const gateLine = (x, z, y) => { const g = gates.find((g) => !g.open() && inBox(g, x, z, y)); return g ? g.line() : null; };
    const passageAt = (x, z, y) => passages.find((p) => inBox(p, x, z, y)) || null;
    // below the chapel floor the altar stair already belongs to the stairwell
    const roomAt = (x, y, z) => (y > -4 ? 0 : y > -20 || z < 20.6 ? 1 : z < 44.6 ? 2 : 3);
    // footsteps: wading leaves rings, hard floors a soft scuff
    const waterAt = (x, z, y) => K.waters.find((w) => w.contains(x, z) && w.y > y - 0.05 && w.y < y + 0.9);
    // what is underfoot: "wade" in water, "snow" anywhere outside the church (the nave starts at z 9.6), else "foot"
    const surface = (x, z, y) => (waterAt(x, z, y) ? "wade" : y > -4 && z < 9.6 ? "snow" : "foot");
    function footstep(x, z, y) {
      const w = waterAt(x, z, y); if (w) { w.disturb(x, z, 0.09, 0.45); return "wade"; }
      return surface(x, z, y);
    }

    // Leave all layers available to the four-room shader warm-up. At runtime
    // include neighbouring spaces before an aperture opens, in either direction.
    function visibleRooms(room, eye, camera) {
      let mask = 1 << room;
      if (room === 1 && eye.y > -35) mask |= CHAPEL;
      if (room === 1 && eye.y < -51 && eye.z > 12) mask |= RELIQUARY;
      if (room === 2 && eye.z < 29) mask |= DESCENT;
      if (K.relDoor.k > 0 && (room === 1 || room === 2)) mask |= DESCENT | RELIQUARY;
      // Include the far end of a through-view if both doors are open.
      if (mask & RELIQUARY && K.hallOpen()) mask |= HALL;
      // On the long return sightline keep the previous room behind the
      // portal even at a distance when the player looks back.
      if (room === 3 && (eye.z < 76 || camera.getForwardRay().direction.z < .5)) mask |= RELIQUARY;
      return mask;
    }

    // ---------------- per frame ----------------
    function update(dt, t, eye, room, camera) {
      for (let i = anims.length - 1; i >= 0; i--) { const a = anims[i]; a.t += dt; const k = Math.min(1, a.t / a.dur); a.fn(k); if (k >= 1) { anims.splice(i, 1); if (a.done) a.done(); } }
      for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt; const s = 0.3 + r.t * r.sp; r.r.scaling.set(s, 0.1, s); r.m.alpha = Math.max(0, r.a * (1 - r.t / r.life)); if (r.t > r.life) { r.r.dispose(); r.m.dispose(); rings.splice(i, 1); } }
      dripStep(dt, eye, room); eventStep(dt);
      const ctx = { eye, room, camera };
      if (foundryStep) foundryStep(ctx,dt);
      rooms.forEach((r) => r.update && r.update(dt, t, ctx));
      if (!opts.exportMode) camera.layerMask = visibleRooms(room, eye, camera);
    }

    restore(opts.solved || 0);
    const answers = Object.assign({}, ...rooms.map((r) => r.answers || {}));
    return {
      warm: K.warm, handle, update, panels, spawns: rooms.map((r) => r.spawn), lensAt, floorAt, gateLine, passageAt, roomAt, lookPitch, footstep, surface, restore,
      setNight: K.night, fx: K.fx, loop: () => K.loop && K.loop(),
      get solved() { return solvedN; },
      _answers: answers, _parts: mergedParts, _walk: walk,
    };
  };
})();
