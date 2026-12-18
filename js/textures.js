/* Procedural textures, drawn once into canvases at load.
   Board-formed concrete (plank marks, tie holes, rain stains), a polished
   floor, light-shaft gradients and a scrolling "data" strip. */
(function () {
  function rng(seed) {
    return function () {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // Tileable value noise with separate x / y cell counts.
  function noise(size, cx, cy, r) {
    const g = new Float32Array(cx * cy);
    for (let i = 0; i < g.length; i++) g[i] = r();
    const out = new Float32Array(size * size);
    for (let y = 0; y < size; y++) {
      const fy = (y / size) * cy, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
      const y0 = iy % cy, y1 = (iy + 1) % cy;
      for (let x = 0; x < size; x++) {
        const fx = (x / size) * cx, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
        const x0 = ix % cx, x1 = (ix + 1) % cx;
        const a = g[y0 * cx + x0], b = g[y0 * cx + x1], c = g[y1 * cx + x0], d = g[y1 * cx + x1];
        out[y * size + x] = (a + (b - a) * sx) + ((c + (d - c) * sx) - (a + (b - a) * sx)) * sy;
      }
    }
    return out;
  }

  function fbm(size, r, base, oct) {
    const out = new Float32Array(size * size);
    let amp = 0.5, c = base, tot = 0;
    for (let o = 0; o < oct; o++) {
      const n = noise(size, c, c, r);
      for (let i = 0; i < out.length; i++) out[i] += n[i] * amp;
      tot += amp; amp *= 0.5; c *= 2;
    }
    for (let i = 0; i < out.length; i++) out[i] /= tot;
    return out;
  }

  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h || w;
    return c;
  }

  // Height field -> tangent-space normal map
  function normalFrom(h, size, strength) {
    const c = canvas(size), ctx = c.getContext("2d"), img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const l = h[y * size + ((x - 1 + size) % size)], rr = h[y * size + ((x + 1) % size)];
      const u = h[((y - 1 + size) % size) * size + x], d = h[((y + 1) % size) * size + x];
      let nx = (l - rr) * strength, ny = (u - d) * strength, nz = 1;
      const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
      const i = (y * size + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255; img.data[i + 1] = (ny * 0.5 + 0.5) * 255;
      img.data[i + 2] = (nz * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  function concrete(size, seed, opts) {
    opts = opts || {};
    const r = rng(seed);
    const base = fbm(size, r, 4, 6);
    const grain = noise(size, 6, 96, r);          // stretched: wood-grain from the formwork
    const fine = noise(size, 128, 128, r);
    const h = new Float32Array(size * size);
    const boards = opts.boards || 0, bh = boards ? size / boards : 0;
    const tones = []; for (let i = 0; i < 16; i++) tones.push((r() - 0.5) * 0.07);
    for (let y = 0; y < size; y++) {
      const bi = bh ? Math.floor(y / bh) : 0, by = bh ? (y % bh) : 99;
      const seam = bh && (by < 2 || by > bh - 2) ? -0.12 : 0;
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        h[i] = base[i] * 0.6 + grain[i] * (boards ? 0.14 : 0.06) + fine[i] * 0.15 + tones[bi % 16] + seam;
      }
    }
    // tie holes on the board seams
    if (opts.ties) {
      for (let ty = 0; ty < boards; ty += 2) for (let tx = 0; tx < 3; tx++) {
        const cx = (tx + 0.5) * size / 3, cy = ty * bh + bh;
        for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) {
          const d = Math.hypot(x, y), px = Math.round(cx + x), py = Math.round(cy + y);
          if (px < 0 || py < 0 || px >= size || py >= size) continue;
          if (d < 4.5) h[py * size + px] -= 0.45; else if (d < 6.5) h[py * size + px] += 0.04;
        }
      }
    }
    // pores
    for (let k = 0; k < size * 3; k++) {
      const x = Math.floor(r() * size), y = Math.floor(r() * size);
      h[y * size + x] -= 0.25 * r();
    }
    // albedo
    const c = canvas(size), ctx = c.getContext("2d"), img = ctx.createImageData(size, size);
    const lo = opts.dark ? 0.16 : 0.3, hi = opts.dark ? 0.42 : 0.68;
    for (let i = 0; i < h.length; i++) {
      const v = Math.max(0, Math.min(1, lo + (hi - lo) * h[i] * 1.2));
      img.data[i * 4] = v * 248; img.data[i * 4 + 1] = v * 252; img.data[i * 4 + 2] = v * 255; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // rain-run stains
    if (opts.stains) {
      for (let k = 0; k < 26; k++) {
        const x = r() * size, w = 2 + r() * 10, len = size * (0.2 + r() * 0.8);
        const g = ctx.createLinearGradient(0, 0, 0, len);
        g.addColorStop(0, "rgba(8,10,14,0.22)"); g.addColorStop(1, "rgba(8,10,14,0)");
        ctx.fillStyle = g; ctx.fillRect(x, 0, w, len);
      }
    }
    // floor slab joints at the tile edges
    if (opts.joints) {
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, 0, size, 2); ctx.fillRect(0, 0, 2, size);
      for (let i = 0; i < size; i++) { h[i] -= 0.4; h[i * size] -= 0.4; }
    }
    return { albedo: c, normal: normalFrom(h, size, opts.bump || 6) };
  }

  // White -> black along one axis, soft at the other axis' edges.
  function shaft(horizontal) {
    const c = canvas(256, 256), ctx = c.getContext("2d"), img = ctx.createImageData(256, 256);
    for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
      const along = horizontal ? x / 255 : y / 255;
      const across = horizontal ? y / 255 : x / 255;
      const fade = Math.pow(1 - along, 1.6);
      const edge = horizontal ? Math.sin(Math.PI * across) : 1;
      const v = fade * Math.pow(edge, 0.7) * 255;
      const i = (y * 256 + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // Streams of dashes: the "data" running up the towers.
  function dataStrip(seed) {
    const r = rng(seed), c = canvas(32, 1024), ctx = c.getContext("2d");
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, 32, 1024);
    for (let col = 0; col < 4; col++) {
      let y = 0;
      while (y < 1024) {
        const len = 2 + r() * 26, gap = 3 + r() * 40, a = 0.25 + r() * 0.75;
        ctx.fillStyle = `rgba(${200 + r() * 55 | 0},${220 + r() * 35 | 0},255,${a})`;
        ctx.fillRect(col * 8 + 2, y, 4, len);
        y += len + gap;
      }
    }
    return c;
  }

  function dot() {
    const c = canvas(64), ctx = c.getContext("2d");
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)"); g.addColorStop(0.4, "rgba(255,255,255,0.35)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
    return c;
  }


  // ------------------------------------------------------------------
  // The authored-looking textures. Each is built as a height/tone field,
  // then snapped onto a short colour ramp with an ordered dither, the way
  // PS1 textures were painted in a handful of colours. Details (seams,
  // tie holes, streaks) are placed on whole pixels so they stay crisp.
  // ------------------------------------------------------------------
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function ramp(h, size, cols) {
    const c = canvas(size), ctx = c.getContext("2d"), img = ctx.createImageData(size, size), n = cols.length - 1;
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, v = Math.max(0, Math.min(0.9999, h[i])) * n, k = Math.floor(v);
      const col = cols[Math.min(n, k + (v - k > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0))];
      img.data[i * 4] = col[0]; img.data[i * 4 + 1] = col[1]; img.data[i * 4 + 2] = col[2]; img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  const RAMPS = {
    // poured concrete: warm greys, the darks leaning brown
    concrete: [[30, 27, 28], [47, 43, 43], [66, 61, 60], [86, 81, 78], [106, 101, 96], [127, 122, 114], [148, 143, 133], [168, 163, 152]],
    // wet paving: colder and darker
    paving: [[17, 17, 21], [29, 29, 34], [43, 43, 48], [59, 58, 62], [77, 75, 77], [96, 93, 92], [116, 112, 108]],
    // bone-pale dressed stone
    stone: [[52, 47, 44], [78, 72, 66], [104, 97, 88], [130, 122, 110], [154, 146, 131], [176, 168, 151], [194, 187, 170]],
  };

  // Poured concrete wall, 4 m to the tile: pour lines a metre apart, panel joints,
  // tie holes, rain runs from the seams, the odd rust weep and pale lime bloom.
  function wall(seed, o) {
    o = o || {};
    const size = 128, r = rng(seed), h = new Float32Array(size * size);
    const base = fbm(size, r, 3, 5), blot = noise(size, 5, 3, r), fine = noise(size, 64, 64, r);
    const bands = o.bands || 4, tone = []; for (let i = 0; i < bands; i++) tone.push((r() - 0.5) * 0.09);
    // The 128 px tile has three pours on the exterior. Snap every mark
    // to the same integer grid, including the final wrap to row zero.
    const joint = b => Math.round(b * size / bands);
    const tie = b => Math.round((b + .5) * size / bands);
    for (let y = 0, band = 0; y < size; y++) {
      if (y === joint(band + 1)) band++;
      const by = y - joint(band);
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        let v = 0.5 + (base[i] - 0.5) * 0.75 + (blot[i] - 0.5) * 0.22 + (fine[i] - 0.5) * 0.1 + tone[band];
        if (by === 0) v -= 0.2; else if (by === 1) v += 0.06;                       // pour line, and its lit lip
        if (!o.plain && (x === 0 || x === size / 2)) v -= 0.14;                      // panel joints
        h[i] = v;
      }
    }
    const at = (x, y) => ((y + size * 4) % size) * size + ((x + size * 4) % size);
    if (!o.plain) for (let b = 0; b < bands; b++) for (let k = 0; k < 4; k++) {    // tie holes
      const x = 16 + k * 32, y = tie(b);
      h[at(x, y)] -= 0.5; h[at(x + 1, y)] -= 0.5; h[at(x, y + 1)] -= 0.42; h[at(x + 1, y + 1)] -= 0.42; h[at(x, y + 2)] += 0.08; h[at(x + 1, y + 2)] += 0.08;
    }
    for (let k = 0; k < (o.streaks == null ? 16 : o.streaks); k++) {               // rain runs, starting at a seam
      const x = Math.floor(r() * size), y0 = joint(Math.floor(r() * bands)) + 1, len = 8 + r() * 46, w = 1 + Math.floor(r() * 3), dark = r() < 0.8;
      for (let d = 0; d < len; d++) for (let q = 0; q < w; q++) h[at(x + q, y0 + d)] += (dark ? -0.15 : 0.1) * (1 - d / len);
    }
    for (let k = 0; k < size * 2; k++) h[Math.floor(r() * h.length)] -= 0.18 * r();   // pores
    const c = ramp(h, size, RAMPS[o.ramp || "concrete"]), g = c.getContext("2d");
    if (!o.plain) for (let k = 0; k < 4; k++) {                                    // rust weeping from a few ties
      const x = 16 + Math.floor(r() * 4) * 32, y = tie(Math.floor(r() * bands)) + 2, len = 6 + Math.floor(r() * 16);
      for (let d = 0; d < len; d++) { g.fillStyle = `rgba(112,54,26,${0.6 * (1 - d / len)})`; g.fillRect(x + (d > len / 2 && r() < 0.3 ? 1 : 0), (y + d) % size, 1, 1); }
    }
    if (o.shuttering) {
      // Timber impressions run between the vertical pour joints. Lime
      // collects below isolated ties rather than across the entire face.
      for (let x=0;x<size;x+=64) for(let y=0;y<size;y+=8) {
        g.fillStyle="rgba(27,23,19,.27)"; g.fillRect(x,y,64,1);
        g.fillStyle="rgba(224,219,201,.13)"; g.fillRect(x,y+1,64,1);
        for(let j=0;j<4;j++) {
          g.fillStyle=r()<.5?"rgba(58,48,37,.15)":"rgba(212,205,181,.09)";
          g.fillRect(x+(r()*32|0),y+2+(r()*6|0),5+(r()*26|0),1);
        }
      }
      for (let j=0;j<5;j++) {
        const x=16+32*(r()*4|0), y=tie(r()*bands|0);
        for(let k=0;k<6;k++) {
          g.fillStyle="rgba(204,198,177,.17)";
          g.fillRect(x-2+k,y+3,1,2+(r()*22|0));
        }
        g.fillStyle="#262425"; g.fillRect(x,y,2,2);
      }
    }
    return c;
  }

  // Eight 32-pixel strips. Foot traffic polishes the lip and exposes pale
  // aggregate. Dirt accumulates against the cheek walls and at the riser.
  function treads() {
    const c = canvas(256,256), g = c.getContext("2d"), r = rng(148);
    const image = g.createImageData(256,256), pixels = image.data;
    const mottling = fbm(256,r,6,4), grit = noise(256,90,110,r);
    for (let y=0;y<256;y++) for (let x=0;x<256;x++) {
      const i=y*256+x, v=y%32, edge=Math.min(x,255-x);
      const wear = Math.max(0,1-Math.abs(x-128)/112);
      const chip = grit[i]>.69 && r()<.55;
      let k=105+(mottling[i]-.5)*60+(grit[i]-.5)*30+(r()-.5)*16;
      if (v<20) {
        k += wear*16 - Math.max(0,6-v)*7;
        if (v>=17) k += chip ? -28 : 18+wear*32;
      } else {
        k *= v<23 ? .48 : .81;
        if (v>28) k -= 16;
      }
      k *= .54+.46*Math.min(1,edge/24);
      if (chip) k += r()<.55 ? -32 : 26;
      pixels.set([k*1.03,k,k*.96,255],4*i);
    }
    g.putImageData(image,0,0);
    for (let j=0;j<85;j++) {
      const x=44+r()*156,y=32*(r()*8|0)+6+r()*11;
      g.fillStyle="rgba(43,39,33,.28)";
      g.fillRect(x,y,2+r()*7,1);
    }
    return c;
  }

  // Wet plaza paving, 4 m to the tile: four 2 m slabs, dark joints, cracks, standing water.
  // Returns the colour and a gloss map (bright where water lies).
  function paving(seed) {
    const size = 128, r = rng(seed), h = new Float32Array(size * size), wet = new Float32Array(size * size);
    const base = fbm(size, r, 3, 5), pool = fbm(size, r, 2, 3), fine = noise(size, 64, 64, r), tone = [0, 1, 2, 3].map(() => (r() - 0.5) * 0.12);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const i = y * size + x, sx = x % 64, sy = y % 64;
      const w = Math.max(0, Math.min(1, (0.52 - pool[i]) * 9));                     // puddles in the low places
      let v = 0.56 + (base[i] - 0.5) * 0.6 + (fine[i] - 0.5) * 0.12 + tone[(x >> 6) + (y >> 6) * 2];
      if (sx === 0 || sy === 0) v -= 0.32; else if (sx === 1 || sy === 1) v += 0.05;
      v -= w * 0.2;
      h[i] = v; wet[i] = (sx === 0 || sy === 0) ? 0.9 : 0.16 + w * 0.84;
    }
    for (let k = 0; k < 3; k++) {                                                    // cracks wander across a slab
      let x = r() * size, y = r() * size, a = r() * 6.28;
      for (let d = 0; d < 40 + r() * 50; d++) { const i = ((Math.floor(y) + size) % size) * size + ((Math.floor(x) + size) % size); h[i] -= 0.3; a += (r() - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a); }
    }
    const gloss = canvas(size), gg = gloss.getContext("2d"), im = gg.createImageData(size, size);
    for (let i = 0; i < wet.length; i++) { const v = wet[i] * 255; im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
    gg.putImageData(im, 0, 0);
    return { albedo: ramp(h, size, RAMPS.paving), gloss };
  }

  // Soft round falloff in the alpha channel: light halos (white) and contact shadows (black).
  function halo(dark, power) {
    const c = canvas(64), ctx = c.getContext("2d"), im = ctx.createImageData(64, 64), v = dark ? 0 : 255;
    for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
      const d = Math.min(1, Math.hypot(x - 31.5, y - 31.5) / 31.5), i = (y * 64 + x) * 4;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = Math.pow(1 - d, power || 2) * 255;
    }
    ctx.putImageData(im, 0, 0);
    return c;
  }


  // ------------------------------------------------------------------
  // FINE: any wall drawing at twice the resolution, with what a second look at concrete shows: the grain the
  // formwork boards left, pores and bug holes in clusters, hairline cracks, honeycombing where the pour was poor,
  // and big soft blotches of damp so no two metres are the same grey.
  // ------------------------------------------------------------------
  function fine(c, seed) {
    const n = c.width * 2, o = canvas(n), g = o.getContext("2d"), r = rng(seed + 500);
    g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, n, n);
    const im = g.getImageData(0, 0, n, n), d = im.data, blot = fbm(n, r, 2, 4), grain = noise(n, 5, 110, r), mott = noise(n, 9, 7, r), honey = fbm(n, r, 6, 3);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const i = y * n + x, q = i * 4, bay = (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 - 0.5;
      let k = 1 + (blot[i] - 0.5) * 0.34 + (grain[i] - 0.5) * 0.12 + bay * 0.03;                 // damp blotches, board grain
      const hc = honey[i] > 0.66 ? (honey[i] - 0.66) * 3 : 0;                                    // honeycombing: rough dark pitting in patches
      if (hc > 0 && r() < 0.5) k -= hc * (0.25 + r() * 0.5);
      const warm = (mott[i] - 0.5) * 0.06;                                                       // some of it a little browner, some bluer
      d[q] = Math.max(0, Math.min(255, d[q] * (k + warm))); d[q + 1] = Math.max(0, Math.min(255, d[q + 1] * k)); d[q + 2] = Math.max(0, Math.min(255, d[q + 2] * (k - warm)));
    }
    g.putImageData(im, 0, 0);
    for (let k = 0; k < n * n * 0.16; k++) { g.fillStyle = r() < 0.62 ? `rgba(0,0,0,${0.05 + r() * 0.16})` : `rgba(255,255,255,${0.03 + r() * 0.08})`; g.fillRect(r() * n | 0, r() * n | 0, 1, 1); }
    for (let k = 0; k < 26; k++) { const cx = r() * n, cy = r() * n; for (let j = 0; j < 5 + r() * 12; j++) { g.fillStyle = `rgba(0,0,0,${0.25 + r() * 0.3})`; g.fillRect((((cx + (r() - 0.5) * 14) | 0) + n) % n, (((cy + (r() - 0.5) * 9) | 0) + n) % n, 1 + (r() < 0.25 ? 1 : 0), 1); } }   // bug holes
    for (let k = 0; k < 9; k++) { let x = r() * n, y = r() * n, a = r() * 6.3; g.fillStyle = "rgba(0,0,0,0.32)"; for (let dd = 0, len = 20 + r() * 90; dd < len; dd++) { a += (r() - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a) * 0.6 + 0.4; g.fillRect(((x | 0) + n) % n, ((y | 0) + n) % n, 1, 1); } }
    return o;
  }

  // ------------------------------------------------------------------
  // GRIME: one sheet of stains to lay over the concrete like stickers (world.js K.decal / the automatic pass).
  // They are drawn as darkness and multiplied onto whatever is behind, so they take the wall's own light.
  // 512 x 512: three rows of four 128 px cells, then eight 128 x 64 cells of stencilled marks.
  //   0-3 leaks running down from a top edge   4-5 rust weeping from a tie   6-7 cracks   8-9 damp
  //   10 soot gathered at an edge (dark at the left)   11 dirt at the foot of a wall (dark at the bottom)
  // ------------------------------------------------------------------
  const GRIME_MARKS = ["-10 M", "-20 M", "-30 M", "-40 M", "-50 M", "B", "NO EXIT", "04"];
  function grime() {
    const S = 512, C = 128, c = canvas(S), g = c.getContext("2d"), im = g.createImageData(S, S), D = im.data, r = rng(909);
    for (let i = 0; i < D.length; i += 4) { D[i] = D[i + 1] = D[i + 2] = 255; D[i + 3] = 255; }
    const put = (cell, f, tint, w, h, ox, oy) => {       // f(x, y) -> darkness 0..1 inside one cell; snapped to a few levels with a dither
      w = w || C; h = h || C; ox = ox == null ? (cell % 4) * C : ox; oy = oy == null ? (cell >> 2) * C : oy;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        let v = Math.max(0, Math.min(1, f(x, y))) * 6; const k = Math.floor(v); v = (k + (v - k > (B4[(y & 3) * 4 + (x & 3)] + 0.5) / 16 ? 1 : 0)) / 6;
        const q = ((oy + y) * S + ox + x) * 4, t = tint || [0.1, 0.1, 0.13];
        D[q] = 255 * (1 - v * (1 - t[0])); D[q + 1] = 255 * (1 - v * (1 - t[1])); D[q + 2] = 255 * (1 - v * (1 - t[2]));
      }
    };
    const side = (x) => Math.min(1, x / 5, (C - 1 - x) / 5), ends = (y) => Math.min(1, y / 5, (C - 1 - y) / 5);
    for (let cell = 0; cell < 4; cell++) {               // leaks
      const nz = noise(C, 24, 3, r), runs = [...Array(3 + cell)].map(() => ({ x: 14 + r() * 100, w: 2 + r() * (cell === 3 ? 16 : 8), len: 30 + r() * 96, s: 0.28 + r() * 0.5 }));
      put(cell, (x, y) => { let v = Math.max(0, 1 - y / 26) * 0.3 * (0.4 + nz[x]); runs.forEach((q) => { const dx = Math.abs(x - q.x - Math.sin(y * 0.08 + q.x) * 1.5) / q.w; if (dx < 1 && y < q.len) v = Math.max(v, q.s * Math.pow(1 - y / q.len, 0.7) * (1 - dx * dx) * (0.65 + 0.35 * nz[(y * C + x) % (C * C)])); }); return v * side(x) * Math.min(1, (C - 1 - y) / 5); });
    }
    for (let cell = 4; cell < 6; cell++) {               // rust
      const cx = 50 + r() * 28, len = 60 + r() * 55, nz = noise(C, 30, 6, r);
      put(cell, (x, y) => { const dx = Math.abs(x - cx - Math.sin(y * 0.11) * 2), top = Math.hypot(x - cx, y - 8); let v = top < 5 ? 0.95 : top < 9 ? 0.5 : 0; if (y > 8 && y < 8 + len) v = Math.max(v, Math.max(0, 1 - dx / (3 + (y - 8) * 0.06)) * Math.pow(1 - (y - 8) / len, 0.6) * (0.5 + 0.5 * nz[y * C + x])); return v * 0.9; }, [0.42, 0.2, 0.1]);
    }
    for (let cell = 6; cell < 8; cell++) {               // cracks
      const f = new Float32Array(C * C);
      const walk = (x, y, a, len, s) => { for (let d = 0; d < len; d++) { a += (r() - 0.5) * 0.7; x += Math.cos(a); y += Math.sin(a); if (x < 6 || y < 6 || x > C - 7 || y > C - 7) return; const i = (y | 0) * C + (x | 0); f[i] = Math.max(f[i], s); [1, -1, C, -C].forEach((o) => (f[i + o] = Math.max(f[i + o], s * 0.28))); if (r() < 0.035 && s > 0.5) walk(x, y, a + (r() < 0.5 ? 1 : -1) * (0.6 + r() * 0.6), len * 0.45, s * 0.7); } };
      walk(20 + r() * 20, 10 + r() * 20, 0.6 + r() * 0.8, 150, 0.95); if (cell === 7) walk(100, 14, 2.2, 120, 0.8);
      put(cell, (x, y) => f[y * C + x]);
    }
    for (let cell = 8; cell < 10; cell++) {              // damp
      const fb = fbm(C, r, 3, 4);
      put(cell, (x, y) => { const rad = Math.hypot(x - 64, (y - 64) * (cell === 8 ? 1 : 1.5)) / 62, k = fb[y * C + x] * 1.5 - rad; return k > 0.2 ? Math.min(0.5, (k - 0.2) * 1.6) + (k < 0.27 ? 0.18 : 0) : 0; });   // a darker rim where it dried
    }
    { const fb = fbm(C, r, 4, 4); put(10, (x, y) => Math.pow(1 - x / (C - 1), 2.4) * (0.35 + 0.65 * fb[y * C + x]) * 0.75); }
    { const nz = noise(C, 16, 4, r), fb = fbm(C, r, 4, 3); put(11, (x, y) => { const k = y / (C - 1); return (Math.pow(k, 2.6) * 0.8 + (k > 0.55 && fb[y * C + x] > 0.6 ? 0.18 : 0)) * (0.5 + 0.5 * nz[x]); }); }
    g.putImageData(im, 0, 0);
    // stencilled marks: paint through a plate, worn
    GRIME_MARKS.forEach((txt, i) => {
      const x0 = (i % 4) * C, y0 = 384 + (i >> 2) * 64, t = canvas(C, 64), tg = t.getContext("2d");
      tg.fillStyle = "#fff"; tg.fillRect(0, 0, C, 64); tg.fillStyle = "#000"; tg.textAlign = "center"; tg.textBaseline = "middle";
      tg.font = `bold ${txt.length > 5 ? 26 : txt.length < 3 ? 50 : 36}px "IBM Plex Mono", monospace`; tg.fillText(txt, C / 2, 34);
      const td = tg.getImageData(0, 0, C, 64).data, o = g.getImageData(x0, y0, C, 64);
      for (let p = 0; p < C * 64; p++) { const ink = 1 - td[p * 4] / 255, x = p % C, y = (p / C) | 0, gap = (x % 23 === 11 || y === 33) ? 0 : 1, v = ink > 0.5 && r() > 0.22 ? 0.62 * gap : 0; o.data[p * 4] = 255 * (1 - v * 0.9); o.data[p * 4 + 1] = 255 * (1 - v * 0.9); o.data[p * 4 + 2] = 255 * (1 - v * 0.86); }
      g.putImageData(o, x0, y0);
    });
    return c;
  }

  window.TEX = { rng, concrete, shaft, dataStrip, dot, canvas, noise, fbm, ramp, RAMPS, wall, treads, paving, halo, fine, grime, GRIME_MARKS };
})();
