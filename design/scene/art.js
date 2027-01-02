// Smoke, clouds, moon, firs, foothills and ground for the home page scene.
// Everything is shaded from a height map, then flattened into a few cartoon tones. Used by render.mjs.
(() => {
  const P = new Uint8Array(512); { let s = 97; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
  const mix = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10), g = (h, x, y) => ((h & 1 ? -x : x) + (h & 2 ? -y : y)) * (h & 4 ? 1 : .7);
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, A = P[X & 255] + (Y & 255), B = P[(X + 1) & 255] + (Y & 255), a = fade(u), b = fade(v); return mix(mix(g(P[A], u, v), g(P[B], u - 1, v), a), mix(g(P[A + 1], u, v - 1), g(P[B + 1], u - 1, v - 1), a), b); };
  const fbm = (x, y, o = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); f *= 2.03; a *= .5; } return s; };
  const rng = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16));
  const tone = (arr, v) => arr[clamp(Math.floor((1 - clamp(v)) * arr.length), 0, arr.length - 1)];
  const cv = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
  const shrink = (c, k) => { const o = cv(c.width / k, c.height / k), q = o.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, o.width, o.height); return o; };
  const unit = v => { const n = Math.hypot(...v); return v.map(q => q / n); };
  const SUN = unit([.66, -.5, .56]);

  // A pile of spheres, lit and flattened. balls: [x, y, z, r]
  const billow = (w, h, balls, pal, L, { ao = .5, soft = 0 } = {}) => {
    const c = cv(w, h), ctx = c.getContext("2d"), im = ctx.createImageData(w, h), D = im.data, T = pal.map(hex), zr = Math.max(...balls.map(b => b[2] + b[3])), z0 = Math.min(...balls.map(b => b[2]));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const wx = x + fbm(x / 30, y / 30, 3) * 14, wy = y + fbm(x / 30 + 50, y / 30, 3) * 14; let best = -1e9, n = null;
      for (const b of balls) { const dx = wx - b[0], dy = wy - b[1], q = b[3] * b[3] - dx * dx - dy * dy; if (q <= 0) continue; const z = b[2] + Math.sqrt(q); if (z > best) { best = z; n = [dx / b[3], dy / b[3], Math.sqrt(q) / b[3]]; } }
      if (!n) continue;
      const k = fbm(x / 11, y / 11, 2) * .16, lit = (n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) * .5 + .5, depth = (best - z0) / (zr - z0), v = lit * .82 + (depth - .5) * ao * .5 - (y / h - .5) * ao * .34 + .06 + k;
      const col = tone(T, v), o = (y * w + x) * 4; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255 * (soft ? 1 - smooth(h * (1 - soft), h * .98, y + fbm(x / 60, 3, 3) * 40) : 1);
    }
    ctx.putImageData(im, 0, 0); return c;
  };
  const SMOKE = {
    high: ["#ffffff", "#f2f5ff", "#d5def4", "#aebbdf", "#8493c0"], low: ["#fff6ea", "#ffe3cd", "#f8c0a6", "#cf949d", "#94799f"], hot: ["#fffdf0", "#fff0ae", "#ffc955", "#ff9434", "#ee5f22"],
  };
  const puffs = () => {
    const S = 384, N = 6, rows = ["high", "low", "hot"], c = cv(S * N, S * 3), ctx = c.getContext("2d");
    rows.forEach((row, j) => { for (let i = 0; i < N; i++) {
      const r = rng(11 + i * 131), balls = [[S / 2, S / 2, 0, S * .3]];
      for (let k = 0; k < 11; k++) { const a = k / 11 * 6.283 + r() * .4, q = S * (.12 + r() * .07), d = S * (.43 - .035) - q; balls.push([S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, r() * S * .1, q]); }
      for (let k = 0; k < 10; k++) { const a = r() * 6.283, d = r() * S * .22, q = S * (.08 + r() * .08); balls.push([S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, S * .21, q]); }
      ctx.drawImage(billow(S, S, balls, SMOKE[row], row === "hot" ? unit([0, -.5, .8]) : SUN), i * S, j * S);
    } });
    return shrink(c, 2);
  };
  const cloud = i => {
    const w = 1500, h = 440, r = rng(501 + i * 77), balls = [];
    const peaks = [[.3, .15, .8], [.52, .17, 1], [.76, .12, .62]].map(([a, b, c]) => [a + (r() - .5) * .16, b, c * (.75 + r() * .25)]);
    for (let k = 0; k < 130; k++) { const u = r(), x = 90 + u * (w - 180), ends = Math.pow(Math.sin(u * Math.PI), .55), hump = ends * Math.max(.14, ...peaks.map(([a, b, c]) => c * Math.exp(-(((u - a) / b) ** 2)))), q = (20 + hump * 84) * (.55 + r() * .55); balls.push([x, h * .8 - q * .35 - hump * Math.pow(r(), .8) * h * .46, r() * 46, q]); }
    const pal = ["#fff0e2", "#fbd3c0", "#e5a9a8", "#b98aa2", "#8a78a3"];
    return shrink(billow(w, h, balls, pal, SUN, { soft: .42, ao: .7 }), 2);
  };
  const moon = () => {
    const S = 960, c = cv(S, S), ctx = c.getContext("2d"), im = ctx.createImageData(S, S), D = im.data, r = rng(7), H = new Float32Array(S * S), R = S * .48, cr = [];
    for (let i = 0; i < 90; i++) { const q = 8 + Math.pow(r(), 4) * 74, a = r() * 6.283, d = Math.sqrt(r()) * R * .93; cr.push([S / 2 + Math.cos(a) * d, S / 2 + Math.sin(a) * d, q]); }
    for (const [cx, cy, q] of cr) for (let y = Math.max(0, cy - q * 1.5 | 0); y < Math.min(S, cy + q * 1.5); y++) for (let x = Math.max(0, cx - q * 1.5 | 0); x < Math.min(S, cx + q * 1.5); x++) { const d = Math.hypot(x - cx, y - cy) / q * (1 + fbm(x / 40, y / 40, 2) * .2); H[y * S + x] += d < 1 ? (d * d - 1) * q * .32 + q * .1 : Math.exp(-(d - 1) * 6) * q * .1; }
    const T = ["#fff9ec", "#efe6da", "#d9d0cb", "#b9b2b8", "#8d8a9b", "#5f6079", "#3a3f5b"].map(hex), L = unit([.5, -.34, .72]);
    for (let y = 1; y < S - 1; y++) for (let x = 1; x < S - 1; x++) { const dx = (x - S / 2) / R, dy = (y - S / 2) / R, q = 1 - dx * dx - dy * dy; if (q <= 0) continue; const nz = Math.sqrt(q), o = y * S + x, gx = (H[o + 1] - H[o - 1]) * .5, gy = (H[o + S] - H[o - S]) * .5, n = unit([dx - gx * .9, dy - gy * .9, nz]), lit = n[0] * L[0] + n[1] * L[1] + n[2] * L[2], mare = smooth(.06, .2, fbm(x / 260 + 4, y / 260 + 1, 4)) * .24, col = tone(T, lit * .92 + .12 - mare + fbm(x / 20, y / 20, 2) * .07); D.set([...col, 255], o * 4); }
    ctx.putImageData(im, 0, 0); return shrink(c, 2);
  };
  const fir = (ctx, x, base, h, pal, r, dir) => {
    const n = Math.round(11 + h / 26), w = h * .2; ctx.fillStyle = pal[4]; ctx.fillRect(x - h * .012, base - h * .2, h * .024, h * .22);
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), y = base - h * (.1 + .84 * t), half = s => (w * Math.pow(1 - t, .82) + h * .012) * (.74 + r() * .44) * (s ? 1 : 1), dr = h * .055 * (1 - t) + 2.5, ap = y - h * .085 - h * .02 * t, L = half(0), R = half(1);
      const side = (s, W, drop, k0) => { const q = [], K = 5; for (let k = 0; k <= K; k++) { const u = 1 - k / K; q.push([x + s * W * (u + .04), y + drop * (.35 + .65 * u) + (k % 2 ? -1 : 1) * drop * .34 * (.6 + r() * .8) * k0]); } return q; };
      const poly = (pts, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x, ap); pts.forEach(p => ctx.lineTo(...p)); ctx.closePath(); ctx.fill(); };
      poly([...side(1, R, dr, 1), ...side(-1, L, dr, 1).reverse()], t < .1 ? pal[0] : pal[i % 3 ? 1 : 0]);
      poly([...side(dir, (dir < 0 ? L : R) * .9, dr * .7, 1), [x - dir * w * .03, y]], pal[2]);
      if (r() > .2) poly([...side(dir, (dir < 0 ? L : R) * (.5 + r() * .3), dr * .2, .8), [x + dir * w * .04, y - h * .02]], pal[3]);
    }
    ctx.fillStyle = pal[2]; ctx.beginPath(); ctx.moveTo(x, base - h); ctx.lineTo(x + h * .012, base - h * .9); ctx.lineTo(x - h * .012, base - h * .9); ctx.fill();
  };
  const firs = () => {
    const W = 3200, H = 640, c = cv(W, H), ctx = c.getContext("2d"), r = rng(33), dir = 1;
    const back = ["#2c3d4b", "#344956", "#46605f", "#6f7c70", "#2a2f3a"], front = ["#12211f", "#182b27", "#264034", "#4a5f43", "#1d1714"];
    for (let x = 60; x < W - 50; x += 46 + r() * 34) fir(ctx, x, H - 16, 190 + r() * 190, back, r, dir);
    for (let x = 110; x < W - 90; x += 92 + r() * 120) fir(ctx, x, H - 2, 260 + Math.pow(r(), 1.4) * 350, front, r, dir);
    return shrink(c, 2);
  };
  const hills = () => {
    const W = 4800, H = 800, c = cv(W, H), ctx = c.getContext("2d"), r = rng(71);
    const cols = [["#8d7ba0", "#a98ca6"], ["#63658f", "#7d749a"], ["#3f4c6b", "#55597b"]];
    cols.forEach(([a, b], k) => {
      const y0 = 150 + k * 170, f = x => y0 + fbm(x / (1000 - k * 200) + k * 9, k * 7 + 2, 4) * (300 - k * 50), gr = ctx.createLinearGradient(0, y0 - 60, 0, y0 + 300); gr.addColorStop(0, a); gr.addColorStop(1, b); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(0, H); const s = 9 + k * 5; for (let x = 0; x < W; x += s) { const t = (12 + r() * 20) * (1 + k * .8), y = f(x); ctx.lineTo(x, y); ctx.lineTo(x + s * .32, y - t * .45); ctx.lineTo(x + s * .5, y - t); ctx.lineTo(x + s * .68, y - t * .45); } ctx.lineTo(W, H); ctx.fill();
    });
    return shrink(c, 2);
  };
  // Topsoil, clay, gravel, siltstone, then basalt columns. Surface sits 40px down; the layers start at 84, 330, 580 and 830.
  const ground = () => {
    const K = 1.5, W = 2400 * K, H = 1240 * K, c = cv(W, H), ctx = c.getContext("2d"), im = ctx.createImageData(W, H), D = im.data, r = rng(5), T = a => a.map(hex);
    const pal = [T(["#5b4030", "#493225", "#39271e", "#2b1d17"]), T(["#8d5439", "#7e4831", "#703e2a", "#623424", "#532a1e"]), T(["#dda263", "#d19352", "#c48545", "#b67639", "#a4672f"]), T(["#a3b0b2", "#94a2a5", "#859396", "#778589", "#68767b"])], bas = T(["#5d6a77", "#4d5966", "#404b57", "#343d48", "#29313a", "#1e242c"]);
    const top = [40, 84, 330, 580, 830], edge = (k, x) => top[k] + fbm(x / (k ? 300 : 420) + k * 13, k * 5 + 1, 4) * (k ? 44 : 22);
    const cols = []; { let x = -40, i = 0; while (x < 2440) { const w = 52 + r() * 42; cols.push([x, w, r() * 34, r()]); x += w; i++; } }
    const stones = []; for (let i = 0; i < 620; i++) { const k = r() < .42 ? 1 : 2, x = r() * 2400, mid = x > 520 && x < 1400, q = mid ? 2 + r() * 3.5 : 3 + Math.pow(r(), 2.4) * (k === 2 ? 30 : 24), y0 = top[k] + 34 + q, y1 = top[k + 1] - 34 - q; stones.push([x, y0 + r() * (y1 - y0), q, .62 + r() * .3, r() * 3.14, k]); }
    const cell = new Map(); stones.forEach(s => { const q = s[2] * 1.3; for (let a = (s[0] - q) / 40 | 0; a <= (s[0] + q) / 40; a++) for (let b = (s[1] - q) / 40 | 0; b <= (s[1] + q) / 40; b++) { const id = a * 1000 + b; if (!cell.has(id)) cell.set(id, []); cell.get(id).push(s); } });
    for (let px = 0; px < W; px++) { const x = px / K, E = top.map((_, k) => edge(k, x));
      for (let py = 0; py < H; py++) { const y = py / K; if (y < E[0]) continue; let k = 0; while (k < 4 && y >= E[k + 1]) k++;
        const d = y - E[k], n = fbm(x / 46, y / 46, 4), f = fbm(x / 7, y / 7, 2); let col;
        if (k < 4) { let v = .52 + n * .55 + f * .28;
          if (k === 1) v += fbm(x / 9, y / 130, 2) * .25; if (k === 2) v += Math.sin((y + x * .16 + n * 60) / 8) * .1 + Math.sin(y / 31 + n * 4) * .09; if (k === 3) v += noise(3, (y + n * 26 + x * .02) / 9) * .62;
          v += smooth(7, 2, d) * .3 - smooth(0, 26, E[k + 1] - y) * 0 - smooth(20, 0, E[k + 1] - y) * .28; col = tone(pal[k], v);
          const list = cell.get((x / 40 | 0) * 1000 + (y / 40 | 0)); if (list) for (const s of list) { if (s[5] !== k) continue; const ca = Math.cos(s[4]), sa = Math.sin(s[4]), dx = x - s[0], dy = y - s[1], u = (dx * ca + dy * sa) / s[2], w = (-dx * sa + dy * ca) / (s[2] * s[3]), q = u * u + w * w + fbm(x / 12 + s[0], y / 12, 2) * .5; if (q < 1) { const nz = Math.sqrt(1 - Math.max(0, q)), lx = (u * ca - w * sa * s[3]), ly = (u * sa + w * ca * s[3]); col = tone(k === 1 ? T(["#b98a6c", "#9a6c52", "#7c513d", "#5e3a2c", "#45291f"]) : T(["#f2cf9d", "#dcae74", "#bd8a52", "#966637", "#744b28"]), (-lx * .45 - ly * .6 + nz * .55) * .62 + .3 + f * .2); break; } else if (q < 1.35 && dy > 0) col = tone(pal[k], v - .22); } }
        else { const m = cols.find(q => x >= q[0] && x < q[0] + q[1]) || cols[0], u = (x - m[0]) / m[1], cap = m[2] + Math.abs(u - .45) * 16; if (d < cap) col = tone(bas, .1 + n * .2); else { const face = u < .24 ? .74 : u < .74 ? .52 : .2, crack = Math.abs(((y + m[3] * 190 + Math.sin(u * 3) * 7 + n * 16) % 118) - 4) < 1.6; let v = face + n * .24 + f * .2 + (m[3] - .5) * .12 + smooth(8, 0, d - cap) * .3; if (u < .03 || crack) v = .02; if (Math.abs(u - .24) < .02) v += .12; v -= smooth(880, 1230, y) * .16; col = tone(bas, v); } }
        D.set([...col, 255], (py * W + px) * 4); } }
    ctx.putImageData(im, 0, 0);
    ctx.lineCap = "round"; const root = (x, y, a, w, n) => { for (let i = 0; i < n && w > .5; i++) { const nx = x + Math.cos(a) * 9 * K, ny = y + Math.sin(a) * 9 * K; ctx.strokeStyle = "#2a1a14"; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(nx, ny); ctx.stroke(); x = nx; y = ny; a += (r() - .5) * .8; a = clamp(a, .5, 2.64); w *= .9; if (r() < .18) root(x, y, a + (r() < .5 ? -.7 : .7), w * .7, n - i - 2); } };
    for (let i = 0; i < 46; i++) { const x = r() * 2400; root(x * K, (edge(0, x) + 6) * K, 1.57 + (r() - .5), (2 + r() * 4) * K, 12); }
    for (let i = 0; i < 5200; i++) { const x = r() * 2400, y = edge(0, x) + 5, h = 5 + r() * 14, l = (r() - .5) * 9; ctx.fillStyle = ["#33452f", "#40563a", "#2a3a2a", "#5b6c43", "#1f2c22"][r() * 5 | 0]; ctx.beginPath(); ctx.moveTo((x - 1.6) * K, y * K); ctx.lineTo((x + l) * K, (y - h) * K); ctx.lineTo((x + 1.6) * K, y * K); ctx.fill(); }
    return c;
  };
  window.ART = { puffs, "cloud-1": () => cloud(0), "cloud-2": () => cloud(1), "cloud-3": () => cloud(2), moon, firs, hills, ground };
})();
