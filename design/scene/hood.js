// Mt. Hood from Portland. The outline, the shaded north face, the sunlit ridges and the
// snow patches are traced from one of Jared's photos, then given a craggy, flat-toned cartoon surface.
(() => {
  const P = new Uint8Array(512); { let s = 41; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const a = [...Array(256).keys()]; for (let i = 255; i > 0; i--) { const j = (r() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } for (let i = 0; i < 512; i++) P[i] = a[i & 255]; }
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10), mix = (a, b, t) => a + (b - a) * t, g = (h, x, y) => ((h & 1 ? -x : x) + (h & 2 ? -y : y)) * (h & 4 ? 1 : .7);
  const noise = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, A = P[X & 255] + (Y & 255), B = P[(X + 1) & 255] + (Y & 255), a = fade(u), b = fade(v); return mix(mix(g(P[A], u, v), g(P[B], u - 1, v), a), mix(g(P[A + 1], u, v - 1), g(P[B + 1], u - 1, v - 1), a), b); };
  const fbm = (x, y, o = 5) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise(x * f, y * f); f *= 2.03; a *= .5; } return s; };
  const ridged = (x, y, o = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { const n = 1 - Math.abs(noise(x * f, y * f)) * 1.8; s += a * n * n; f *= 2.1; a *= .5; } return s; };
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  // Photo coordinates: the mountain spans 0 to 1720, and the summit is at 935, 45.
  const outline = [[-500, 452], [-150, 400], [0, 375], [180, 345], [330, 300], [400, 266], [440, 257], [540, 262], [562, 267], [690, 213], [800, 139], [900, 74], [927, 48], [937, 44], [962, 53], [1010, 88], [1070, 94], [1100, 115], [1135, 150], [1230, 190], [1400, 250], [1560, 303], [1720, 348], [1900, 388], [2100, 424], [2400, 470]];
  const lit = [
    [[934, 46], [962, 50], [1012, 86], [1004, 100], [966, 96], [950, 84]],
    [[930, 78], [1000, 94], [985, 120], [975, 165], [1030, 185], [1005, 205], [1035, 250], [1000, 262], [1025, 300], [1015, 345], [985, 362], [935, 335], [903, 300], [905, 275], [935, 240], [960, 205], [948, 170], [935, 120]],
    [[1040, 120], [1072, 90], [1135, 146], [1230, 186], [1322, 218], [1335, 268], [1330, 300], [1280, 335], [1235, 382], [1190, 378], [1128, 362], [1095, 340], [1118, 310], [1108, 270], [1100, 215], [1112, 168], [1095, 168], [1062, 152]],
    [[1330, 218], [1400, 245], [1560, 298], [1720, 345], [1800, 372], [1720, 402], [1560, 394], [1420, 392], [1290, 387], [1266, 380], [1312, 332], [1348, 300], [1352, 262]],
    [[680, 262], [692, 295], [715, 305], [712, 330], [660, 362], [610, 390], [600, 375], [560, 392], [520, 390], [495, 375], [520, 350], [500, 335], [560, 318], [620, 310], [655, 285]],
    [[385, 318], [398, 330], [350, 352], [330, 366], [292, 361], [320, 340]], [[450, 316], [474, 330], [420, 352], [366, 376], [385, 352]],
    [[128, 398], [282, 404], [284, 418], [150, 420]], [[-40, 396], [60, 386], [40, 410], [-40, 430]],
  ];
  const top = X => { let i = 1; while (i < outline.length - 1 && outline[i][0] < X) i++; const [a, b] = [outline[i - 1], outline[i]]; return mix(a[1], b[1], clamp((X - a[0]) / (b[0] - a[0]))); };

  window.renderHood = (W, H, pal) => {
    const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), C = Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, Array.isArray(v) ? v.map(hex) : hex(v)])), tone = (arr, v) => arr[clamp(Math.floor((1 - clamp(v)) * arr.length), 0, arr.length - 1)];
    const ox = 100, mw = 2000, m = document.createElement("canvas"); m.width = mw; m.height = 560; const mc = m.getContext("2d"); mc.filter = "blur(5px)"; mc.fillStyle = "#fff"; for (const p of lit) { mc.beginPath(); p.forEach(([x, y]) => mc.lineTo(x + ox, y)); mc.fill(); }
    const M = mc.getImageData(0, 0, mw, 560).data, mask = (x, y) => { const X = clamp(Math.round(x + ox), 0, mw - 1), Y = clamp(Math.round(y), 0, 559); return M[(Y * mw + X) * 4 + 3] / 255; };
    const c = document.createElement("canvas"); c.width = W; c.height = H; const ctx = c.getContext("2d"), im = ctx.createImageData(W, H), D = im.data, kx = 2400 / W, y0 = H * .055, ky = kx / 1.28;
    for (let i = 0; i < W; i++) {
      const X = i * kx - 260, crag = fbm(X / 26, 4, 5) * 9 + fbm(X / 150, 9, 2) * 7, near = smooth(6, 60, Math.abs(X - 937)), tp = top(X) + crag * (.25 + near * .75);
      for (let j = Math.max(0, Math.floor(y0 + (tp - 45) / ky)); j < H; j++) {
        const Y = 45 + (j - y0) * ky, dx = X - 937, dy = Y + 150, a = Math.atan2(dx, dy), r = Math.hypot(dx, dy);
        const wx = fbm(X / 60, Y / 60, 5), wy = fbm(X / 60 + 40, Y / 60, 5), gl = (q => ridged(q * 11 + wx * .55, r / 150 + wy * .5, 4)), rel = (gl(a + .011) - gl(a - .011)) * 4.2, rid = gl(a);
        const on = mask(X + wx * 26, Y + wy * 22) + rel * .2 + wx * .24, sun = on > .5, fine = fbm(X / 9, Y / 9, 3);
        const low = smooth(215, 385, Y), rock = rid > .8 - low * .17 - fine * .12 && Y > 84 && fine * .9 + wx * .5 > -.04 - low * .05;
        const tree = Y > 388 + wx * 44 + fine * 16 + (Math.abs(dx) < 500 ? 10 : -8);
        let col = tree ? tone(C.wood, .5 + wx * .9 + fine * .5 + rel * .3) : rock ? tone(sun ? C.rock : C.cold, .55 + rel * .5 + fine * .5) : sun ? tone(C.sun, .72 + rel * .55 + fine * .22 - (1 - clamp((on - .5) * 3)) * .22) : tone(C.shade, .6 + rel * .34 + wx * .5 + fine * .14 - low * .1);
        const hz = smooth(300, 470, Y) * .8; col = col.map((v, k) => v + (C.haze[k] - v) * hz);
        const o = (j * W + i) * 4; D[o] = col[0]; D[o + 1] = col[1]; D[o + 2] = col[2]; D[o + 3] = 255 * (1 - smooth(H * .8, H * .99, j));
      }
    }
    ctx.putImageData(im, 0, 0);
    const o = document.createElement("canvas"); o.width = W / 2; o.height = H / 2; const q = o.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(c, 0, 0, W / 2, H / 2); return o;
  };
  window.HOOD = { sun: ["#fffaf0", "#fff0df", "#ffdfc6", "#fcc7a8"], shade: ["#c3b2cb", "#a99fc4", "#938db8", "#7e7ba8", "#6b6a97"], rock: ["#c98772", "#9c6668", "#704f68"], cold: ["#77719c", "#605d89", "#4e4c76"], wood: ["#8b7fa3", "#747198", "#62648b", "#54597e"], haze: "#d79a9b" };
})();
