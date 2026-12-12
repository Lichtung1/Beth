/* Writes the world the CODE builds out as models/w_chapel.glb, w_descent.glb, w_reliquary.glb, w_hall.glb: one
   object per part (church, nave, hall, far, ...), whole uncut boxes, plus a "_walk" guide (where you can walk; the
   game ignores it). blender/build_blend.py then turns those four into blender/world.blend.
   You only need this again if the code-built rooms change and you want to start the Blender file over from them
   (it does NOT keep Blender edits). Needs node + playwright + Chrome:   node tools/export_world.js            */
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const ROOT = path.join(__dirname, ".."), FILES = { chapel: ["church", "plaza", "far", "farWin", "nave", "naveFloor", "pew", "organ", "stair", "wires"], descent: ["descent", "mass", "stacks"], reliquary: ["rel", "relMass", "cablesR3"], hall: ["hall", "hallMass", "hallCab"] };
function glb(objs) {
  const chunks = [], views = [], accs = [], meshes = [], nodes = []; let off = 0;
  const add = (ta, target) => { const b = Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength), pad = (4 - (b.length % 4)) % 4; views.push({ buffer: 0, byteOffset: off, byteLength: b.length, target }); chunks.push(b, Buffer.alloc(pad)); off += b.length + pad; return views.length - 1; };
  objs.forEach((o) => {
    const n = o.p.length / 3, P = new Float32Array(o.p), mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (let i = 0; i < n; i++) { P[i * 3] = -P[i * 3]; for (let j = 0; j < 3; j++) { mn[j] = Math.min(mn[j], P[i * 3 + j]); mx[j] = Math.max(mx[j], P[i * 3 + j]); } }      // the site is left-handed, glTF right-handed: Babylon's loader undoes exactly this (x mirrored)
    const at = {}; accs.push({ bufferView: add(P, 34962), componentType: 5126, count: n, type: "VEC3", min: mn, max: mx }); at.POSITION = accs.length - 1;
    if (o.n) { const N = new Float32Array(o.n); for (let i = 0; i < n; i++) N[i * 3] = -N[i * 3]; accs.push({ bufferView: add(N, 34962), componentType: 5126, count: n, type: "VEC3" }); at.NORMAL = accs.length - 1; }
    if (o.c) { accs.push({ bufferView: add(new Float32Array(o.c), 34962), componentType: 5126, count: n, type: "VEC4" }); at.COLOR_0 = accs.length - 1; }
    const I = new Uint32Array(o.i); for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; }
    accs.push({ bufferView: add(I, 34963), componentType: 5125, count: I.length, type: "SCALAR" });
    meshes.push({ name: o.name, primitives: [{ attributes: at, indices: accs.length - 1 }] }); nodes.push({ name: o.name, mesh: meshes.length - 1 });
  });
  const bin = Buffer.concat(chunks); let json = Buffer.from(JSON.stringify({ asset: { version: "2.0", generator: "beth export_world" }, scene: 0, scenes: [{ nodes: nodes.map((_, i) => i) }], nodes, meshes, accessors: accs, bufferViews: views, buffers: [{ byteLength: bin.length }] }));
  json = Buffer.concat([json, Buffer.alloc((4 - (json.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12); head.writeUInt32LE(0x46546c67, 0); head.writeUInt32LE(2, 4); head.writeUInt32LE(28 + json.length + bin.length, 8);
  const h1 = Buffer.alloc(8); h1.writeUInt32LE(json.length, 0); h1.writeUInt32LE(0x4e4f534a, 4); const h2 = Buffer.alloc(8); h2.writeUInt32LE(bin.length, 0); h2.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([head, h1, json, h2, bin]);
}
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome", args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--allow-file-access-from-files"] });
  const page = await b.newPage(); await page.goto("file://" + ROOT + "/index.html?export&skip=1&nokit=1");
  await page.waitForFunction(() => window.__site && window.__site.world, null, { timeout: 60000 });
  const data = await page.evaluate(() => {
    const w = __site.world, out = { parts: {}, walk: [] };
    Object.entries(w._parts).forEach(([k, m]) => { out.parts[k] = { name: k, p: Array.from(m.getVerticesData("position")), n: Array.from(m.getVerticesData("normal") || []), c: Array.from(m.getVerticesData("color") || []), i: Array.from(m.getIndices()) }; });
    w._walk.forEach((s) => { const y = (x, z) => (s.axis === "x" ? s.y0 + (s.y1 - s.y0) * (x - s.x0) / (s.x1 - s.x0) : s.axis === "z" ? s.y0 + (s.y1 - s.y0) * (z - s.z0) / (s.z1 - s.z0) : s.y0); if (s.x1 - s.x0 > 0) out.walk.push({ room: w.roomAt((s.x0 + s.x1) / 2, (s.y0 + s.y1) / 2, (s.z0 + s.z1) / 2), q: [[s.x0, s.z0], [s.x1, s.z0], [s.x1, s.z1], [s.x0, s.z1]].map(([x, z]) => [x, y(x, z) + 0.05, z]) }); });
    return out;
  });
  await b.close();
  Object.keys(data.parts).forEach((k) => { if (!Object.values(FILES).some((l) => l.includes(k))) console.log("part not in any file (add it to FILES):", k); });
  Object.entries(FILES).forEach(([file, list], room) => {
    const objs = list.filter((k) => data.parts[k]).map((k) => { const o = data.parts[k]; if (!o.n.length) o.n = null; if (!o.c.length) o.c = null; return o; });
    const wk = { name: "_walk_" + file, p: [], n: null, c: null, i: [] }; data.walk.filter((s) => s.room === room).forEach((s) => { const base = wk.p.length / 3; s.q.forEach((v) => wk.p.push(...v)); wk.i.push(base, base + 1, base + 2, base, base + 2, base + 3); });
    if (wk.i.length) objs.push(wk);
    fs.writeFileSync(path.join(ROOT, "models", "w_" + file + ".glb"), glb(objs)); console.log("w_" + file + ".glb", objs.map((o) => o.name + ":" + o.i.length / 3).join(" "));
  });
})();
