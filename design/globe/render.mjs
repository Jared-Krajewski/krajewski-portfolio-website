// Repaints public/images/globe. Run it from a folder that has these installed, which the site
// itself does not need:  bun add playwright-core d3-geo topojson-client world-atlas
//   node <path to>/design/globe/render.mjs [earth|earth-close|clouds|badge]
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const { chromium } = createRequire(`${process.cwd()}/`)("playwright-core");
const here = fileURLToPath(new URL(".", import.meta.url));
const out = `${here}../../public/images/globe/`;
mkdirSync(out, { recursive: true });
copyFileSync(`${here}earth.js`, ".earth.js");
execFileSync("bun", ["build", ".earth.js", "--outfile", ".earth-bundle.js", "--target", "browser", "--format", "iife"]);

const browser = await chromium.launch();
const open = async () => {
  const page = await browser.newPage();
  await page.addScriptTag({ path: ".earth-bundle.js" });
  return page;
};
const STRIPS = 6;
const paint = async (name, width, quality, extra = 2, file = name) => {
  const strips = await Promise.all(
    Array.from({ length: STRIPS }, async (_, index) => {
      const page = await open();
      const edge = (i) => Math.round(((width / 2) * i) / STRIPS);
      const strip = await page.evaluate((strip) => window.paintStrip(...strip), [name, width, edge(index), edge(index + 1), extra]);
      await page.close();
      return [strip, edge(index)];
    }),
  );
  const page = await browser.newPage();
  const url = await page.evaluate(async ([parts, w, q]) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = w / 2;
    for (const [src, y] of parts) {
      const image = new Image();
      image.src = src;
      await image.decode();
      canvas.getContext("2d").drawImage(image, 0, y);
    }
    return canvas.toDataURL("image/webp", q);
  }, [strips, width, quality]);
  const data = Buffer.from(url.split(",")[1], "base64");
  writeFileSync(`${out}${file}.webp`, data);
  console.log(file, `${Math.round(data.length / 1024)} KB`);
};
/** The little Earth on the crew photo, wrapped around a ball from the big map. */
const paintBadge = async (size, lat, lon) => {
  const page = await browser.newPage();
  const earth = `data:image/webp;base64,${readFileSync(`${out}earth.webp`).toString("base64")}`;
  const url = await page.evaluate(async ([src, n, lat0, lon0]) => {
    const image = new Image();
    image.src = src;
    await image.decode();
    const flat = new OffscreenCanvas(1024, 512).getContext("2d");
    flat.imageSmoothingQuality = "high";
    flat.drawImage(image, 0, 0, 1024, 512);
    const map = flat.getImageData(0, 0, 1024, 512).data;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = n;
    const pen = canvas.getContext("2d");
    const ball = pen.createImageData(n, n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n) * 2 - 1, y = 1 - ((j + 0.5) / n) * 2, far = Math.hypot(x, y);
      if (far > 1) continue;
      const z = Math.sqrt(1 - far * far);
      const a = Math.asin(z * Math.sin(lat0) + y * Math.cos(lat0));
      const b = lon0 + Math.atan2(x, z * Math.cos(lat0) - y * Math.sin(lat0));
      const at = (Math.min(511, Math.floor((0.5 - a / Math.PI) * 512)) * 1024 + ((Math.floor((b / Math.PI / 2 + 0.5) * 1024) + 1024) % 1024)) * 4;
      const light = Math.max(0.6, 1.05 + x * 0.45 + y * 0.3 + z * 0.25);
      for (let c = 0; c < 3; c++) ball.data[(j * n + i) * 4 + c] = Math.min(255, map[at + c] * light);
      ball.data[(j * n + i) * 4 + 3] = 255;
    }
    pen.putImageData(ball, 0, 0);
    return canvas.toDataURL("image/webp", 0.85);
  }, [earth, size, (lat * Math.PI) / 180, (lon * Math.PI) / 180]);
  writeFileSync(`${out}badge.webp`, Buffer.from(url.split(",")[1], "base64"));
};

const only = process.argv[2];
if (!only || only === "earth") await paint("earth", 4096, 0.62);
// Twice as sharp, for looking closely. Only downloaded once someone zooms in.
if (!only || only === "earth-close") await paint("earth", 8192, 0.55, 1, "earth-close");
if (!only || only === "clouds") await paint("clouds", 2048, 0.6);
if (!only || only === "badge") await paintBadge(144, 30, -98);
await browser.close();
