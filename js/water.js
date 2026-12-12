/* Rippling water: a grid of vertices running a damped wave equation (height and
   vertical speed per vertex, waves travelling at C metres a second). Touch it
   and rings spread, bounce off the walls and fade. Shading: each vertex is
   brightened on the side of a ripple that faces the light and darkened on the
   side facing away, which is what makes small waves read as water. It only does
   work while something is moving.
     const w = makeWater(scene, "w2", 24, 32, 0.35, material);  // width, depth, cell size (m)
     w.mesh.position.set(x, y, z); w.disturb(worldX, worldZ, 0.1); w.update(dt); */
(function () {
  window.makeWater = function (scene, name, W, D, cell, mat, opt) {
    opt = opt || {};
    const nx = Math.max(8, Math.round(W / cell)), nz = Math.max(8, Math.round(D / cell));
    const cols = nx + 1, rows = nz + 1, N = cols * rows;
    const pos = new Float32Array(N * 3), nrm = new Float32Array(N * 3), uv = new Float32Array(N * 2), col = new Float32Array(N * 4).fill(1), idx = [];
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i;
      pos[k * 3] = -W / 2 + W * i / nx; pos[k * 3 + 2] = -D / 2 + D * j / nz; nrm[k * 3 + 1] = 1;
      uv[k * 2] = i / nx * W / 4; uv[k * 2 + 1] = j / nz * D / 4;
    }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * cols + i, b = a + 1, c = a + cols, e = c + 1; idx.push(a, c, b, b, c, e); }
    const mesh = new BABYLON.Mesh(name, scene), vd = new BABYLON.VertexData();
    vd.positions = pos; vd.normals = nrm; vd.uvs = uv; vd.colors = col; vd.indices = idx; vd.applyToMesh(mesh, true);
    mesh.material = mat; mat.backFaceCulling = false;

    const h = new Float32Array(N), v = new Float32Array(N);
    const C = opt.speed || 1.6, DT = 1 / 60, DAMP = opt.damp || 0.9955;
    const dx = W / nx, dz = D / nz, kx = C * C / (dx * dx), kz = C * C / (dz * dz);
    const LX = 0.55, LZ = 0.83;                 // where the light seems to come from, across the surface
    let active = false, acc = 0;
    function step() {
      let peak = 0;
      for (let j = 1; j < rows - 1; j++) for (let i = 1; i < cols - 1; i++) {
        const k = j * cols + i, c = h[k];
        v[k] = (v[k] + ((h[k - 1] + h[k + 1] - 2 * c) * kx + (h[k - cols] + h[k + cols] - 2 * c) * kz) * DT) * DAMP;
      }
      for (let k = 0; k < N; k++) { h[k] = (h[k] + v[k] * DT) * 0.9992; const a = h[k] < 0 ? -h[k] : h[k]; if (a > peak) peak = a; }
      return peak;
    }
    function write() {
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        pos[k * 3 + 1] = h[k];
        const sx = (h[i > 0 ? k - 1 : k] - h[i < cols - 1 ? k + 1 : k]) / (2 * dx), sz = (h[j > 0 ? k - cols : k] - h[j < rows - 1 ? k + cols : k]) / (2 * dz);
        const s = 1 / Math.sqrt(sx * sx * 9 + 1 + sz * sz * 9);
        nrm[k * 3] = sx * 3 * s; nrm[k * 3 + 1] = s; nrm[k * 3 + 2] = sz * 3 * s;
        const c = 1 + Math.max(-0.55, Math.min(1.1, (sx * LX + sz * LZ) * 20));
        col[k * 4] = col[k * 4 + 1] = col[k * 4 + 2] = c;
      }
      mesh.updateVerticesData(BABYLON.VertexBuffer.PositionKind, pos);
      mesh.updateVerticesData(BABYLON.VertexBuffer.NormalKind, nrm);
      mesh.updateVerticesData(BABYLON.VertexBuffer.ColorKind, col);
    }
    return {
      mesh,
      get y() { return mesh.position.y; },
      contains(x, z) { const lx = x - mesh.position.x, lz = z - mesh.position.z; return Math.abs(lx) < W / 2 && Math.abs(lz) < D / 2; },
      // a drop or a step: a small round dip (radius r metres, depth s) that springs back as a ring
      disturb(x, z, s, r) {
        r = r || 0.35;
        const ci = (x - mesh.position.x + W / 2) / dx, cj = (z - mesh.position.z + D / 2) / dz, ri = Math.ceil(r * 2 / dx) + 1, rj = Math.ceil(r * 2 / dz) + 1;
        for (let j = Math.floor(cj) - rj; j <= Math.ceil(cj) + rj; j++) for (let i = Math.floor(ci) - ri; i <= Math.ceil(ci) + ri; i++) {
          if (i < 1 || j < 1 || i >= cols - 1 || j >= rows - 1) continue;
          const d2 = ((i - ci) * dx) ** 2 + ((j - cj) * dz) ** 2;
          h[j * cols + i] -= s * Math.exp(-d2 / (r * r));
        }
        active = true;
      },
      update(dt) {
        if (!active) return;
        acc += Math.min(dt, 0.05); let n = 0, peak = 1;
        while (acc > DT && n < 4) { acc -= DT; peak = step(); n++; }
        if (n) write();
        if (peak < 0.0004) { v.fill(0); h.fill(0); write(); active = false; }
      },
    };
  };
})();
