// Paints the globe for the places page, flattened into a few cartoon tones like the rest of the
// artwork. Coastlines are Natural Earth's; mountains, deserts and clouds are brushed in by hand.
import { geoEquirectangular, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/land-50m.json";

const coast = feature(world, world.objects.land);
const RAD = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// Noise that wraps around a ball without a seam
const P = new Uint8Array(516);
{
  let seed = 41;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const order = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = (random() * (i + 1)) | 0; [order[i], order[j]] = [order[j], order[i]]; }
  for (let i = 0; i < 516; i++) P[i] = order[i & 255];
}
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const slope = (h, x, y, z) => { h &= 15; const u = h < 8 ? x : y, v = h < 4 ? y : h === 12 || h === 14 ? x : z; return (h & 1 ? -u : u) + (h & 2 ? -v : v); };
const noise = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z;
  const u = fade(x), v = fade(y), w = fade(z), A = P[X & 255] + (Y & 255), B = P[(X + 1) & 255] + (Y & 255), p = (i, k) => P[(P[i & 511] + ((Z + k) & 255)) & 511];
  return mix(
    mix(mix(slope(p(A, 0), x, y, z), slope(p(B, 0), x - 1, y, z), u), mix(slope(p(A + 1, 0), x, y - 1, z), slope(p(B + 1, 0), x - 1, y - 1, z), u), v),
    mix(mix(slope(p(A, 1), x, y, z - 1), slope(p(B, 1), x - 1, y, z - 1), u), mix(slope(p(A + 1, 1), x, y - 1, z - 1), slope(p(B + 1, 1), x - 1, y - 1, z - 1), u), v), w);
};
const fbm = (x, y, z, octaves) => { let sum = 0, a = 0.5, f = 1; for (let i = 0; i < octaves; i++) { sum += a * noise(x * f, y * f, z * f); f *= 2.07; a *= 0.5; } return sum; };
const ball = (lon, lat) => { const c = Math.cos(lat * RAD); return [c * Math.cos(lon * RAD), c * Math.sin(lon * RAD), Math.sin(lat * RAD)]; };

const palette = (text) => text.split(" ").map((hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)));
const tone = (colors, v) => colors[clamp(Math.floor((1 - clamp(v)) * colors.length), 0, colors.length - 1)];
const TONES = {
  forest: palette("#9dba70 #76a05c #55824f #3d6747 #2c4d40"),
  taiga: palette("#7ea26e #5d835f #456953 #335349 #27413f"),
  grass: palette("#d3cf86 #b1b86b #8a9c58 #6a7f4d #4e6346"),
  desert: palette("#fbe0ae #efc88a #dda96b #c08656 #9a684a"),
  rock: palette("#fffaf2 #f1e3df #c3aabb #8f7c9d #625a7c"),
  ice: palette("#ffffff #f0f4fc #d5e0f4 #b0c1e4 #8c9fcd"),
  sea: palette("#6fc3cb #469dbd #2f78a8 #245b91 #1b4579 #163863"),
  cloud: palette("#ffffff #ffffff #f6f3fa #dcdcf0 #b6bee0"),
};

// Flat helper maps: where land is, how far from shore, where the mountains, deserts and ice are
const W = 4096, H = 2048;
const flat = geoEquirectangular().translate([W / 2, H / 2]).scale(W / 2 / Math.PI);
const layer = (blur, draw) => {
  const canvas = document.createElement("canvas"); canvas.width = W; canvas.height = H;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.fillRect(0, 0, W, H); g.fillStyle = g.strokeStyle = "#fff";
  if (blur) g.filter = `blur(${blur}px)`;
  // Three times over, so blurs carry across the edge of the map
  for (const shift of [-W, 0, W]) { g.setTransform(1, 0, 0, 1, shift, 0); draw(g); }
  const data = g.getImageData(0, 0, W, H).data, out = new Uint8Array(W * H);
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4];
  return out;
};
const fillLand = (g) => { g.beginPath(); geoPath(flat, g)(coast); g.fill(); };
const ranges = [[[-150,63],[-138,60],[-128,55],[-121,52],[-116,50],[-113,47],[-110,43],[-106.5,39],[-105.5,35]],[[-123.5,51],[-121.6,48],[-121.7,44],[-120.5,40],[-118.5,36.5]],[[-108,30],[-105,24],[-99,18],[-91,15]],[[-74,8],[-78,0],[-76,-10],[-69,-17],[-68,-25],[-70,-35],[-73,-48]],[[-83,35.5],[-79,39],[-74,43],[-69,46]],[[7,60],[14,66],[20,69]],[[6,45],[11,47],[15,47]],[[15,45],[20,42.5],[22,40]],[[19,49],[25,47],[25,45]],[[-1,43],[2,42.5]],[[42,43],[47,41]],[[60,52],[60,66]],[[-8,31],[0,34],[8,36]],[[72,36],[80,31],[90,28],[97,28]],[[36,38],[46,36],[52,31]],[[38,8],[38,13]],[[-19,64.5],[-17,64.5]],[[-70,70],[-64,66]],[[136,35],[138,36.5],[140,39]],[[168,-45],[171,-43]],[[146,-37],[149,-35]],[[80,49],[90,48],[100,51]]];
const maps = {
  land: layer(0, fillLand),
  shore: layer(26, fillLand),
  peaks: layer(13, (g) => ranges.forEach((range, i) => { g.lineWidth = [4, 18, 20].includes(i) ? 16 : 34; g.lineCap = g.lineJoin = "round"; g.beginPath(); range.forEach((point) => g.lineTo(...flat(point))); g.stroke(); })),
  dry: layer(50, (g) => { for (const [x, y, a, b] of [[0,23,22,8],[22,23,16,8],[45,24,12,8],[58,32,9,5],[-112,34,7,6],[-104,29,5,6],[-117,40,3,4],[134,-25,14,7],[100,42,14,4],[62,41,10,5],[-69,-42,3,8],[18,-24,5,6],[70,27,5,4]]) { const [X, Y] = flat([x, y]); g.beginPath(); g.ellipse(X, Y, (a * W) / 360, (b * W) / 360, 0, 0, 7); g.fill(); } }),
  ice: layer(9, (g) => { g.beginPath(); [[-52,61],[-44,60],[-38,65],[-22,70],[-18,77],[-20,82],[-40,84],[-62,82],[-72,78],[-56,74],[-53,68]].forEach((p) => g.lineTo(...flat(p))); g.fill(); g.fillRect(0, flat([0, -64])[1], W, H); g.fillRect(0, 0, W, flat([0, 77])[1]); }),
};
const at = (map, lon, lat) => {
  const x = (lon / 360 + 0.5) * W - 0.5, y = (0.5 - lat / 180) * H - 0.5, X = Math.floor(x), Y = clamp(Math.floor(y), 0, H - 2), u = x - X, v = clamp(y - Y), a = (X + W) % W, b = (X + 1 + W) % W;
  return mix(mix(map[Y * W + a], map[Y * W + b], u), mix(map[(Y + 1) * W + a], map[(Y + 1) * W + b], u), v) / 255;
};

const height = (lon, lat) => {
  const [x, y, z] = ball(lon, lat), ridge = 1 - Math.abs(fbm(x * 26, y * 26, z * 26, 4)) * 2.6;
  return at(maps.peaks, lon, lat) * (0.35 + ridge * 0.9) + fbm(x * 20 + 9, y * 20, z * 20, 4) * 0.32;
};
const surface = (lon, lat) => {
  const [x, y, z] = ball(lon, lat);
  if (at(maps.land, lon, lat) + fbm(x * 90, y * 90, z * 90, 2) * 0.25 <= 0.5) return tone(TONES.sea, 0.1 + at(maps.shore, lon, lat) * 1.15 + fbm(x * 9, y * 9, z * 9, 4) * 0.42);
  const step = 0.28, h = height(lon, lat), lit = 0.52 - (height(lon + step / Math.max(0.1, Math.cos(lat * RAD)), lat) - h) * 1.5 - (height(lon, lat + step) - h) * 0.75;
  const drift = fbm(x * 7 + 3, y * 7, z * 7, 4), cold = Math.abs(lat) + drift * 16;
  if (at(maps.ice, lon, lat) + drift * 0.5 > 0.52) return tone(TONES.ice, lit + 0.22);
  if (h > 0.62 - smooth(45, 70, cold) * 0.12) return tone(TONES.rock, lit + 0.1);
  if (at(maps.dry, lon, lat) + drift * 0.55 > 0.42) return tone(TONES.desert, lit + 0.08);
  if (cold > 66) return tone(TONES.grass, lit - 0.16);
  if (cold > 50) return tone(TONES.taiga, lit);
  return tone(Math.abs(drift + 0.04) < 0.09 || (lat > 32 && lat < 50 && lon > -104 && lon + drift * 9 < -94) ? TONES.grass : TONES.forest, lit);
};

// Puffy clouds: soft patches, with round bites taken out of their edges
const cell = (x, y, z) => {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let nearest = 9;
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) {
    const h = P[(P[(P[(X + a) & 255] + Y + b) & 255] + Z + c) & 255], u = X + a + P[h] / 255 - x, v = Y + b + P[h + 1] / 255 - y, w = Z + c + P[h + 2] / 255 - z;
    nearest = Math.min(nearest, u * u + v * v + w * w);
  }
  return Math.sqrt(nearest);
};
const puff = (lon, lat) => {
  const [x, y, z] = ball(lon, lat), patch = fbm(x * 3.1 + 2, y * 3.1 + 7, z * 4.6, 3) - 0.15;
  return patch < -0.06 ? -1 : patch * 1.5 + 0.17 - cell(x * 15, y * 15, z * 15) * 0.24 - cell(x * 34, y * 34, z * 34) * 0.1;
};
const cloud = (lon, lat) => {
  const k = puff(lon, lat);
  return k > 0.05 ? [...tone(TONES.cloud, 0.72 + (k - puff(lon + 1.6, lat + 1)) * 3 + (k - 0.05) * 1.2), 255] : [255, 255, 255, 0];
};

/** One horizontal strip of a map that is `width` across, averaged down from `extra` times the size. */
window.paintStrip = (name, width, from, to, extra) => {
  const paint = { earth: surface, clouds: cloud }[name], w = width * extra, h = (to - from) * extra;
  const big = document.createElement("canvas"); big.width = w; big.height = h;
  const g = big.getContext("2d"), image = g.createImageData(w, h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) image.data.set([...paint(((i + 0.5) / w - 0.5) * 360, 90 - ((from * extra + j + 0.5) / w) * 360), 255].slice(0, 4), (j * w + i) * 4);
  g.putImageData(image, 0, 0);
  const small = document.createElement("canvas"); small.width = width; small.height = to - from;
  const s = small.getContext("2d"); s.imageSmoothingQuality = "high"; s.drawImage(big, 0, 0, width, to - from);
  return small.toDataURL("image/png");
};
